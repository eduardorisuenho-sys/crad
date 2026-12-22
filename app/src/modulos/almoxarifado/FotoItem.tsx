/** Foto do item: a tirada no almoxarifado (guardada no aparelho) ou, no cadastro por lista, a ilustrativa de banco livre. */
import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { useApp } from '../../contexto';
import { fotoGuardadaOuBaixada } from '../../dados/arquivos';

export function FotoItem({ item, tamanho = 72, colecao = 'almox_item' }: { item: Record<string, unknown> & { id: string }; tamanho?: number; colecao?: string }) {
  const { db, sessao } = useApp();
  const m = useLiveQuery(() => db._miniaturas.get(item.id), [item.id]);
  const temFoto = !!item.miniatura || !!item.foto;
  useEffect(() => {
    if (m === undefined && temFoto) void fotoGuardadaOuBaixada(db, sessao, item.id, colecao);
  }, [m, temFoto, db, sessao, item.id, colecao]);
  if (m?.blob) return <MiniaturaBlob blob={m.blob} alt={`Foto de ${String(item.nome ?? '')}`} tamanho={tamanho} />;
  if (item.foto_ilustrativa_url)
    return (
      <span className="foto-ilustrativa" title={String(item.foto_credito ?? '')}>
        <img className="miniatura" src={String(item.foto_ilustrativa_url)} alt={`Foto ilustrativa de ${String(item.nome ?? '')}`} width={tamanho} height={tamanho} loading="lazy" />
        <small>ilustrativa</small>
      </span>
    );
  return (
    <span className="miniatura vazia icone-item" style={{ width: tamanho, height: tamanho }} aria-hidden="true">
      <Icone nome="caixa" tamanho={Math.round(tamanho / 2)} />
    </span>
  );
}
