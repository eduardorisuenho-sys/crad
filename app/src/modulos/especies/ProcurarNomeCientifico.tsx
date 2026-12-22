/**
 * Procurar o nome científico pelo nome popular, na internet: lista oficial
 * do Tocantins (Flora e Funga do Brasil), GBIF e Wikipédia. Mostra as opções,
 * com os outros nomes populares e de onde veio; a pessoa escolhe.
 */
import { useState } from 'react';
import { ROTULO_FONTE, type CandidatoEspecie } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { useApp } from '../../contexto';
import { servidorPublico } from '../catalogo/api';
import { procurarNomeCientifico, type ResultadoProcura } from '../../plataforma/procurarEspecie';

export function ProcurarNomeCientifico({ nomes, aoEscolher }: { nomes: string[]; aoEscolher: (c: CandidatoEspecie, outrosNomes: string[]) => void | Promise<void> }) {
  const { db, sessao, online } = useApp();
  const [r, setR] = useState<ResultadoProcura | null>(null);
  const [procurando, setProcurando] = useState(false);
  const [escolhido, setEscolhido] = useState('');
  const [comNomes, setComNomes] = useState(true);
  const validos = nomes.map((n) => n.trim()).filter(Boolean);

  async function procurar() {
    setProcurando(true);
    setEscolhido('');
    try {
      setR(await procurarNomeCientifico(db, servidorPublico(sessao?.servidor), validos));
    } finally {
      setProcurando(false);
    }
  }

  return (
    <section className="cartao" data-testid="procurar-nome-cientifico">
      <h2>Procurar o nome científico</h2>
      <p className="dica explica">Pelo nome popular, na lista oficial do Tocantins (Flora e Funga do Brasil), no GBIF e na Wikipédia. Aceita erro de digitação e outras grafias. Você escolhe a espécie certa.</p>
      <button type="button" className="botao-secundario" disabled={!validos.length || procurando || !online} onClick={() => void procurar()}>
        <Icone nome="lupa" /> {procurando ? 'Procurando…' : validos.length ? `Procurar “${validos.join('”, “')}”` : 'Escreva um nome popular acima'}
      </button>
      {!online && <p className="dica">Precisa de internet.</p>}
      {r && (
        <>
          {!r.comFlora && <p className="dica">A lista oficial do Tocantins ainda não está no servidor: procuramos só no GBIF e na Wikipédia.</p>}
          {r.falharam.length > 0 && <p className="mensagem alerta">Não responderam agora: {r.falharam.join(', ')}. Tente de novo mais tarde.</p>}
          {!r.candidatos.length && <p className="vazio">Nada encontrado com esse nome. Tente outro nome popular da planta (ex.: o nome usado em outra região).</p>}
          {r.candidatos.length > 1 && <p className="dica">Mais de uma espécie com esse nome: confira a família e os outros nomes antes de escolher.</p>}
          <ul className="lista" data-testid="candidatos">
            {r.candidatos.map((c) => {
              const outros = c.nomes_populares.filter((n) => !validos.some((v) => v.toLowerCase() === n.toLowerCase()));
              const este = escolhido === c.nome_cientifico;
              return (
                <li key={c.nome_cientifico} className="cartao candidato">
                  <div>
                    <strong>
                      <i>{c.nome_cientifico}</i>
                    </strong>
                    {c.familia && <span> · {c.familia}</span>}
                    {c.no_tocantins && <span className="selo ok">ocorre no Tocantins</span>}
                  </div>
                  <small>
                    Achado como “{c.nome_achado}”{c.pontos < 85 ? ' (nome parecido)' : ''} · {c.fontes.map((f) => ROTULO_FONTE[f]).join(' · ')}
                    {c.url && (
                      <>
                        {' · '}
                        <a href={c.url} target="_blank" rel="noopener noreferrer">
                          ver a fonte
                        </a>
                      </>
                    )}
                  </small>
                  {outros.length > 0 && <small className="dica">Outros nomes: {outros.slice(0, 12).join(', ')}</small>}
                  {este ? (
                    <p className="mensagem">
                      <Icone nome="certo" tamanho={18} /> Escolhida. Confira e salve a ficha.
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="botao-principal"
                      onClick={async () => {
                        await aoEscolher(c, comNomes ? outros : []);
                        setEscolhido(c.nome_cientifico);
                      }}
                    >
                      É esta
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {r.candidatos.length > 0 && (
            <label className="linha-check">
              <input type="checkbox" checked={comNomes} onChange={(e) => setComNomes(e.target.checked)} /> Guardar também os outros nomes populares da espécie escolhida
            </label>
          )}
        </>
      )}
    </section>
  );
}
