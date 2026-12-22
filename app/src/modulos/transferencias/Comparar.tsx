/**
 * Comparar os viveiros: espécie × viveiro (sementes e mudas disponíveis) e onde
 * a espécie não está. Planilha e PDF. Precisa de internet (o estoque de todos
 * os viveiros vem do servidor).
 */
import { useEffect, useMemo, useState } from 'react';
import { compararViveiros, escreverXlsx, fmtG, normalizarBusca, numBR } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CORES, novoRelatorio } from '../../plataforma/pdfRelatorio';
import { baixar } from '../relatorios/dados';
import { lerEstoques, type Estoques } from './api';
import { Contato } from './Contato';

export function Comparar() {
  const { sessao, online } = useApp();
  const [estoques, setEstoques] = useState<Estoques | null>(null);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [soFaltas, setSoFaltas] = useState(false);

  useEffect(() => {
    if (!online) return;
    lerEstoques(sessao)
      .then(setEstoques)
      .catch((e) => setErro(e.message));
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = useMemo(() => {
    if (!estoques) return null;
    const nomes = new Map([...estoques.sementes, ...estoques.mudas].map((l) => [l.especie_id, l.especie]));
    return compararViveiros(estoques, estoques.viveiros, (id) => nomes.get(id) ?? '');
  }, [estoques]);

  const linhas = (r?.linhas ?? []).filter((l) => (!busca || normalizarBusca(l.especie).includes(normalizarBusca(busca))) && (!soFaltas || l.faltam.length));
  const viveiros = estoques?.viveiros ?? [];
  const celula = (c: { g: number; unid: number; mudas: number; a_pesar: number; lotes: number }) =>
    [c.g > 0 ? fmtG(c.g) : '', c.unid > 0 ? `${numBR(c.unid)} sementes` : '', c.mudas > 0 ? `${numBR(c.mudas)} mudas` : '', c.a_pesar ? (c.a_pesar > 1 ? `${c.a_pesar} lotes a pesar` : 'lote a pesar') : '', c.lotes && !c.g && !c.unid && !c.mudas && !c.a_pesar ? 'tem' : '']
      .filter(Boolean)
      .join(' · ');

  // Soma de cada viveiro, para a linha Total.
  const somaViveiro = (lista: typeof linhas, id: string) => {
    const t = { g: 0, unid: 0, mudas: 0, a_pesar: 0, lotes: 0 };
    for (const l of lista) {
      const c = l.por[id];
      t.g = Math.round((t.g + c.g) * 100) / 100;
      t.unid += c.unid;
      t.mudas += c.mudas;
      t.a_pesar += c.a_pesar;
      t.lotes += c.lotes;
    }
    return t;
  };

  function planilha() {
    const cab = ['Espécie', ...viveiros.flatMap((v) => [`${v.nome}: sementes (g)`, `${v.nome}: sementes (unidades)`, `${v.nome}: lotes a pesar`, `${v.nome}: mudas disponíveis`]), 'Viveiros sem a espécie'];
    const corpo = (r?.linhas ?? []).map((l) => [l.especie, ...viveiros.flatMap((v) => [l.por[v.id].g, l.por[v.id].unid, l.por[v.id].a_pesar, l.por[v.id].mudas]), l.faltam.map((id) => viveiros.find((v) => v.id === id)?.nome).join(', ')]);
    const todas = r?.linhas ?? [];
    const total = ['Total', ...viveiros.flatMap((v) => {
      const t = somaViveiro(todas, v.id);
      return [t.g, t.unid, t.a_pesar, t.mudas];
    }), ''];
    const bytes = escreverXlsx([{ nome: 'Espécie por viveiro', linhas: [cab, ...corpo, total] }]);
    baixar(
      new Blob([bytes as BlobPart], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      `crad-comparar-viveiros-${new Date().toLocaleDateString('sv-SE')}.xlsx`,
    );
  }

  async function pdf() {
    if (!r) return;
    const doc = await novoRelatorio({
      titulo: 'Comparação dos viveiros: sementes e mudas',
      subtitulo: `Situação em ${new Date().toLocaleDateString('pt-BR')} · todos os viveiros`,
      orgao: 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins',
      paisagem: true,
    });
    doc.secao('Espécies em cada viveiro');
    doc.numeros(
      viveiros.map((v) => ({
        rotulo: v.nome,
        valor: numBR(r.especies_por_viveiro[v.id] ?? 0),
        detalhe: 'espécies com sementes ou mudas',
      })),
    );
    doc.barras({
      titulo: 'Espécies com sementes ou mudas, por viveiro',
      series: [{ nome: 'Espécies', cor: CORES.verde }],
      itens: viveiros.map((v) => ({
        rotulo: v.nome,
        valores: [r.especies_por_viveiro[v.id] ?? 0],
      })),
    });
    doc.secao('Espécie por viveiro', 'Sementes em estoque (gramas ou unidades), lotes ainda a pesar e mudas disponíveis (sem as reservadas). Traço = o viveiro não tem a espécie.');
    doc.tabela(
      [{ titulo: 'Espécie', largura: 50 }, ...viveiros.map((v) => ({ titulo: v.nome, largura: 34 })), { titulo: 'Falta em', largura: 40 }],
      [
        ...r.linhas.map((l) => [l.especie, ...viveiros.map((v) => celula(l.por[v.id]) || '—'), l.faltam.map((id) => viveiros.find((v) => v.id === id)?.nome).join(', ')]),
        ['Total', ...viveiros.map((v) => celula(somaViveiro(r.linhas, v.id)) || '—'), ''],
      ],
    );
    baixar(doc.fim(), `crad-comparar-viveiros-${new Date().toLocaleDateString('sv-SE')}.pdf`);
  }

  return (
    <Tela titulo="Comparar viveiros">
      <p className="dica explica">O que cada viveiro tem de sementes e de mudas, espécie por espécie, e como falar com cada um.</p>
      {!online && <p className="mensagem alerta">Conecte-se à internet para ver o estoque de todos os viveiros.</p>}
      {erro && <p className="erro">{erro}</p>}
      {online && !r && !erro && <p className="vazio">Carregando…</p>}
      {r && (
        <>
          <ul className="indicadores" data-testid="especies-por-viveiro">
            {viveiros.map((v) => (
              <li key={v.id}>
                <small>{v.nome}</small>
                <strong>{numBR(r.especies_por_viveiro[v.id] ?? 0)}</strong>
                <span>espécies</span>
              </li>
            ))}
          </ul>
          <section className="cartao" data-testid="bancos-viveiros">
            <h2>Banco de sementes de cada viveiro</h2>
            <p className="dica explica">Se um viveiro aparece sem sementes, aqui está o porquê.</p>
            {[...viveiros, ...(estoques?.bancos?.[''] ? [{ id: '', nome: 'Sem viveiro', sigla: '', telefone: '' }] : [])].map((v) => {
              const b = estoques?.bancos?.[v.id] ?? { coletas: 0, lotes: 0, com_saldo: 0, acabaram: 0, sem_especie: 0, esperando_lote: 0 };
              const equipe = (estoques?.contatos ?? []).filter((c) => c.viveiro_id === v.id);
              return (
                <div key={v.id || 'sem'} className="cartao viveiro-estoque" data-testid={`banco-${v.sigla || v.id || 'sem-viveiro'}`}>
                  <h3>{v.nome}</h3>
                  <p>{porqueDoBanco(b, !v.id)}</p>
                  {v.telefone && <Contato rotulo="Viveiro" telefone={v.telefone} />}
                  {equipe.map((c) => (
                    <Contato key={c.nome + c.telefone} rotulo={`${c.nome} (${c.perfil})`} telefone={c.telefone} />
                  ))}
                  {v.id && !v.telefone && !equipe.length && <p className="dica">Ninguém deste viveiro deixou telefone. Cada pessoa da equipe pode pôr o seu em Ajustes → Minha assinatura e telefone.</p>}
                </div>
              );
            })}
          </section>
          <section className="cartao">
            <h2>Espécie por viveiro</h2>
            <div className="filtros-pedidos">
              <label className="busca-pedidos">
                Espécie
                <input type="search" aria-label="Procurar espécie" value={busca} onChange={(e) => setBusca(e.target.value)} />
              </label>
            </div>
            <label className="linha-check">
              <input type="checkbox" checked={soFaltas} onChange={(e) => setSoFaltas(e.target.checked)} /> Só as espécies que faltam em algum viveiro
            </label>
            <p className="dica so-celular">Arraste a tabela para o lado para ver todos os viveiros.</p>
            <div className="rolagem">
              <table className="tabela tabela-pedidos" data-testid="tabela-comparar">
                <thead>
                  <tr>
                    <th className="texto">Espécie</th>
                    {viveiros.map((v) => (
                      <th key={v.id} className="texto">
                        {v.nome}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {linhas.map((l) => (
                    <tr key={l.especie_id}>
                      <td className="texto">{l.especie}</td>
                      {viveiros.map((v) => {
                        const t = celula(l.por[v.id]);
                        return (
                          <td key={v.id} className={`texto ${t ? '' : 'estoque-falta'}`}>
                            {t || 'falta'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {!linhas.length && (
                    <tr>
                      <td colSpan={viveiros.length + 1} className="texto">
                        Nada com estes filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
                {linhas.length > 0 && (
                  <tfoot>
                    <tr>
                      <th className="texto">Total ({numBR(linhas.length)} {linhas.length === 1 ? 'espécie' : 'espécies'})</th>
                      {viveiros.map((v) => (
                        <td key={v.id} className="texto">
                          {celula(somaViveiro(linhas, v.id)) || '—'}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>
          <section className="cartao">
            <h2>Baixar</h2>
            <div className="acoes">
              <button className="botao-secundario" onClick={() => void pdf()}>
                <Icone nome="baixar" /> PDF
              </button>
              <button className="botao-secundario" onClick={planilha}>
                <Icone nome="baixar" /> Planilha
              </button>
            </div>
          </section>
        </>
      )}
    </Tela>
  );
}

type Banco = { coletas: number; lotes: number; com_saldo: number; acabaram: number; sem_especie: number; esperando_lote: number };

/** Em palavras: quantas coletas e lotes o viveiro tem, quantos aparecem e por que os outros não. */
function porqueDoBanco(b: Banco, semViveiro: boolean): string {
  const n = (q: number, um: string, varios: string) => `${numBR(q)} ${q === 1 ? um : varios}`;
  if (!b.coletas && !b.lotes) return 'Nenhuma coleta e nenhum lote de sementes registrados neste viveiro.';
  const partes = [`${n(b.coletas, 'coleta', 'coletas')} e ${n(b.lotes, 'lote de sementes', 'lotes de sementes')}.`];
  partes.push(b.com_saldo ? `${n(b.com_saldo, 'lote tem', 'lotes têm')} sementes e ${b.com_saldo === 1 ? 'aparece' : 'aparecem'} nas transferências.` : 'Nenhum lote tem sementes agora.');
  if (b.acabaram) partes.push(`${n(b.acabaram, 'lote acabou', 'lotes acabaram')} (semeado, descartado ou transferido).`);
  if (b.sem_especie) partes.push(`${n(b.sem_especie, 'coleta não virou lote', 'coletas não viraram lote')}: a árvore está sem espécie. Diga a espécie em Árvores e o lote nasce sozinho.`);
  if (b.esperando_lote) partes.push(`${n(b.esperando_lote, 'coleta ainda vai virar lote', 'coletas ainda vão virar lote')} (o servidor confere a cada 15 minutos).`);
  if (semViveiro) partes.push('Foram registrados sem viveiro escolhido, por isso não aparecem em viveiro nenhum. Peça ao gestor para corrigir o viveiro.');
  return partes.join(' ');
}
