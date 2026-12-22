/**
 * Animação da logomarca em vetor (água, semente, broto, folhas, orvalho). `quadro(t)` desenha
 * qualquer instante, em segundos; de FIM em diante é a logomarca oficial, sem deformação.
 * As peças (pecas.json) são a logomarca oficial (public/marca/simbolo.png) redesenhada em curvas.
 */
import pecas from './pecas.json';

export const FIM = 4.6;
type Funcao = (x: number, y: number) => [number, number];
const P: Record<string, string> = pecas;
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  fx = (t: number, a: number, b: number) => lim((t - a) / (b - a)),
  mix = (a: number, b: number, p: number) => a + (b - a) * p;
const sai = (p: number) => 1 - (1 - p) ** 3,
  suave = (p: number) => p * p * (3 - 2 * p);
const mola = (t: number, z: number, w: number) => (t <= 0 ? 0 : 1 - Math.exp(-z * t) * (Math.cos(w * t) + (z / w) * Math.sin(w * t)));
const partir = (d: string) => d.split(/(-?\d+(?:\.\d+)?)/);
const mover = (tk: string[], f: Funcao) => {
  let r = '',
    i = 0,
    x = 0;
  for (let j = 0; j < tk.length; j++) {
    if (j % 2) {
      if (i++ % 2) {
        const q = f(x, +tk[j]);
        r += q[0].toFixed(2) + ' ' + q[1].toFixed(2);
      } else x = +tk[j];
    } else if (!(i % 2)) r += tk[j];
  }
  return r;
};
const GOTINHA = 'M0 -15C3 -7 9 -1 9 6A9 9 0 0 1 -9 6C-9 -1 -3 -7 0 -15Z';
// folha: base x,y · ponta x,y · quando abre · giro inicial
const FOLHAS: [string, number, number, number, number, number, number][] = [
  ['f7', 133, 240, 1, 206, 2.07, 34],
  ['f6', 150, 215, 160, 112, 2.08, -30],
  ['f5', 327, 221, 423, 234, 2.13, -34],
  ['f3', 322, 173, 330, 82, 2.18, 30],
  ['f4', 365, 167, 480, 126, 2.18, -28],
  ['f1', 208, 88, 141, 21, 2.22, 30],
  ['f2', 235, 97, 293, 2, 2.3, -30],
];
// traços por dentro dos galhos: caminho · largura final · começo · duração
const RISCOS: [string, number, number, number][] = [
  ['M224 456C222 390 226 350 230 315C234 285 238 255 238 232C237 200 230 165 228 128', 46, 1.3, 0.72],
  ['M228 134C229 118 233 106 238 90', 30, 1.98, 0.22],
  ['M228 134C222 112 214 96 203 82', 30, 1.98, 0.22],
  ['M223 352C216 320 200 290 182 276C166 254 150 244 126 237', 38, 1.69, 0.44],
  ['M160 252C152 238 148 225 150 206', 26, 1.94, 0.2],
  ['M230 332C238 295 250 272 266 256C290 224 325 192 374 160', 38, 1.69, 0.54],
  ['M285 232C300 222 315 220 336 220', 26, 1.98, 0.2],
  ['M314 198C320 188 322 180 323 164', 26, 2.03, 0.2],
];
const RESPINGO = [
  [-330, -420, 5.5],
  [-210, -560, 4],
  [-90, -640, 3],
  [120, -620, 4.4],
  [230, -500, 5.5],
  [340, -380, 3.4],
  [-410, -300, 2.8],
  [60, -520, 2.6],
];
const BOLHAS = [
  [180, 425, 3.6, 0.98],
  [262, 418, 5, 1.1],
  [205, 430, 2.6, 1.25],
  [285, 392, 3, 1.35],
  [165, 400, 2.4, 1.45],
];
const TOQUE = 0.7,
  ORVALHO = 3.42;
const tk: Record<string, string[]> = {};
for (const k in P) tk[k] = partir(P[k]);
const rk = RISCOS.map((r) => partir(r[0]));
let conta = 0;
export function criarLogo(alvo: HTMLElement): (t: number) => void {
  const i = 'l' + ++conta;
  alvo.innerHTML = `<svg viewBox="0 0 480 592" aria-hidden="true"><defs>
<mask id="${i}g" maskUnits="userSpaceOnUse" x="-40" y="-40" width="560" height="580"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${RISCOS.map(() => '<path data-r/>').join('')}</g></mask>
<mask id="${i}o" maskUnits="userSpaceOnUse" x="80" y="370" width="400" height="170"><path data-n="veu" d="M10 370C90 480 220 500 290 465C340 440 380 430 440 440" fill="none" stroke="#fff" stroke-width="160" stroke-linecap="round" pathLength="1"/></mask>
<clipPath id="${i}c"><path data-n="corte"/></clipPath>
<radialGradient id="${i}v" gradientUnits="userSpaceOnUse" cx="185" cy="330" r="190"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#33618d" stop-opacity=".6"/></radialGradient>
<linearGradient id="${i}b"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path data-n="gota" fill="#259ad4"/>
<g clip-path="url(#${i}c)"><path data-n="volume" fill="url(#${i}v)"/>
${BOLHAS.map((b) => `<circle data-b r="${b[2]}" fill="none" stroke="#fff" stroke-width="1.6"/>`).join('')}
<path data-n="reflexo" d="M146 392C143 352 165 316 190 286" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" pathLength="1"/>
<g data-n="semente"><path d="M0 -13C8 -7 9 6 0 13C-9 6 -8 -7 0 -13Z" fill="#48672f"/><path d="M1 -8C4 -2 4 4 1 9" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/></g></g>
<g mask="url(#${i}g)"><path data-n="tronco" fill="var(--fundo,#fff)" stroke="var(--fundo,#fff)" stroke-width=".9"/><path data-n="galhos" stroke-width=".7"/></g>
<g clip-path="url(#${i}c)"><rect data-n="brilho" x="-45" y="180" width="90" height="320" fill="url(#${i}b)"/></g>
${FOLHAS.map(() => '<path data-f stroke-width=".7"/>').join('')}
<path data-n="verde" fill="#48672f" d="${P.verde}"/>
<g mask="url(#${i}o)"><path data-n="ondas" fill="#33618d"/></g>
<g fill="none" stroke="#259ad4"><ellipse data-a/><ellipse data-a/><ellipse data-a/></g>
<g fill="#259ad4">${RESPINGO.map(() => `<path data-p d="${GOTINHA}"/>`).join('')}<path data-n="queda" d="${GOTINHA}"/><path data-n="orvalho" d="${GOTINHA}"/></g>
<g font-weight="800" font-size="72" text-anchor="middle" fill="#48672f">${[
    ['C', 150],
    ['R', 201],
    ['A', 252],
    ['D', 304],
  ]
    .map((l) => `<text data-l x="${l[1]}" y="586">${l[0]}</text>`)
    .join('')}</g></svg>`;
  const N: Record<string, SVGElement> = {},
    L = (k: string) => [...alvo.querySelectorAll<SVGElement>(`[data-${k}]`)];
  L('n').forEach((e) => {
    N[e.dataset.n!] = e;
  });
  const R = L('r'),
    F = L('f'),
    A = L('a'),
    G = L('p'),
    B = L('b'),
    LT = L('l');
  const at = (e: SVGElement, o: Record<string, string | number>) => {
    for (const k in o) e.setAttribute(k, String(o[k]));
  };
  return (t) => {
    const fim = t >= FIM,
      calma = 1 - suave(fx(t, FIM - 0.9, FIM));
    // ondulação: corrente que se acalma + anéis dos dois toques na água
    const anel = (x: number, t0: number, x0: number, f: number) => {
      const u = t - t0,
        d = Math.abs(x - x0);
      return u <= 0 ? 0 : f * lim((u * 420 - d) / 90) * lim(u * 8) * Math.exp(-2.6 * u - d / 110) * Math.sin(d * 0.06 - u * 14);
    };
    const corrente = 7 * Math.exp(-t * 0.55) * calma;
    const agua = (x: number) => {
      const e = lim((x - 121) / 60);
      return fim ? 0 : e * (corrente * lim((x - 100) / 220) * Math.sin(x * 0.03 - t * 5.2) + calma * (anel(x, TOQUE, 226, 9) + anel(x, ORVALHO, 382, 7)));
    };
    // gota: mola vertical e horizontal fora de fase + tremor da superfície
    const u = t - TOQUE,
      sy = fim ? 1 : mola(u - 0.1, 4.8, 9.4),
      sx = fim ? 1 : mola(u - 0.07, 5.4, 8.2),
      treme = fim || u < 0 ? 0 : Math.exp(-3 * u) * 8 * calma * lim((u - 0.12) * 3) * Math.min(sx, 1);
    const corpo: Funcao = (x, y) => {
      const an = Math.atan2(y - 370, x - 226),
        r = treme * Math.sin(3 * an + u * 13),
        w = lim((y - 385) / 45);
      return [226 + (x - 226) * sx + Math.cos(an) * r, 462 + (y - 462) * sy + Math.sin(an) * r * (1 - w) + agua(x) * w];
    };
    // vento: a planta inteira se curva, mais no alto
    const v = t - 1.6,
      vento = fim || v < 0 ? 0 : Math.min(1, v * 3) * 17 * Math.sin(v * 5.6) * Math.exp(-1.25 * v) * calma;
    const planta: Funcao = (x, y) => {
      const q = corpo(x, y),
        h = Math.max(0, (275 - y) / 270);
      return [q[0] + vento * h ** 1.5, q[1] + Math.abs(vento) * 0.12 * h];
    };
    const livre: Funcao = (x, y) => {
      const h = Math.max(0, (275 - y) / 270);
      return [x + vento * h ** 1.5, y + Math.abs(vento) * 0.12 * h];
    };
    const dg = u <= 0 ? '' : mover(tk.gota, corpo);
    at(N.gota, { d: dg });
    at(N.corte, { d: dg });
    const vida = suave(fx(t, 0.8, 1.2)) * (1 - suave(fx(t, 3.4, 4.3)));
    at(N.volume, { d: dg, opacity: vida });
    at(N.reflexo, {
      opacity: 0.75 * vida,
      'stroke-dasharray': '1 2',
      'stroke-dashoffset': 1 - sai(fx(t, 0.95, 1.5)),
      transform: `translate(${(226 * (1 - sx)).toFixed(2)} ${(462 * (1 - sy)).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`,
    });
    B.forEach((e, k) => {
      const b = BOLHAS[k],
        p = fx(t, b[3], b[3] + 1.1);
      at(e, { cx: b[0] + Math.sin(p * 11 + k) * 4, cy: b[1] - p * (105 + k * 12), opacity: p <= 0 || p >= 1 ? 0 : 0.7 * Math.sin(Math.PI * p) });
    });
    // semente: afunda balançando, pousa e dá lugar ao broto
    const sp = fx(t, 0.86, 1.32),
      so = fx(t, 0.84, 0.95) * (1 - fx(t, 1.42, 1.62));
    at(N.semente, {
      opacity: so,
      transform: `translate(${(225 + Math.sin(sp * 7) * 13 * (1 - sp)).toFixed(2)} ${mix(335, 434, suave(sp)).toFixed(2)}) rotate(${(Math.sin(sp * 8) * 38 * (1 - sp) + 18 * (1 - sp)).toFixed(1)}) scale(${mix(1, 0.6, fx(t, 1.42, 1.62)).toFixed(2)})`,
    });
    // tronco e galhos: nascem finos e engrossam enquanto sobem
    R.forEach((e, k) => {
      const r = RISCOS[k],
        p = suave(fx(t, r[2], r[2] + r[3]));
      e.setAttribute('d', mover(rk[k], planta));
      const c = (e as SVGPathElement).getTotalLength();
      at(e, { opacity: p > 0 ? 1 : 0, 'stroke-dasharray': `${(c * p).toFixed(1)} 2000`, 'stroke-width': (r[1] * mix(0.16, 1, suave(fx(t, r[2] + 0.1, r[2] + r[3] + 0.45)))).toFixed(2) });
    });
    const tom = (p: number) =>
      `rgb(${[
        [142, 72],
        [176, 103],
        [92, 47],
      ]
        .map((c) => Math.round(mix(c[0], c[1], p)))
        .join()})`;
    at(N.tronco, { d: t < 1.3 ? '' : mover(tk.tronco, planta) });
    const cg = tom(fx(t, 1.9, 2.8));
    at(N.galhos, { d: t < 1.3 ? '' : mover(tk.galhos, planta), fill: cg, stroke: cg });
    // folhas: botão fechado que se alonga, depois abre a largura, com mola
    F.forEach((e, k) => {
      const [id, bx, by, px, py, t0, gi] = FOLHAS[k],
        w = t - t0;
      if (w <= 0 || fim) return at(e, { d: '' });
      const a = Math.atan2(py - by, px - bx),
        c = Math.cos(a),
        s = Math.sin(a),
        al = mola(w, 7, 8),
        la = mola(w - 0.12, 5.4, 9.5) * 0.94 + 0.06 * lim(w * 4),
        g = ((gi * Math.PI) / 180) * (1 - mola(w, 3.6, 8.5)),
        cg2 = Math.cos(g),
        sg = Math.sin(g),
        cor = tom(fx(w, 0.15, 1.1));
      at(e, {
        fill: cor,
        stroke: cor,
        d: mover(tk[id], (x, y) => {
          const X = x - bx,
            Y = y - by;
          let m = (X * c + Y * s) * al,
            n = (-X * s + Y * c) * la;
          n += (1 - la) * m * m * 0.0016 * Math.sign(gi);
          const x1 = m * c - n * s,
            y1 = m * s + n * c;
          return livre(bx + x1 * cg2 - y1 * sg, by + x1 * sg + y1 * cg2);
        }),
      });
    });
    at(N.verde, { opacity: fim ? 1 : 0 });
    N.galhos.style.display = fim ? 'none' : '';
    at(N.ondas, { d: mover(tk.ondas, (x, y) => [x, y + agua(x)]) });
    at(N.veu, { 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 - sai(fx(t, 0, 0.8)), opacity: t > 0 ? 1 : 0 });
    // anéis na superfície
    [
      [TOQUE, 226, 436, 95],
      [TOQUE + 0.13, 226, 436, 60],
      [ORVALHO, 382, 412, 32],
    ].forEach((q, k) => {
      const p = fx(t, q[0], q[0] + 0.6);
      at(A[k], { cx: q[1], cy: q[2], rx: q[3] * sai(p), ry: q[3] * 0.17 * sai(p), 'stroke-width': mix(4, 0.4, p), opacity: p <= 0 || p >= 1 ? 0 : 1 - p });
    });
    // respingos: subida e queda com gravidade
    G.forEach((e, k) => {
      const [vx, vy, r] = RESPINGO[k],
        w = t - TOQUE - 0.02,
        y = 434 + vy * w + 1050 * w * w,
        V = vy + 2100 * w;
      at(e, {
        opacity: w <= 0 || y > 440 ? 0 : 1,
        transform: `translate(${(226 + vx * w).toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(V, vx) * 57.3 - 90).toFixed(0)}) scale(${(r / 9).toFixed(2)})`,
      });
    });
    // gota que cai: acelera e se alonga
    const q = fx(t, 0.22, TOQUE),
      es = 1 + 0.45 * q * q;
    at(N.queda, { opacity: q <= 0 || q >= 1 ? 0 : lim(q * 8), transform: `translate(226 ${mix(-30, 430, q * q).toFixed(1)}) scale(${(1.35 / Math.sqrt(es)).toFixed(3)} ${(1.35 * es).toFixed(3)})` });
    // orvalho: junta na ponta da folha, pinga e fecha o ciclo da água
    const o = fx(t, 2.72, 3.1),
      c0 = fx(t, 3.1, ORVALHO),
      pt = livre(382, 246);
    at(N.orvalho, {
      opacity: o <= 0 || c0 >= 1 ? 0 : 1,
      transform: `translate(${mix(pt[0], 382, c0).toFixed(1)} ${mix(pt[1] + o * 5, 410, c0 * c0).toFixed(1)}) scale(${(0.72 * sai(o)).toFixed(2)} ${(0.72 * sai(o) * (1 + 0.35 * c0)).toFixed(2)})`,
    });
    const bp = fx(t, 3.3, 4.2);
    at(N.brilho, { opacity: bp <= 0 || bp >= 1 ? 0 : 1, transform: `translate(${mix(70, 400, suave(bp)).toFixed(1)} 0) skewX(-14)` });
    LT.forEach((e, k) => {
      const w = t - 2.45 - k * 0.075,
        m = mola(w, 7.5, 8);
      at(e, { opacity: lim(w * 6), transform: `translate(0 ${(30 * (1 - m)).toFixed(2)})` });
    });
  };
}
