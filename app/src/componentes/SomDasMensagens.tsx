/**
 * Toque e vibração nas mensagens da tela que respondem a uma ação da pessoa:
 * "salvou", "aprovado", "não foi possível…". Fica de olho na tela; quando
 * aparece (ou muda) uma mensagem logo depois de um toque ou tecla, toca:
 * - mensagem de sucesso (.mensagem): toque de boa notícia;
 * - erro ou alerta (.erro, .mensagem.alerta, role="alert"): toque de atenção.
 * Mensagens que já estão na tela ao abrir (dicas, avisos fixos) não tocam.
 */
import { useEffect } from 'react';
import { msDesdeUltimoToque, tocarSom, type TipoAviso } from '../plataforma/notificar';

const SELETOR = '.erro, .mensagem, [role="alert"]';
/** só toca se a mensagem aparecer até 5 s depois de um toque ou tecla */
const JANELA_MS = 5000;

export function tipoDaMensagem(el: Element): TipoAviso {
  return el.matches('.erro, .mensagem.alerta, [role="alert"]') && !el.matches('.mensagem:not(.alerta)') ? 'atencao' : 'bom';
}

export function SomDasMensagens() {
  useEffect(() => {
    let ultimaAcao = 0;
    const marcar = () => {
      ultimaAcao = Date.now();
    };
    document.addEventListener('pointerdown', marcar, true);
    document.addEventListener('keydown', marcar, true);
    const obs = new MutationObserver((mudancas) => {
      if (Date.now() - ultimaAcao > JANELA_MS) return;
      let achou: Element | null = null;
      for (const m of mudancas) {
        const alvos: Node[] = m.type === 'characterData' ? [m.target] : [m.target, ...Array.from(m.addedNodes)];
        for (const n of alvos) {
          const el = n instanceof Element ? n : n.parentElement;
          if (!el) continue;
          const msg = el.matches(SELETOR) ? el : (el.closest(SELETOR) ?? el.querySelector?.(SELETOR));
          if (msg && (msg.textContent ?? '').trim()) {
            achou = msg;
            if (tipoDaMensagem(msg) === 'atencao') break;
          }
        }
      }
      // o mesmo aviso não toca duas vezes (ex.: a notificação já tocou)
      if (achou && msDesdeUltimoToque() > 800) tocarSom(tipoDaMensagem(achou));
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      obs.disconnect();
      document.removeEventListener('pointerdown', marcar, true);
      document.removeEventListener('keydown', marcar, true);
    };
  }, []);
  return null;
}
