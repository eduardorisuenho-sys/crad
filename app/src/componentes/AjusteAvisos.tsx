/** Ajuste dos avisos: som ligado/desligado e permissão de notificação do aparelho. */
import { useEffect, useState } from 'react';
import { useApp } from '../contexto';
import { inscreverAvisosComAppFechado, ligarSom, ligarVibrar, podeVibrar, vibrarLigado, pedirPermissaoNotificacao, permissaoNotificacao, somLigado, testarAvisoComAppFechado, tocarSom, type ResultadoInscricao, type ResultadoTeste } from '../plataforma/notificar';
import { Icone } from './Icone';

const TEXTO_TESTE: Record<ResultadoTeste, string> = {
  agendado: 'Pronto. Apague a tela agora: em 15 segundos o aviso de teste chega com som.',
  'sem-suporte': 'Este navegador não recebe avisos com o app fechado. No iPhone, instale o app na tela inicial (Compartilhar → Adicionar à Tela de Início).',
  'sem-permissao': 'As notificações não estão permitidas neste aparelho.',
  'sem-internet': 'Sem internet agora. Tente de novo com sinal.',
  'sem-inscricao': 'Este aparelho não ficou inscrito para receber avisos. Feche o app, abra de novo com internet e tente outra vez.',
  carteiro: 'O servidor não conseguiu enviar o aviso: o carteiro de avisos está parado. Avise o administrador para rodar a atualização do servidor.',
};

export function AjusteAvisos() {
  const [som, setSom] = useState(somLigado());
  const [vibrar, setVibrar] = useState(vibrarLigado());
  const { sessao } = useApp();
  const [permissao, setPermissao] = useState(permissaoNotificacao());
  const [fechado, setFechado] = useState<ResultadoInscricao | null>(null);
  const [teste, setTeste] = useState<ResultadoTeste | 'enviando' | null>(null);

  // Já permitido: confere (e refaz, se preciso) a inscrição para avisos com o app fechado.
  useEffect(() => {
    if (permissao === 'granted' && sessao) void inscreverAvisosComAppFechado(sessao.servidor, sessao.token).then(setFechado);
  }, [permissao, sessao]);

  async function permitir() {
    const p = await pedirPermissaoNotificacao();
    setPermissao(p);
    if (p === 'granted' && sessao) setFechado(await inscreverAvisosComAppFechado(sessao.servidor, sessao.token));
  }
  return (
    <section className="cartao" data-testid="ajuste-avisos">
      <h2>Avisos com som</h2>
      <p className="dica">
        O app avisa com som e vibração quando chega um pedido de mudas, uma aprovação, uma recusa, uma retirada combinada, a entrega das mudas, um prazo vencido, um
        plantio registrado, um lote pronto, mudas ou sementes de outro viveiro ou um pedido de acesso. As mensagens da tela (salvou, erro) também tocam. Boa notícia
        tem um toque agudo; o que pede atenção tem dois toques graves e vibra mais. Com as notificações permitidas, o aviso chega <b>mesmo com o app fechado</b>,
        com o som de notificação do celular.
      </p>
      <label className="linha-check">
        <input
          type="checkbox"
          checked={som}
          onChange={(e) => {
            ligarSom(e.target.checked);
            setSom(e.target.checked);
            if (e.target.checked) tocarSom();
          }}
        />{' '}
        Tocar som nos avisos
      </label>
      <label className="linha-check">
        <input
          type="checkbox"
          checked={vibrar}
          onChange={(e) => {
            ligarVibrar(e.target.checked);
            setVibrar(e.target.checked);
            if (e.target.checked) tocarSom();
          }}
        />{' '}
        Vibrar nos avisos
      </label>
      {!podeVibrar() && <p className="dica">Este aparelho não deixa o app vibrar (no iPhone, a Apple não permite). Fica só o som.</p>}
      <div className="acoes">
        <button className="botao-secundario" onClick={() => tocarSom('bom')}>
          Ouvir: boa notícia
        </button>
        <button className="botao-secundario" onClick={() => tocarSom('atencao')}>
          Ouvir: atenção
        </button>
      </div>
      {permissao === 'granted' && (
        <p className="dica" data-testid="avisos-fechado">
          <Icone nome="certo" tamanho={18} /> Notificações do aparelho ligadas
          {fechado === 'ok' ? ': os avisos chegam mesmo com o app fechado.' : '.'}
        </p>
      )}
      {permissao === 'granted' && sessao && (
        <button
          className="botao-secundario"
          data-testid="testar-aviso"
          disabled={teste === 'enviando'}
          onClick={async () => {
            setTeste('enviando');
            setTeste(await testarAvisoComAppFechado(sessao.servidor, sessao.token));
          }}
        >
          <Icone nome="aviso" /> {teste === 'enviando' ? 'Pedindo o aviso…' : 'Testar o aviso com a tela apagada'}
        </button>
      )}
      {teste && teste !== 'enviando' && (
        <p className={teste === 'agendado' ? 'mensagem' : 'mensagem alerta'} data-testid="resultado-teste" role="status">
          {TEXTO_TESTE[teste]}
        </p>
      )}
      {permissao === 'granted' && fechado === 'sem-suporte' && (
        <p className="dica">Este navegador não recebe avisos com o app fechado. No iPhone, instale o app na tela inicial (Compartilhar → Adicionar à Tela de Início).</p>
      )}
      {permissao === 'granted' && fechado === 'sem-servidor' && (
        <p className="dica">Não deu para ligar os avisos com o app fechado agora (sem internet). O app tenta de novo ao abrir.</p>
      )}
      {permissao === 'denied' && <p className="dica">As notificações estão bloqueadas. Libere nas configurações do navegador, em “Notificações”.</p>}
      {permissao === 'default' && (
        <button className="botao-principal" onClick={() => void permitir()}>
          Permitir notificações no aparelho
        </button>
      )}
    </section>
  );
}
