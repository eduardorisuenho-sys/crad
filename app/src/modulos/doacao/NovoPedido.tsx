/**
 * Pedido de mudas, uma coisa por tela. O solicitante pede pelo app; a equipe
 * registra o pedido do balcão. Funciona sem internet (vai para análise depois).
 */
import { AvisoEsperarContato } from './AvisoEsperarContato';
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { bloqueiosPedido, SITUACOES_CANCELAVEIS, faltaNaPessoa, faltaNoPlantio, parametro, preencherTermo, termoEmVigor } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { lerPosicao } from '../../plataforma/gps';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { servidorPublico } from '../catalogo/api';
import { nomesEspecies } from '../coleta/dados';
import { listaMunicipios, municipioDoNome, municipioDoPonto } from '../municipios/dados';
import { IconeAgua } from './BotaoPlantandoAgua';
import { consultarComprovacao, type Consulta } from './comprovacao';
import { ehLogomarca, prepararLogomarca, useLogomarca, type Logomarca } from '../../plataforma/logomarca';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { disponivelLocal, disponivelPublico, FINALIDADES, finalidadesDe, marcarPrograma, SEPARADOR_FINALIDADE } from './dados';
import { AvisoApp } from './AvisoApp';

// a última logo do ofício fica no aparelho de quem pede (próximo pedido já vem com ela)
const LOGO_OFICIO = 'crads_logo_oficio';
function logoGuardada(): Logomarca | null {
  try {
    const v = JSON.parse(localStorage.getItem(LOGO_OFICIO) ?? 'null');
    return ehLogomarca(v) ? v : null;
  } catch {
    return null;
  }
}
function guardarLogo(l: Logomarca | null) {
  try {
    if (l) localStorage.setItem(LOGO_OFICIO, JSON.stringify(l));
    else localStorage.removeItem(LOGO_OFICIO);
  } catch {
    /* sem espaço: fica só neste pedido */
  }
}

type Etapa = 'aviso' | 'viveiro' | 'mudas' | 'plantio' | 'pessoa' | 'conferir';

export function NovoPedido() {
  const { db, repo, perfis, sessao, viveiroId } = useApp();
  const navegar = useNavigate();
  const equipe = perfis.includes('viveirista') || perfis.includes('gestor');
  // primeiro o aviso: as mudas são para plantar em APP (beira de rio, nascente…)
  const [etapa, setEtapa] = useState<Etapa>('aviso');
  const [viveiro, setViveiro] = useState<string | undefined>(equipe ? viveiroId : undefined);
  const [quantidades, setQuantidades] = useState<Record<string, string>>({});
  const [plantio, setPlantio] = useState({ finalidade: '', municipio: '', local: '', area: '', lat: null as number | null, lon: null as number | null });
  const [pessoa, setPessoa] = useState({ nome: equipe ? '' : sessao?.nome ?? '', instituicao: '', tipo: 'fisica', documento: '', telefone: '', email: '' });
  const [programa, setPrograma] = useState(false);
  // ofício: número (opcional) e logo da instituição (opcional; quem pede pelo app reaproveita a última)
  const [oficioNumero, setOficioNumero] = useState('');
  const [oficioLogo, setOficioLogo] = useState<Logomarca | null>(() => (equipe ? null : logoGuardada()));
  const [erroLogo, setErroLogo] = useState('');
  const [erros, setErros] = useState<string[]>([]);
  // todos os campos do pedido são obrigatórios: o que falta em cada etapa
  const [faltas, setFaltas] = useState<string[]>([]);
  const listaFaltas = faltas.length > 0 && (
    <ul className="erro" data-testid="faltas">
      {faltas.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
  const [salvando, setSalvando] = useState(false);
  // termo de compromisso: pode ler antes; aceitar é obrigatório para enviar
  const [aceito, setAceito] = useState(false);
  const [lerTermo, setLerTermo] = useState(false);
  const [publico, setPublico] = useState<Awaited<ReturnType<typeof disponivelPublico>> | null>(null);
  const [erroCatalogo, setErroCatalogo] = useState('');
  // quem já retirou mudas comprova o plantio com fotos antes de pedir de novo (Plantando Água não precisa)
  const logomarca = useLogomarca();
  const [semComprovar, setSemComprovar] = useState<Consulta | null>(null);
  // "Pedir em outro viveiro": o pedido novo vem preenchido com o antigo, que é cancelado quando o novo é enviado
  const [params] = useSearchParams();
  const refazerId = equipe ? null : params.get('refazer');
  const antigo = useLiveQuery(() => (refazerId ? db.colecao('doacao').get(refazerId) : undefined), [refazerId]);
  const antigoValido = antigo && !antigo.excluido && SITUACOES_CANCELAVEIS.includes(String(antigo.situacao)) ? antigo : undefined;
  const viveiroAntigo = useLiveQuery(() => (antigoValido ? db.colecao('viveiro').get(String(antigoValido.viveiro_id)) : undefined), [antigoValido?.viveiro_id]);
  const [preenchido, setPreenchido] = useState(false);
  useEffect(() => {
    if (!antigoValido || preenchido) return;
    setPreenchido(true);
    void (async () => {
      // as mudas não vêm do pedido antigo: a pessoa escolhe entre as disponíveis no viveiro novo
      const local = String(antigoValido.local_plantio ?? '');
      const [mun, ...resto] = local.includes(' · ') ? local.split(' · ') : ['', local];
      const ponto = (antigoValido.geometria_plantio as { coordinates?: [number, number] } | null)?.coordinates;
      setPlantio({ finalidade: String(antigoValido.finalidade ?? ''), municipio: mun, local: resto.join(' · '), area: antigoValido.area_ha ? String(antigoValido.area_ha).replace('.', ',') : '', lat: ponto ? ponto[1] : null, lon: ponto ? ponto[0] : null });
      const p = await db.colecao('pessoa').get(String(antigoValido.solicitante_pessoa_id));
      setPessoa((atual) => ({ ...atual, nome: String(p?.nome ?? atual.nome), instituicao: String(antigoValido.instituicao ?? p?.instituicao ?? ''), tipo: String(p?.tipo ?? atual.tipo) }));
      if (antigoValido.oficio_numero) setOficioNumero(String(antigoValido.oficio_numero));
      if (ehLogomarca(antigoValido.oficio_logo)) setOficioLogo(antigoValido.oficio_logo);
    })();
  }, [antigoValido, preenchido, db]);
  // no pedido refeito, o viveiro antigo sai da lista
  const viveirosOpcoes = (publico?.viveiros ?? []).filter((v) => v.id !== antigoValido?.viveiro_id);
  const [conferindo, setConferindo] = useState(false);

  useEffect(() => {
    if (equipe || !sessao) return;
    void consultarComprovacao(db, sessao.servidor, sessao.token).then((c) => setSemComprovar(c?.pendentes.length ? c : null));
  }, [db, equipe, sessao]);

  useEffect(() => {
    if (equipe) return;
    disponivelPublico(servidorPublico(sessao?.servidor))
      .then((p) => {
        setPublico(p);
        if (p.viveiros.length === 1 && !refazerId) {
          setViveiro(p.viveiros[0].id);
          // depois do aviso: um viveiro só, vai direto para as mudas
          setEtapa((e) => (e === 'viveiro' ? 'mudas' : e));
        }
      })
      .catch((e) => setErroCatalogo((e as Error).message));
  }, [equipe, sessao?.servidor, refazerId]);

  const local = useLiveQuery(() => (equipe && viveiro ? disponivelLocal(db, viveiro) : undefined), [equipe, viveiro]);
  const nomesLocais = useLiveQuery(() => nomesEspecies(db), [db]);
  const municipios = useLiveQuery(() => listaMunicipios(db), [db]) ?? [];
  const parametros = useLiveQuery(() => db.colecao('parametro').toArray(), [db]) ?? [];
  const disponivel = equipe ? local ?? new Map<string, number>() : publico?.porViveiro.get(viveiro ?? '') ?? new Map<string, number>();
  const nomes = equipe ? nomesLocais : publico?.nomes;
  const itens = useMemo(() => Object.entries(quantidades).map(([especie_id, q]) => ({ especie_id, quantidade: lerNumero(q) ?? 0 })).filter((i) => i.quantidade > 0), [quantidades]);
  const total = itens.reduce((s, i) => s + i.quantidade, 0);
  const hoje = new Date().toLocaleDateString('sv-SE');
  const termo = preencherTermo(termoEmVigor(parametro<string>(parametros, 'termo_compromisso')), {
    nome: pessoa.nome,
    itens: itens.map((i) => ({ especie: nomes?.get(i.especie_id) ?? i.especie_id, quantidade: i.quantidade })),
    lat: plantio.lat,
    lon: plantio.lon,
    local: [plantio.municipio, plantio.local].filter(Boolean).join(' · '),
    area_ha: lerNumero(plantio.area),
    data: hoje,
  });

  function conferirMudas() {
    const b = bloqueiosPedido(itens, disponivel, nomes);
    setErros(b);
    if (!b.length) setEtapa('plantio');
  }

  async function salvar() {
    setSalvando(true);
    const p = await repo.salvar('pessoa', { nome: pessoa.nome.trim(), tipo: pessoa.tipo, instituicao: pessoa.instituicao || null, ...(equipe ? {} : { usuario_id: sessao?.id }) });
    // LGPD: CPF/CNPJ e telefone ficam na tabela que só o gestor lê.
    // no balcão, o e-mail (opcional) recebe a confirmação da retirada e o termo de entrega
    if (pessoa.documento.trim() || pessoa.telefone.trim() || pessoa.email.trim())
      await repo.salvar('dados_pessoais', { pessoa_id: p.id, documento: pessoa.documento.trim() || null, telefone: pessoa.telefone.trim() || null, email: (equipe && pessoa.email.trim()) || null });
    const codigo = await repo.proximoCodigo('DO');
    const ponto = plantio.lat !== null ? { lat: plantio.lat, lon: plantio.lon! } : null;
    const municipio = (await municipioDoNome(db, plantio.municipio)) ?? (await municipioDoPonto(db, ponto));
    const doacao = await repo.salvar('doacao', {
      codigo,
      viveiro_id: viveiro,
      solicitante_pessoa_id: p.id,
      solicitante_usuario_id: equipe ? null : sessao?.id,
      instituicao: pessoa.instituicao || null,
      finalidade: plantio.finalidade || null,
      municipio_plantio_id: municipio?.id ?? null,
      local_plantio: [plantio.municipio, plantio.local].filter(Boolean).join(' · ') || null,
      geometria_plantio: plantio.lat !== null ? { type: 'Point', coordinates: [plantio.lon, plantio.lat] } : null,
      area_ha: lerNumero(plantio.area),
      canal: equipe ? 'balcao' : 'online',
      situacao: 'enviada',
      // cópia do termo aceito, já preenchido (vale como prova do compromisso)
      termo_aceito_em: new Date().toISOString(),
      termo_texto: termo,
      oficio_numero: oficioNumero.trim() || null,
      oficio_logo: oficioLogo,
    });
    if (!equipe) guardarLogo(oficioLogo);
    // pedido refeito em outro viveiro: o antigo é cancelado (as reservas dele voltam ao catálogo)
    if (antigoValido) await repo.salvar('doacao', { situacao: 'cancelada', cancelado_motivo: `Pedido refeito em outro viveiro: ${viveirosOpcoes.find((v) => v.id === viveiro)?.nome ?? 'outro viveiro'}` }, antigoValido.id);
    for (const i of itens) await repo.salvar('doacao_item', { doacao_id: doacao.id, especie_id: i.especie_id, qtd_pedida: i.quantidade, viveiro_id: viveiro, ...(equipe ? {} : { solicitante_usuario_id: sessao?.id }) });
    if (programa) await marcarPrograma(db, repo, doacao, true, sessao?.nome ?? '');
    navegar(`/doacao/${doacao.id}?novo=1`, { replace: true });
  }

  const voltar = (para: Etapa) => (
    <button type="button" className="botao-secundario" onClick={() => (setFaltas([]), setEtapa(para))}>
      <Icone nome="voltar" /> Voltar
    </button>
  );

  return (
    <Tela titulo={equipe ? 'Pedido no balcão' : 'Pedir mudas'}>
      {semComprovar ? (
        <div className="assistente" data-testid="comprovar-plantio">
          <h2 className="pergunta">Primeiro, mostre o plantio</h2>
          <p className="mensagem alerta">{semComprovar.mensagem}</p>
          {semComprovar.pendentes.map((p) => (
            <Link key={p.id} to={`/pos-plantio/novo/${p.id}`} className="botao-principal">
              <Icone nome="plantio" /> Registrar o plantio do pedido {p.codigo} com fotos
            </Link>
          ))}
          <Link to="/" className="botao-secundario">
            <Icone nome="casa" /> Voltar à tela inicial
          </Link>
        </div>
      ) : (
        <>
      {antigoValido && etapa !== 'aviso' && (
        <p className="mensagem alerta" data-testid="aviso-refazer">
          Pedido novo no lugar do {String(antigoValido.codigo)}{viveiroAntigo ? ` (${String(viveiroAntigo.nome)})` : ''}. Quando você enviar este pedido, o {String(antigoValido.codigo)} é cancelado e as mudas reservadas para ele voltam ao catálogo.
        </p>
      )}
      {etapa === 'aviso' && (
        <AvisoApp
          equipe={equipe}
          aoContinuar={() => {
            if (equipe) return setEtapa('mudas');
            if (viveirosOpcoes.length === 1) setViveiro(viveirosOpcoes[0].id);
            setEtapa(viveirosOpcoes.length === 1 ? 'mudas' : 'viveiro');
          }}
        />
      )}

      {etapa === 'viveiro' && (
        <div className="assistente">
          <h2 className="pergunta">De qual viveiro?</h2>
          {erroCatalogo && <p className="erro">{erroCatalogo}</p>}
          {!publico && !erroCatalogo && <p className="vazio">Carregando o catálogo…</p>}
          {publico && !viveirosOpcoes.length && (
            <div className="cartao" data-testid="sem-mudas">
              <p>Nenhum viveiro tem mudas prontas para ir ao campo neste momento.</p>
              <p className="dica">As mudas aparecem aqui assim que o viveiro marcar um lote como pronto para ir ao campo. Tente de novo mais tarde.</p>
              <Link to="/catalogo" className="botao-secundario">
                Ver o catálogo
              </Link>
            </div>
          )}
          <div className="lista-grande">
            {viveirosOpcoes.map((v) => (
              <button
                key={v.id}
                className="botao-grande"
                onClick={() => {
                  setViveiro(v.id);
                  setEtapa('mudas');
                }}
              >
                <Icone nome="viveiro" tamanho={40} />
                <span>{v.nome}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {etapa === 'mudas' && (
        <div className="assistente">
          <h2 className="pergunta">Quais mudas e quantas?</h2>
          <ul className="lista">
            {[...disponivel.entries()]
              .filter(([, d]) => d > 0)
              .sort((a, b) => (nomes?.get(a[0]) ?? '').localeCompare(nomes?.get(b[0]) ?? '', 'pt-BR'))
              .map(([id, d]) => (
                <li key={id} className="item-lista">
                  <div>
                    <strong>{nomes?.get(id) ?? id}</strong>
                    <small>{d} disponíveis</small>
                  </div>
                  <input
                    className="campo-contagem"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max={d}
                    step="1"
                    aria-label={`Quantidade de ${nomes?.get(id) ?? id}`}
                    value={quantidades[id] ?? ''}
                    onChange={(e) => setQuantidades({ ...quantidades, [id]: e.target.value })}
                  />
                </li>
              ))}
            {![...disponivel.values()].some((d) => d > 0) && <li className="vazio">Não há mudas prontas neste viveiro agora.</li>}
          </ul>
          {erros.map((e) => (
            <p key={e} className="erro">
              {e}
            </p>
          ))}
          <button className="botao-principal" onClick={conferirMudas}>
            Continuar ({total} mudas)
          </button>
          {!equipe && voltar('viveiro')}
        </div>
      )}

      {etapa === 'plantio' && (
        <form
          className="formulario"
          onSubmit={(e) => {
            e.preventDefault();
            const f = faltaNoPlantio({ ...plantio, area: lerNumero(plantio.area) });
            setFaltas(f);
            if (!f.length) setEtapa('pessoa');
          }}
        >
          <h2 className="pergunta">Onde vão ser plantadas?</h2>
          <fieldset className="meses" data-testid="finalidade">
            <legend>Em qual Área de Preservação Permanente? (pode marcar mais de uma)</legend>
            {FINALIDADES.map((f) => {
              const marcadas = finalidadesDe(plantio.finalidade);
              const ativa = marcadas.includes(f);
              return (
                <button
                  type="button"
                  key={f}
                  className={`chip ${ativa ? 'ativo' : ''}`}
                  aria-pressed={ativa}
                  onClick={() => setPlantio({ ...plantio, finalidade: FINALIDADES.filter((x) => (x === f ? !ativa : marcadas.includes(x))).join(SEPARADOR_FINALIDADE) })}
                >
                  {f}
                </button>
              );
            })}
          </fieldset>
          <label>
            Município
            <input required value={plantio.municipio} onChange={(e) => setPlantio({ ...plantio, municipio: e.target.value })} list="lista-municipios" />
          </label>
          <datalist id="lista-municipios">
            {municipios.map((m) => (
              <option key={m.id} value={String(m.nome)} />
            ))}
          </datalist>
          <label>
            Endereço ou como chegar
            <input required value={plantio.local} onChange={(e) => setPlantio({ ...plantio, local: e.target.value })} />
          </label>
          {/* no balcão a pessoa está no viveiro: o GPS marcaria o viveiro, não o local do plantio */}
          {!equipe && (
          <button
            type="button"
            className="botao-secundario"
            onClick={async () => {
              const p = await lerPosicao(6000);
              if (!p) return;
              const m = plantio.municipio ? null : await municipioDoPonto(db, p);
              setPlantio({ ...plantio, lat: p.lat, lon: p.lon, municipio: plantio.municipio || String(m?.nome ?? '') });
            }}
          >
            <Icone nome="plantio" /> {plantio.lat !== null ? `Ponto marcado (${plantio.lat.toFixed(4)}, ${plantio.lon!.toFixed(4)})` : 'Estou no local: marcar o ponto'}
          </button>
          )}
          <label>
            Área aproximada (hectares)
            <input required {...CAMPO_DECIMAL} value={plantio.area} onChange={(e) => setPlantio({ ...plantio, area: e.target.value })} />
          </label>
          {listaFaltas}
          <button className="botao-principal">Continuar</button>
          {voltar('mudas')}
        </form>
      )}

      {etapa === 'pessoa' && (
        <form
          className="formulario"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = faltaNaPessoa(pessoa, { exigirEmail: equipe });
            setFaltas(f);
            if (f.length) return;
            // no balcão, a equipe confere pelo CPF/CNPJ se a pessoa comprovou os plantios anteriores
            if (equipe && sessao) {
              setConferindo(true);
              const c = await consultarComprovacao(db, sessao.servidor, sessao.token, pessoa.documento);
              setConferindo(false);
              if (c?.pendentes.length) return setFaltas([c.mensagem]);
            }
            setEtapa('conferir');
          }}
        >
          <h2 className="pergunta">{equipe ? 'Quem está pedindo?' : 'Seus dados'}</h2>
          <fieldset className="meses">
            <button type="button" className={`chip ${pessoa.tipo === 'fisica' ? 'ativo' : ''}`} onClick={() => setPessoa({ ...pessoa, tipo: 'fisica' })}>
              Pessoa
            </button>
            <button type="button" className={`chip ${pessoa.tipo === 'juridica' ? 'ativo' : ''}`} onClick={() => setPessoa({ ...pessoa, tipo: 'juridica' })}>
              Instituição
            </button>
          </fieldset>
          <label>
            Nome completo
            <input required value={pessoa.nome} onChange={(e) => setPessoa({ ...pessoa, nome: e.target.value })} />
          </label>
          <label>
            {pessoa.tipo === 'juridica' ? 'Instituição (escola, associação, prefeitura…)' : 'Instituição (ou escreva “particular”)'}
            <input required value={pessoa.instituicao} onChange={(e) => setPessoa({ ...pessoa, instituicao: e.target.value })} />
          </label>
          <label>
            {pessoa.tipo === 'juridica' ? 'CNPJ' : 'CPF'}
            <input required inputMode="numeric" value={pessoa.documento} onChange={(e) => setPessoa({ ...pessoa, documento: e.target.value })} />
          </label>
          <label>
            Telefone
            <input required type="tel" inputMode="tel" placeholder="63 99999-0000" value={pessoa.telefone} onChange={(e) => setPessoa({ ...pessoa, telefone: e.target.value })} />
          </label>
          {equipe ? (
            <label>
              E-mail
              <input required type="email" inputMode="email" autoComplete="off" value={pessoa.email} onChange={(e) => setPessoa({ ...pessoa, email: e.target.value })} />
              <small className="dica">Depois da retirada, a pessoa recebe por e-mail o termo de entrega e o pedido das fotos do plantio.</small>
            </label>
          ) : (
            <p className="dica" data-testid="email-da-conta">
              E-mail: <strong>{sessao?.email}</strong> (o da sua conta). Depois da retirada, chegam nele o termo de entrega e o pedido das fotos do plantio.
            </p>
          )}
          <p className="dica">{equipe ? 'CPF, CNPJ, telefone e e-mail só são vistos pelo gestor.' : 'CPF, CNPJ e telefone só são vistos pelo gestor.'}</p>
          {listaFaltas}
          <button className="botao-principal" disabled={conferindo}>
            {conferindo ? 'Aguarde…' : 'Continuar'}
          </button>
          {voltar('plantio')}
        </form>
      )}

      {etapa === 'conferir' && (
        <div className="assistente">
          <h2 className="pergunta">Confira o pedido</h2>
          <dl className="ficha">
            <dt>Mudas</dt>
            <dd>
              {itens.map((i) => (
                <div key={i.especie_id}>
                  {i.quantidade} · {nomes?.get(i.especie_id) ?? i.especie_id}
                </div>
              ))}
            </dd>
            <dt>Plantio</dt>
            <dd>{[plantio.finalidade, plantio.municipio, plantio.local].filter(Boolean).join(' · ')}</dd>
            <dt>Solicitante</dt>
            <dd>
              {pessoa.nome}
              {pessoa.instituicao ? ` · ${pessoa.instituicao}` : ''}
            </dd>
          </dl>
          {equipe && (
            <button type="button" className={`botao-programa ${programa ? 'ativo' : ''}`} aria-pressed={programa} onClick={() => setPrograma(!programa)} data-testid="plantando-agua">
              <IconeAgua tamanho={32} />
              <span>
                <strong>Plantando Água</strong>
                <small>{programa ? 'As mudas vão para o programa' : 'Toque se as mudas vão para o programa'}</small>
              </span>
            </button>
          )}
          <section className="cartao" data-testid="oficio-campos">
            <h2>Ofício</h2>
            <p className="dica">O app prepara o ofício de solicitação, endereçado ao Secretário da SEMARH, com os dados do pedido. Sem a logo, o cabeçalho sai com o nome {pessoa.instituicao && !/^particular$/i.test(pessoa.instituicao.trim()) ? 'da instituição' : 'de quem pede'}.</p>
            <label className="formulario">
              Número do ofício (opcional)
              <input value={oficioNumero} onChange={(e) => setOficioNumero(e.target.value)} placeholder="Ex.: 012/2026" />
            </label>
            <p>
              <strong>Logo da instituição (opcional)</strong>
            </p>
            {oficioLogo ? (
              <div className="linha-foto" data-testid="logo-oficio">
                <img src={oficioLogo.imagem} alt="Logo da instituição" style={{ maxWidth: 160, maxHeight: 64 }} />
                <button type="button" className="botao-secundario" onClick={() => setOficioLogo(null)}>
                  <Icone nome="lixo" /> Tirar a logo
                </button>
              </div>
            ) : (
              <BotaoFoto
                className="botao-secundario"
                rotuloAnexar="Anexar a logo"
                aoEscolher={async (f) => {
                  setErroLogo('');
                  try {
                    setOficioLogo(await prepararLogomarca(f));
                  } catch (e) {
                    setErroLogo(e instanceof Error ? e.message : String(e));
                  }
                }}
              >
                <Icone nome="camera" /> Tirar foto da logo
              </BotaoFoto>
            )}
            {erroLogo && <p className="erro">{erroLogo}</p>}
          </section>
          <section className="cartao termo" data-testid="termo">
            {/* cabeçalho do termo: símbolo do CRAD e a logomarca da instituição (Ajustes) */}
            <div className="cabecalho-termo" data-testid="cabecalho-termo">
              <img src="/marca/simbolo.png" alt="CRAD" width={40} height={42} />
              {logomarca && <img src={logomarca.imagem} alt="Logomarca da instituição" />}
            </div>
            <h2>Termo de compromisso e declaração</h2>
            <p className="dica">{equipe ? 'Leia o termo para quem está pedindo as mudas.' : 'Para receber as mudas, você se compromete com o plantio e o acompanhamento.'}</p>
            <button type="button" className="botao-secundario" aria-expanded={lerTermo} onClick={() => setLerTermo(!lerTermo)}>
              <Icone nome="catalogo" /> {lerTermo ? 'Fechar o termo' : 'Ler o termo'}
            </button>
            {lerTermo && (
              <div className="texto-termo" data-testid="texto-termo" tabIndex={0}>
                {termo}
              </div>
            )}
            <label className="linha-check">
              <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} /> Li e aceito o termo de compromisso e declaração
            </label>
          </section>
          {!equipe && <AvisoEsperarContato fase="pedido" />}
          <button className="botao-principal" disabled={salvando || !aceito} onClick={() => void salvar()}>
            <Icone nome="certo" /> Enviar pedido
          </button>
          {!aceito && <p className="dica">Marque “Li e aceito” para enviar o pedido.</p>}
          {voltar('pessoa')}
        </div>
      )}
        </>
      )}
    </Tela>
  );
}
