/**
 * Foto: botão grande que abre a câmera e, ao lado, "Anexar foto", que abre a
 * galeria ou os arquivos do aparelho. `soCamera` deixa só a câmera (usado na
 * comprovação do pós-plantio, em que a foto precisa ser tirada na hora).
 */
import { useId, type ReactNode } from 'react';
import { Icone } from './Icone';

function Entrada({ id, camera, aoEscolher }: { id: string; camera: boolean; aoEscolher: (f: File) => void }) {
  return (
    <input
      id={id}
      type="file"
      accept="image/*"
      {...(camera ? { capture: 'environment' as const } : {})}
      hidden
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) aoEscolher(f);
      }}
    />
  );
}

export function BotaoFoto({
  aoEscolher,
  children,
  className = 'botao-grande',
  soCamera = false,
  compacto = false,
  rotuloAnexar = 'Anexar foto',
}: {
  aoEscolher: (f: File) => void;
  children: ReactNode;
  className?: string;
  /** Só a câmera, sem anexar da galeria. */
  soCamera?: boolean;
  /** Botão de anexar pequeno (só o ícone), para listas de chips. */
  compacto?: boolean;
  /** Nome do botão de anexar (também lido pelo leitor de tela). */
  rotuloAnexar?: string;
}) {
  const id = useId();
  const idAnexar = useId();
  const camera = (
    <label htmlFor={id} className={className} role="button">
      {children}
      <Entrada id={id} camera aoEscolher={aoEscolher} />
    </label>
  );
  if (soCamera) return camera;
  return (
    <div className={`foto-par${compacto ? ' compacto' : ''}`}>
      {camera}
      <label htmlFor={idAnexar} className={compacto ? 'chip-anexar anexar-foto' : 'botao-anexar anexar-foto'} role="button" aria-label={rotuloAnexar} title={rotuloAnexar} data-testid="anexar-foto">
        <Icone nome="imagem" tamanho={compacto ? 18 : 22} />
        {!compacto && <span>{rotuloAnexar.split(':')[0]}</span>}
        <Entrada id={idAnexar} camera={false} aoEscolher={aoEscolher} />
      </label>
    </div>
  );
}
