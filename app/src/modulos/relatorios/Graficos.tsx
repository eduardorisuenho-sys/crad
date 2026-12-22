/** Barras e mapa simples (SVG), com as cores da logo e números escritos ao lado. */
import { useMemo, type KeyboardEvent } from 'react';
import { mostrarNumero } from '../../plataforma/numero';

/** Barras horizontais de uma série só: o título diz o que é; cada barra tem o número escrito. */
export function Barras({ titulo, itens, unidade = '' }: { titulo: string; itens: { rotulo: string; valor: number }[]; unidade?: string }) {
  const max = Math.max(1, ...itens.map((i) => i.valor));
  return (
    <figure className="barras" aria-label={titulo}>
      <figcaption>{titulo}</figcaption>
      {itens.length === 0 && <p className="dica">Sem dados no período.</p>}
      <ul>
        {itens.map((i) => (
          <li key={i.rotulo} title={`${i.rotulo}: ${mostrarNumero(i.valor)}${unidade}`}>
            <span className="barras-rotulo">{i.rotulo}</span>
            <span className="barras-trilho">
              <span className="barras-barra" style={{ width: `${(i.valor / max) * 100}%` }} />
            </span>
            <strong>
              {mostrarNumero(i.valor)}
              {unidade}
            </strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/**
 * Colunas por período (ex.: mês), com duas séries lado a lado (ex.: pedidas e
 * entregues). Cada coluna tem o número escrito; a legenda diz as cores.
 */
export function Colunas({ titulo, itens, series, aoTocar, ativo }: { titulo: string; itens: { rotulo: string; valores: number[] }[]; series: string[]; /** tocar numa coluna (índice) filtra a tela */ aoTocar?: (i: number) => void; ativo?: number }) {
  const max = Math.max(1, ...itens.flatMap((i) => i.valores));
  const larg = Math.max(320, itens.length * (series.length * 26 + 18));
  const alt = 190;
  const base = 150;
  const passo = larg / Math.max(1, itens.length);
  const lc = Math.min(24, (passo - 14) / series.length);
  return (
    <figure className="colunas" aria-label={titulo}>
      <figcaption>{titulo}</figcaption>
      <ul className="legenda">
        {series.map((nome, k) => (
          <li key={nome}>
            <span className={`marca serie-${k}`} /> {nome}
          </li>
        ))}
      </ul>
      {itens.length === 0 ? (
        <p className="dica">Sem dados no período.</p>
      ) : (
        <div className="rolagem">
          <svg viewBox={`0 0 ${larg} ${alt}`} width={larg} height={alt} role={aoTocar ? 'group' : 'img'} aria-label={titulo}>
            <line x1={0} x2={larg} y1={base} y2={base} className="eixo" />
            {itens.map((it, i) => {
              const x0 = i * passo + (passo - lc * series.length - 2 * (series.length - 1)) / 2;
              return (
                <g
                  key={it.rotulo}
                  className={aoTocar ? `tocavel${ativo !== undefined && ativo !== i ? ' apagado' : ''}` : undefined}
                  {...(aoTocar && {
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': it.rotulo,
                    'aria-pressed': ativo === i,
                    onClick: () => aoTocar(i),
                    onKeyDown: (e: KeyboardEvent) => {
                      if (e.key !== 'Enter' && e.key !== ' ') return;
                      e.preventDefault();
                      aoTocar(i);
                    },
                  })}
                >
                  {aoTocar && <rect x={i * passo} y={0} width={passo} height={alt} fill="transparent" />}
                  <title>{`${it.rotulo}: ${series.map((n, k) => `${n} ${mostrarNumero(it.valores[k] ?? 0)}`).join(' · ')}`}</title>
                  {it.valores.map((v, k) => {
                    const h = (v / max) * (base - 22);
                    const x = x0 + k * (lc + 2);
                    return (
                      <g key={k}>
                        <rect x={x} y={base - h} width={lc} height={Math.max(h, v > 0 ? 2 : 0)} rx={3} className={`serie-${k}`} />
                        <text x={x + lc / 2} y={base - h - 4} textAnchor="middle" className="valor">
                          {mostrarNumero(v)}
                        </text>
                      </g>
                    );
                  })}
                  <text x={i * passo + passo / 2} y={base + 18} textAnchor="middle" className="rotulo">
                    {it.rotulo}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </figure>
  );
}

/**
 * Barras horizontais com várias séries: empilhadas (partes de um todo, ex.:
 * disponíveis + reservadas + em formação) ou lado a lado (comparar, ex.:
 * disponíveis × pedidas). Legenda sempre; o número vai escrito.
 */
export function BarrasMulti({ titulo, series, itens, empilhado = false }: { titulo: string; series: string[]; itens: { rotulo: string; valores: number[] }[]; empilhado?: boolean }) {
  const max = Math.max(1, ...itens.map((i) => (empilhado ? i.valores.reduce((s, v) => s + v, 0) : Math.max(...i.valores))));
  return (
    <figure className="barras barras-multi" aria-label={titulo}>
      <figcaption>{titulo}</figcaption>
      <ul className="legenda">
        {series.map((nome, k) => (
          <li key={nome}>
            <span className={`marca serie-${k}`} /> {nome}
          </li>
        ))}
      </ul>
      {itens.length === 0 && <p className="dica">Sem dados.</p>}
      <ul>
        {itens.map((i) => (
          <li key={i.rotulo} title={`${i.rotulo}: ${series.map((n, k) => `${n} ${mostrarNumero(i.valores[k] ?? 0)}`).join(' · ')}`}>
            <span className="barras-rotulo">{i.rotulo}</span>
            {empilhado ? (
              <>
                <span className="barras-trilho barras-pilha">
                  {i.valores.map((v, k) => (v > 0 ? <span key={k} className={`barras-barra serie-${k}`} style={{ width: `${(v / max) * 100}%` }} /> : null))}
                </span>
                <strong>{mostrarNumero(i.valores.reduce((s, v) => s + v, 0))}</strong>
              </>
            ) : (
              <span className="barras-pares">
                {i.valores.map((v, k) => (
                  <span key={k} className="barras-par">
                    <span className="barras-trilho">
                      <span className={`barras-barra serie-${k}`} style={{ width: `${(v / max) * 100}%` }} />
                    </span>
                    <strong>{mostrarNumero(v)}</strong>
                  </span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export interface PontoMapa {
  lat: number;
  lon: number;
  rotulo: string;
  /** tamanho relativo (ex.: mudas) */
  peso?: number;
  cor?: 'verde' | 'azul' | 'escuro';
}

const L = 360;
const A = 300;
const M = 18;

/** Mapa de pontos sem fundo (funciona sem internet). */
export function MapaPontos({ pontos, rotulo }: { pontos: PontoMapa[]; rotulo: string }) {
  const proj = useMemo(() => {
    if (!pontos.length) return null;
    const minLat = Math.min(...pontos.map((p) => p.lat));
    const maxLat = Math.max(...pontos.map((p) => p.lat));
    const minLon = Math.min(...pontos.map((p) => p.lon));
    const maxLon = Math.max(...pontos.map((p) => p.lon));
    const cos = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
    const larg = Math.max((maxLon - minLon) * cos, 0.05);
    const alt = Math.max(maxLat - minLat, 0.05);
    const esc = Math.min((L - 2 * M) / larg, (A - 2 * M) / alt);
    return {
      x: (lon: number) => M + (lon - minLon) * cos * esc + (L - 2 * M - larg * esc) / 2,
      y: (lat: number) => A - M - (lat - minLat) * esc - (A - 2 * M - alt * esc) / 2,
      km80: Math.round(((80 / esc) * 111.32) * 10) / 10,
    };
  }, [pontos]);
  if (!proj) return <p className="dica">Nenhum ponto para mostrar.</p>;
  const maxPeso = Math.max(1, ...pontos.map((p) => p.peso ?? 1));
  const cor = { verde: 'var(--verde)', azul: 'var(--azul)', escuro: 'var(--azul-escuro)' };
  return (
    <svg className="mapa-rota mapa-pontos" viewBox={`0 0 ${L} ${A}`} role="img" aria-label={rotulo}>
      <rect x="0" y="0" width={L} height={A} rx="12" fill="var(--azul-10)" />
      {pontos.map((p, i) => (
        <circle key={i} cx={proj.x(p.lon)} cy={proj.y(p.lat)} r={5 + 9 * Math.sqrt((p.peso ?? 1) / maxPeso)} fill={cor[p.cor ?? 'verde']} fillOpacity="0.8" stroke="var(--branco)" strokeWidth="2">
          <title>{p.rotulo}</title>
        </circle>
      ))}
      <g transform={`translate(${L - M - 80} ${A - 10})`}>
        <line x1="0" x2="80" y1="0" y2="0" stroke="var(--azul-escuro)" strokeWidth="2" />
        <text x="40" y="-5" textAnchor="middle" fontSize="11" fill="var(--azul-escuro)">
          {mostrarNumero(proj.km80)} km
        </text>
      </g>
    </svg>
  );
}
