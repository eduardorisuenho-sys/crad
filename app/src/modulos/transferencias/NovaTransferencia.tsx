/**
 * Enviar do meu lote para outro viveiro (sem pedido): sementes na medida em
 * que o lote foi cadastrado (frutos, litros, kg, g ou unidades), mudas em
 * número. Precisa de internet: o servidor confere o saldo.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bloqueioMaterial, bloqueioQuantidade, descreverMaterial, medidaInteira, numBR, perguntaQuantidade, podeSair, type TipoTransferencia } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { enviar, lerEstoques, type Estoques } from './api';

export function NovaTransferencia() {
  const { sessao, online, sincronizar } = useApp();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const tipo: TipoTransferencia = params.get('tipo') === 'mudas' ? 'mudas' : 'sementes';
  const loteId = params.get('lote') ?? '';
  const [estoques, setEstoques] = useState<Estoques | null>(null);
  const [erro, setErro] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [destino, setDestino] = useState('');
  const [texto, setTexto] = useState('');
  const [quemLeva, setQuemLeva] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!online) return;
    lerEstoques(sessao)
      .then(setEstoques)
      .catch((e) => setErro(e.message));
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lote = estoques ? (tipo === 'sementes' ? estoques.sementes : estoques.mudas).find((l) => l.lote_id === loteId) : undefined;
  const viveiroDoLote = estoques?.viveiros.find((v) => v.id === lote?.viveiro_id);
  const material = lote?.material ?? 'semente';
  const unidade = lote?.unidade ?? 'g';
  const semMedida = tipo === 'sementes' && lote && !(Number(lote.quantidade ?? 0) > 0);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!lote) return;
    setErro('');
    const n = tipo === 'sementes' ? (lerNumero(quantidade) ?? 0) : Number(quantidade) || 0;
    const b = tipo === 'sementes' ? bloqueioMaterial(lote, n) : bloqueioQuantidade('mudas', { mudas: n }, podeSair(lote, 'mudas'));
    if (b) return setErro(b);
    if (!destino) return setErro('Escolha para qual viveiro vai.');
    setEnviando(true);
    try {
      const t = await enviar(sessao, {
        tipo,
        lote_origem_id: loteId,
        viveiro_destino_id: destino,
        quem_leva: quemLeva,
        observacao: texto,
        ...(tipo === 'sementes' ? { quantidade: n } : { quantidade_mudas: n }),
      });
      await sincronizar();
      navegar(`/transferencias/${t.id}?enviada=1`, { replace: true });
    } catch (x) {
      setErro((x as Error).message);
    }
    setEnviando(false);
  }

  return (
    <Tela titulo={tipo === 'sementes' ? 'Enviar sementes' : 'Enviar mudas'}>
      {!online && <p className="mensagem alerta">Precisa de internet.</p>}
      {online && !estoques && !erro && <p className="vazio">Carregando…</p>}
      {estoques && !lote && <p className="mensagem alerta">Este lote não tem mais saldo para transferir.</p>}
      {semMedida && <p className="mensagem alerta">Este lote não tem a quantidade registrada. Pese ou conte as sementes na ficha do lote e depois envie.</p>}
      {lote && !semMedida && (
        <form className="formulario" onSubmit={salvar} data-testid="nova-transferencia">
          <section className="cartao">
            <h2>{lote.especie}</h2>
            <p>
              Lote {lote.codigo} · {viveiroDoLote?.nome}
            </p>
            <p className="dica">
              {tipo === 'sementes'
                ? `No lote: ${descreverMaterial(material, unidade, Number(lote.quantidade ?? 0))}${lote.a_pesar ? ' (ainda sem pesar)' : ''}.`
                : `Podem sair ${numBR(lote.disponiveis)} mudas (as reservadas para pedidos ficam).`}
            </p>
          </section>
          <label>
            Para qual viveiro
            <select required value={destino} onChange={(e) => setDestino(e.target.value)}>
              <option value="">Escolha</option>
              {estoques!.viveiros
                .filter((v) => v.id !== lote.viveiro_id)
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nome}
                  </option>
                ))}
            </select>
          </label>
          <label>
            {tipo === 'sementes' ? perguntaQuantidade(material, unidade) : 'Quantas mudas'}
            {tipo === 'sementes' && !medidaInteira(unidade) ? (
              <input {...CAMPO_DECIMAL} required value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
            ) : (
              <input inputMode="numeric" required value={quantidade} onChange={(e) => setQuantidade(e.target.value.replace(/\D/g, ''))} />
            )}
          </label>
          <label>
            Quem leva (opcional)
            <input value={quemLeva} onChange={(e) => setQuemLeva(e.target.value)} placeholder="Ex.: motorista da SEMARH" />
          </label>
          <label>
            Observação (opcional)
            <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
          </label>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={enviando || !online}>
            <Icone nome="certo" /> {enviando ? 'Enviando…' : 'Registrar o envio'}
          </button>
          <p className="dica explica">Sai deste lote e já entra num lote novo do outro viveiro, na mesma medida. O outro viveiro não precisa confirmar.</p>
        </form>
      )}
      {!lote && erro && <p className="erro">{erro}</p>}
    </Tela>
  );
}
