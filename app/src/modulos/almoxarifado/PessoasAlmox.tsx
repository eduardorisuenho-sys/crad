/**
 * Administrador: lista dos viveiristas e coletores cadastrados, com três botões
 * por pessoa (pedir material, almoxarife, autorizar pedido) para dar ou tirar o acesso.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { normalizarBusca } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { chamarAlmox } from './api';
import { usePapelAlmox } from './dados';

interface Pessoa {
  usuario_id: string;
  nome: string;
  email: string;
  /** "Viveirista · CRAD PALMAS" */
  perfis: string[];
  almox: string;
  autoriza: boolean;
}
type Mudanca = { almox?: string; autoriza?: boolean };

export function PessoasAlmox() {
  const { sessao, online } = useApp();
  const papel = usePapelAlmox();
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  const [busca, setBusca] = useState('');
  const [soCom, setSoCom] = useState(false);
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState('');

  async function carregar() {
    try {
      setPessoas((await chamarAlmox<{ pessoas: Pessoa[] }>(sessao, 'pessoas')).pessoas);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar.');
    }
  }
  useEffect(() => {
    if (papel.admin && online) void carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [papel.admin, online]);

  if (!papel.admin) return <Tela titulo="Pessoas do almoxarifado"><p className="mensagem alerta">Só o administrador escolhe as pessoas do almoxarifado.</p></Tela>;

  async function mudar(p: Pessoa, m: Mudanca, ok: string) {
    setErro('');
    setMsg('');
    setOcupado(p.usuario_id);
    try {
      const nova = await chamarAlmox<Pessoa>(sessao, 'pessoas', { usuario_id: p.usuario_id, ...m });
      setPessoas((ps) => (ps ?? []).map((x) => (x.usuario_id === p.usuario_id ? { ...x, almox: nova.almox, autoriza: nova.autoriza } : x)));
      setMsg(`${p.nome || p.email}: ${ok}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível.');
    } finally {
      setOcupado('');
    }
  }

  async function adicionar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setMsg('');
    if (!email.trim()) return setErro('Escreva o e-mail da pessoa.');
    setOcupado('email');
    try {
      await chamarAlmox(sessao, 'pessoas', { email: email.trim(), almox: 'pede_almox' });
      setMsg('Pronto: a pessoa já pode pedir material e está na lista acima.');
      setEmail('');
      await carregar();
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível.');
    } finally {
      setOcupado('');
    }
  }

  const comAcesso = (p: Pessoa) => !!p.almox || p.autoriza;
  const termo = normalizarBusca(busca);
  const lista = (pessoas ?? []).filter((p) => (!soCom || comAcesso(p)) && (!termo || normalizarBusca(`${p.nome} ${p.email} ${p.perfis.join(' ')}`).includes(termo)));

  return (
    <Tela titulo="Pessoas do almoxarifado">
      {!online && <p className="mensagem alerta">Precisa de internet para ver e mudar as pessoas.</p>}
      <p className="dica explica">Toque no botão para dar ou tirar o acesso.</p>
      <ul className="dica explica">
        <li><b>Pedir material:</b> vê os itens e faz pedidos.</li>
        <li><b>Almoxarife:</b> cadastra itens, dá entrada e saída e entrega. Também pode pedir.</li>
        <li><b>Autorizar pedido:</b> aprova ou recusa os pedidos, como o administrador.</li>
      </ul>
      <label className="busca-almox">
        <span className="so-leitor">Procurar pessoa</span>
        <input type="search" placeholder="Procurar pessoa (nome, viveiro)" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </label>
      <div className="filtros" role="group" aria-label="Mostrar">
        <button type="button" className={`chip${soCom ? '' : ' ativo'}`} onClick={() => setSoCom(false)}>
          Todos ({pessoas?.length ?? 0})
        </button>
        <button type="button" className={`chip${soCom ? ' ativo' : ''}`} onClick={() => setSoCom(true)}>
          Com acesso ({(pessoas ?? []).filter(comAcesso).length})
        </button>
      </div>
      {msg && <p className="mensagem" role="status">{msg}</p>}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      {pessoas === null ? (
        <p className="vazio">{online ? 'Carregando…' : 'Sem internet.'}</p>
      ) : (
        <ul className="lista" data-testid="lista-pessoas-almox">
          {lista.map((p) => {
            const nome = p.nome || p.email;
            const almoxarife = p.almox === 'almoxarife';
            const botoes = [
              { rotulo: 'Pedir material', ligado: !!p.almox, travado: almoxarife, muda: { almox: p.almox ? '' : 'pede_almox' } },
              { rotulo: 'Almoxarife', ligado: almoxarife, travado: false, muda: { almox: almoxarife ? 'pede_almox' : 'almoxarife' } },
              { rotulo: 'Autorizar pedido', ligado: p.autoriza, travado: false, muda: { autoriza: !p.autoriza } },
            ];
            return (
              <li key={p.usuario_id} className="pessoa-almox" data-testid="pessoa-almox">
                <div>
                  <strong>{nome}</strong>
                  <span className="dica">{p.perfis.join(' / ') || 'Outra pessoa da equipe'}</span>
                  {p.nome && <span className="dica">{p.email}</span>}
                </div>
                <div className="acessos-almox" role="group" aria-label={`Acesso de ${nome}`}>
                  {botoes.map((b) => (
                    <button
                      key={b.rotulo}
                      type="button"
                      aria-pressed={b.ligado}
                      className={`acesso-almox${b.ligado ? ' ativo' : ''}`}
                      disabled={!!ocupado || !online || b.travado}
                      onClick={() => void mudar(p, b.muda, `${b.rotulo} ${b.ligado ? 'desligado' : 'ligado'}.`)}
                    >
                      {b.rotulo} <b>{b.ligado ? '✓ Sim' : 'Não'}</b>
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
          {!lista.length && <li className="vazio">{pessoas.length ? 'Ninguém com esta busca.' : 'Nenhum viveirista ou coletor cadastrado ainda. Cadastre em Equipe.'}</li>}
        </ul>
      )}
      <details className="cartao">
        <summary>Outra pessoa da SEMARH, pelo e-mail</summary>
        <form className="formulario" onSubmit={(e) => void adicionar(e)} data-testid="form-pessoa-almox">
          <p className="dica explica">Para quem não é viveirista nem coletor. A pessoa precisa já ter conta no app. Ela entra podendo pedir material; depois, mude nos botões.</p>
          <label>
            E-mail da pessoa
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
          </label>
          <button className="botao-principal" disabled={!!ocupado || !online}>
            <Icone nome="certo" /> Pôr na lista
          </button>
        </form>
      </details>
    </Tela>
  );
}
