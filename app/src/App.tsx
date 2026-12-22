import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Catalogo } from './modulos/catalogo/Catalogo';
import { EspeciePublica } from './modulos/catalogo/EspeciePublica';
import { RastreioLote } from './modulos/catalogo/Rastreio';
import { useApp } from './contexto';
import { Avisos } from './telas/Avisos';
import { Configuracoes } from './telas/Configuracoes';
import { Guarda } from './componentes/Guarda';
import { ProtecaoDeErro } from './componentes/ProtecaoDeErro';
import { Notificacoes } from './componentes/Notificacoes';
import { EmblemaDoApp } from './componentes/EmblemaDoApp';
import { Entrar } from './telas/Entrar';
import { EscolherViveiro, useViveirosDoUsuario } from './telas/EscolherViveiro';
import { Inicio } from './telas/Inicio';
import { Instalar } from './telas/Instalar';
import { Viveiros } from './telas/Viveiros';
import { FichaEspecie } from './modulos/especies/FichaEspecie';
import { ImportarEspecies } from './modulos/especies/ImportarEspecies';
import { ListaEspecies } from './modulos/especies/ListaEspecies';
import { TelaIdentificar } from './modulos/assistente/TelaIdentificar';
import { DetalheMatriz } from './modulos/matrizes/DetalheMatriz';
import { LerQr } from './modulos/matrizes/LerQr';
import { ListaMatrizes } from './modulos/matrizes/ListaMatrizes';
import { NovaMatriz } from './modulos/matrizes/NovaMatriz';
import { FichaColeta } from './modulos/coleta/FichaColeta';
import { DetalheLote } from './modulos/coleta/DetalheLote';
import { InicioColeta } from './modulos/coleta/InicioColeta';
import { NovaColeta } from './modulos/coleta/NovaColeta';
import { RotaColeta } from './modulos/coleta/RotaColeta';
import { DetalheLoteMudas } from './modulos/viveiro/DetalheLoteMudas';
import { InicioViveiro } from './modulos/viveiro/InicioViveiro';
import { Inventario } from './modulos/viveiro/Inventario';
import { NovaSemeadura } from './modulos/viveiro/NovaSemeadura';
import { DetalhePedido } from './modulos/doacao/DetalhePedido';
import { InicioDoacao } from './modulos/doacao/InicioDoacao';
import { NovoPedido } from './modulos/doacao/NovoPedido';
import { Retirada } from './modulos/doacao/Retirada';
import { DetalhePlantio } from './modulos/posplantio/DetalhePlantio';
import { InicioPosPlantio } from './modulos/posplantio/InicioPosPlantio';
import { NovoAcompanhamento } from './modulos/posplantio/NovoAcompanhamento';
import { RegistrarPlantio } from './modulos/posplantio/RegistrarPlantio';
import { PainelRelatorios } from './modulos/relatorios/Painel';
import { RastreioInterno } from './modulos/relatorios/RastreioInterno';
import { RelatorioPedidos } from './modulos/relatorios/RelatorioPedidos';
import { RelatorioEstoque } from './modulos/relatorios/RelatorioEstoque';
import { Transferencias } from './modulos/transferencias/Transferencias';
import { NovaTransferencia } from './modulos/transferencias/NovaTransferencia';
import { Comparar } from './modulos/transferencias/Comparar';
import { DetalheTransferencia } from './modulos/transferencias/DetalheTransferencia';
import { Transparencia } from './modulos/relatorios/Transparencia';
import { ImportarMunicipios } from './modulos/municipios/ImportarMunicipios';
import { CriarConta } from './modulos/equipe/CriarConta';
import { Equipe } from './modulos/equipe/Equipe';
import { Permissoes } from './modulos/equipe/Permissoes';
import { EstoqueInicial } from './modulos/viveiro/EstoqueInicial';
import { Lixeira } from './modulos/lixeira/Lixeira';
import { RelatorioServico } from './modulos/coleta/RelatorioServico';
import { ListaAjuda, VideoAjuda } from './modulos/ajuda/Ajuda';
import { Manuais } from './modulos/manuais/Manuais';
import { Almoxarifado } from './modulos/almoxarifado/Almoxarifado';
import { NovoItem } from './modulos/almoxarifado/NovoItem';
import { DetalheItem } from './modulos/almoxarifado/DetalheItem';
import { NovoPedidoAlmox } from './modulos/almoxarifado/NovoPedidoAlmox';
import { DetalhePedidoAlmox } from './modulos/almoxarifado/DetalhePedidoAlmox';
import { PorLista } from './modulos/almoxarifado/PorLista';
import { DetalheCompra, NovaCompra } from './modulos/almoxarifado/Compras';
import { PessoasAlmox } from './modulos/almoxarifado/PessoasAlmox';
import { ConfigIA } from './modulos/almoxarifado/ConfigIA';
import { RelatoriosAlmox } from './modulos/almoxarifado/RelatoriosAlmox';
import { SaidaPelaFoto } from './modulos/almoxarifado/SaidaPelaFoto';
import { DetalheBem, Patrimonio } from './modulos/almoxarifado/Patrimonio';
import { ListaOficial, NovoBem } from './modulos/almoxarifado/NovoBem';
import { BensDaPessoa, DetalheEmprestimo, Emprestar } from './modulos/almoxarifado/Emprestimos';
import { AvisarProblema, DetalheOcorrencia, PendenciasBens } from './modulos/almoxarifado/Ocorrencias';
import { SomDasMensagens } from './componentes/SomDasMensagens';

function Rotas() {
  const { sessao, carregando, viveiroId, escolherViveiro } = useApp();
  const viveiros = useViveirosDoUsuario();

  // Com um viveiro só, escolhe sozinho.
  useEffect(() => {
    if (sessao && !viveiroId && viveiros?.length === 1) void escolherViveiro(viveiros[0].id);
  }, [sessao, viveiroId, viveiros, escolherViveiro]);

  if (carregando) return <div className="carregando">Abrindo…</div>;
  // Catálogo e rastreio são públicos: abrem sem login. Transparência só com login.
  const publicas = (
    <>
      <Route path="/catalogo" element={<Catalogo />} />
      <Route path="/catalogo/:id" element={<EspeciePublica />} />
      <Route path="/rastreio/:codigo" element={<RastreioLote />} />
      <Route path="/instalar" element={<Instalar />} />
      <Route path="/ajuda" element={<ListaAjuda />} />
      <Route path="/ajuda/:numero" element={<VideoAjuda />} />
    </>
  );
  if (!sessao) {
    return (
      <>
        <SomDasMensagens />
        <Routes>
          {publicas}
          <Route path="/criar-conta" element={<CriarConta />} />
          <Route path="*" element={<Entrar />} />
        </Routes>
      </>
    );
  }
  const precisaEscolher = !viveiroId && (viveiros?.length ?? 0) > 1;

  return (
    <>
    <Notificacoes />
    <SomDasMensagens />
    <EmblemaDoApp />
    <Guarda>
    <Routes>
      {publicas}
      <Route path="/transparencia" element={<Transparencia />} />
      <Route path="/" element={precisaEscolher ? <Navigate to="/viveiro-atual" replace /> : <Inicio />} />
      <Route path="/viveiro-atual" element={<EscolherViveiro />} />
      <Route path="/viveiros" element={<Viveiros />} />
      <Route path="/especies" element={<ListaEspecies />} />
      <Route path="/identificar" element={<TelaIdentificar />} />
      <Route path="/matrizes" element={<ListaMatrizes />} />
      <Route path="/matrizes/nova" element={<NovaMatriz />} />
      <Route path="/matrizes/:id" element={<DetalheMatriz />} />
      <Route path="/ler-qr" element={<LerQr />} />
      <Route path="/coleta" element={<InicioColeta />} />
      <Route path="/coleta/nova" element={<NovaColeta />} />
      <Route path="/coleta/relatorio" element={<RelatorioServico />} />
      <Route path="/coleta/rota" element={<RotaColeta />} />
      <Route path="/coleta/lotes/:id" element={<DetalheLote />} />
      <Route path="/coleta/:id" element={<FichaColeta />} />
      <Route path="/viveiro" element={<InicioViveiro />} />
      <Route path="/manuais" element={<Manuais />} />
      <Route path="/viveiro/semeadura" element={<NovaSemeadura />} />
      <Route path="/viveiro/lotes/:id" element={<DetalheLoteMudas />} />
      <Route path="/viveiro/estoque-inicial" element={<EstoqueInicial />} />
      <Route path="/viveiro/inventario" element={<Inventario />} />
      <Route path="/doacao" element={<InicioDoacao />} />
      <Route path="/doacao/novo" element={<NovoPedido />} />
      <Route path="/doacao/:id" element={<DetalhePedido />} />
      <Route path="/doacao/:id/retirada" element={<Retirada />} />
      <Route path="/pos-plantio" element={<InicioPosPlantio />} />
      <Route path="/pos-plantio/novo/:doacaoId" element={<RegistrarPlantio />} />
      <Route path="/pos-plantio/:id" element={<DetalhePlantio />} />
      <Route path="/pos-plantio/:id/acompanhamento" element={<NovoAcompanhamento />} />
      <Route path="/municipios" element={<ImportarMunicipios />} />
      <Route path="/equipe" element={<Equipe />} />
      <Route path="/permissoes" element={<Permissoes />} />
      <Route path="/almoxarifado" element={<Almoxarifado />} />
      <Route path="/almoxarifado/novo" element={<NovoItem />} />
      <Route path="/almoxarifado/itens/:id" element={<DetalheItem />} />
      <Route path="/almoxarifado/pedir" element={<NovoPedidoAlmox />} />
      <Route path="/almoxarifado/pedidos/:id" element={<DetalhePedidoAlmox />} />
      <Route path="/almoxarifado/compras/nova" element={<NovaCompra />} />
      <Route path="/almoxarifado/compras/:id" element={<DetalheCompra />} />
      <Route path="/almoxarifado/lista" element={<PorLista />} />
      <Route path="/almoxarifado/pessoas" element={<PessoasAlmox />} />
      <Route path="/almoxarifado/ia" element={<ConfigIA />} />
      <Route path="/almoxarifado/relatorios" element={<RelatoriosAlmox />} />
      <Route path="/almoxarifado/saida-foto" element={<SaidaPelaFoto />} />
      <Route path="/almoxarifado/patrimonio" element={<Patrimonio />} />
      <Route path="/almoxarifado/bens/novo" element={<NovoBem />} />
      <Route path="/almoxarifado/bens/lista" element={<ListaOficial />} />
      <Route path="/almoxarifado/bens/:id" element={<DetalheBem />} />
      <Route path="/almoxarifado/emprestar" element={<Emprestar />} />
      <Route path="/almoxarifado/emprestimos/:id" element={<DetalheEmprestimo />} />
      <Route path="/almoxarifado/problema" element={<AvisarProblema />} />
      <Route path="/almoxarifado/ocorrencias/:id" element={<DetalheOcorrencia />} />
      <Route path="/almoxarifado/pendencias" element={<PendenciasBens />} />
      <Route path="/almoxarifado/comigo" element={<BensDaPessoa />} />
      <Route path="/almoxarifado/historico/:id" element={<BensDaPessoa />} />
      <Route path="/lixeira" element={<Lixeira />} />
      <Route path="/relatorios" element={<PainelRelatorios />} />
      <Route path="/relatorios/rastreio" element={<RastreioInterno />} />
      <Route path="/relatorios/pedidos" element={<RelatorioPedidos />} />
      <Route path="/relatorios/estoque" element={<RelatorioEstoque />} />
      <Route path="/transferencias" element={<Transferencias />} />
      <Route path="/transferencias/nova" element={<NovaTransferencia />} />
      <Route path="/transferencias/comparar" element={<Comparar />} />
      <Route path="/transferencias/:id" element={<DetalheTransferencia />} />
      <Route path="/especies/importar" element={<ImportarEspecies />} />
      <Route path="/especies/:id" element={<FichaEspecie />} />
      <Route path="/avisos" element={<Avisos />} />
      <Route path="/configuracoes" element={<Configuracoes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Guarda>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ProtecaoDeErro>
        <Rotas />
      </ProtecaoDeErro>
    </BrowserRouter>
  );
}
