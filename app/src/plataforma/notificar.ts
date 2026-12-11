/**
 * Avisos com som: toca um "plim" (gerado no aparelho, sem arquivo) e, se a
 * pessoa permitiu, mostra a notificação do celular/computador.
 */
const CHAVE_SOM = 'crads_som';

export function somLigado(): boolean {
  try {
    return localStorage.getItem(CHAVE_SOM) !== '0';
  } catch {
    return true;
  }
}

export function ligarSom(ligado: boolean) {
  try {
    localStorage.setItem(CHAVE_SOM, ligado ? '1' : '0');
  } catch {
    /* sem armazenamento: fica o padrão (ligado) */
  }
}

const CHAVE_VIBRAR = 'crads_vibrar';

export function vibrarLigado(): boolean {
  try {
    return localStorage.getItem(CHAVE_VIBRAR) !== '0';
  } catch {
    return true;
  }
}

export function ligarVibrar(ligado: boolean) {
  try {
    localStorage.setItem(CHAVE_VIBRAR, ligado ? '1' : '0');
  } catch {
    /* sem armazenamento: fica o padrão (ligado) */
  }
}

/** Celular que vibra (o iPhone não deixa app web vibrar). */
export const podeVibrar = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export type TipoAviso = 'bom' | 'atencao';

let contexto: AudioContext | null = null;
let ultimoToque = 0;

/** Quando foi o último toque (para não tocar duas vezes o mesmo aviso). */
export const msDesdeUltimoToque = () => Date.now() - ultimoToque;

/**
 * Toque do aviso, com vibração:
 * - "bom" (salvou, aprovou, chegaram mudas): duas notas agudas e vibração curta;
 * - "atencao" (erro, recusado, prazo vencido, falta muda): dois toques graves e vibração longa.
 * Som e vibração ligam e desligam separados, em Ajustes.
 */
export function tocarSom(tipo: TipoAviso = 'bom') {
  ultimoToque = Date.now();
  // para os testes e para conferir: o último aviso tocado
  try {
    document.documentElement.dataset.ultimoToque = tipo;
  } catch {
    /* sem documento */
  }
  if (vibrarLigado()) {
    try {
      navigator.vibrate?.(tipo === 'atencao' ? [300, 120, 300, 120, 300] : [120, 60, 120]);
    } catch {
      /* sem vibração neste aparelho */
    }
  }
  if (!somLigado()) return;
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    contexto ??= new Ctx();
    void contexto.resume();
    const t = contexto.currentTime;
    const notas: (readonly [number, number, number])[] =
      tipo === 'atencao'
        ? [
            [392, 0, 0.32],
            [294, 0.26, 0.42],
          ]
        : [
            [880, 0, 0.35],
            [1320, 0.18, 0.35],
          ];
    for (const [freq, inicio, dur] of notas) {
      const osc = contexto.createOscillator();
      const vol = contexto.createGain();
      osc.type = tipo === 'atencao' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      vol.gain.setValueAtTime(0.0001, t + inicio);
      vol.gain.exponentialRampToValueAtTime(tipo === 'atencao' ? 0.5 : 0.35, t + inicio + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + inicio + dur);
      osc.connect(vol).connect(contexto.destination);
      osc.start(t + inicio);
      osc.stop(t + inicio + dur + 0.05);
    }
  } catch {
    /* sem som neste aparelho */
  }
}

export function permissaoNotificacao(): NotificationPermission | 'indisponivel' {
  return typeof Notification === 'undefined' ? 'indisponivel' : Notification.permission;
}

export async function pedirPermissaoNotificacao(): Promise<NotificationPermission | 'indisponivel'> {
  if (typeof Notification === 'undefined') return 'indisponivel';
  return Notification.requestPermission();
}

/** Notificação do sistema (aparece mesmo com o app em segundo plano, enquanto ele estiver aberto). */
export async function notificarNoAparelho(titulo: string, texto: string, tipo: TipoAviso = 'bom') {
  if (permissaoNotificacao() !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(titulo, { body: texto, icon: '/icones/icone-192.png', badge: '/icones/icone-192.png', tag: titulo, silent: false, vibrate: vibrarLigado() ? (tipo === 'atencao' ? [300, 120, 300, 120, 300] : [120, 60, 120]) : undefined } as NotificationOptions);
    else new Notification(titulo, { body: texto });
  } catch {
    /* sem notificação do sistema: fica o aviso na tela */
  }
}

/** Chave pública (base64url) no formato que o navegador pede. */
function chaveBytes(base64url: string): Uint8Array {
  const b64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

export type ResultadoInscricao = 'ok' | 'sem-suporte' | 'sem-permissao' | 'sem-servidor';

/**
 * Inscreve este aparelho para receber avisos mesmo com o app fechado (Web
 * Push). Precisa da permissão de notificação e de internet. No iPhone, só
 * funciona com o app instalado na tela inicial (iOS 16.4 ou mais novo).
 */
export async function inscreverAvisosComAppFechado(servidor: string, token: string): Promise<ResultadoInscricao> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || typeof PushManager === 'undefined') return 'sem-suporte';
  if (permissaoNotificacao() !== 'granted') return 'sem-permissao';
  try {
    const base = servidor.replace(/\/$/, '');
    const r = await fetch(`${base}/push/chave.json`);
    if (!r.ok) return 'sem-servidor';
    const { publicKey } = (await r.json()) as { publicKey: string };
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveBytes(publicKey) as BufferSource }));
    const s = await fetch(`${base}/api/crads/push/inscrever`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: token }, body: JSON.stringify(sub.toJSON()) });
    return s.ok ? 'ok' : 'sem-servidor';
  } catch {
    return 'sem-servidor';
  }
}

export type ResultadoTeste = 'agendado' | 'sem-suporte' | 'sem-permissao' | 'sem-internet' | 'sem-inscricao' | 'carteiro';

/**
 * Aviso de teste: refaz a inscrição deste aparelho e pede ao servidor um aviso
 * daqui a `atraso` segundos, para a pessoa apagar a tela e conferir o som.
 */
export async function testarAvisoComAppFechado(servidor: string, token: string, atraso = 15): Promise<ResultadoTeste> {
  const inscricao = await inscreverAvisosComAppFechado(servidor, token);
  if (inscricao === 'sem-suporte' || inscricao === 'sem-permissao') return inscricao;
  if (inscricao === 'sem-servidor') return 'sem-internet';
  try {
    const reg = await navigator.serviceWorker.ready;
    const endpoint = (await reg.pushManager.getSubscription())?.endpoint ?? '';
    const r = await fetch(`${servidor.replace(/\/$/, '')}/api/crads/push/testar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: token },
      body: JSON.stringify({ endpoint, atraso }),
    });
    if (!r.ok) return 'sem-internet';
    const d = (await r.json()) as { ok: boolean; motivo?: string; desteAparelho?: boolean };
    if (d.ok) return d.desteAparelho ? 'agendado' : 'sem-inscricao';
    return d.motivo === 'carteiro' ? 'carteiro' : 'sem-inscricao';
  } catch {
    return 'sem-internet';
  }
}

/** Ao sair da conta: este aparelho deixa de receber os avisos dela. */
export async function sairDosAvisos(servidor: string, token: string) {
  try {
    if (!('serviceWorker' in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    await fetch(`${servidor.replace(/\/$/, '')}/api/crads/push/sair`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: token }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => null);
    await sub.unsubscribe();
  } catch {
    /* sem problema: o servidor apaga inscrições mortas sozinho */
  }
}
