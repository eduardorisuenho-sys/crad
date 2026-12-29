# CRADS — Centro de Recuperação de Áreas Degradadas

Aplicativo de gestão pública de mudas nativas da Secretaria de Meio Ambiente e
Recursos Hídricos do Tocantins. Ele acompanha cada muda desde a árvore matriz
até o plantio:

**matriz `MT-0123` → lote de sementes `LS-2026-045` → lote de mudas `LM-2026-045-A` → doação `DO-2026-310`**

O app funciona **sem internet** em campo e roda no navegador do celular
(Android e iPhone) e do computador. A hospedagem é gratuita.

- [Plano de arquitetura](docs/01-arquitetura.md)
- [Modelo de dados](docs/02-modelo-de-dados.md)

## Situação

| Etapa | Situação |
|---|---|
| 1. Base de dados e sincronização offline | **pronta** |
| 2. Módulo 1, Matrizes, com o assistente de identificação | **pronta** |
| 3. Módulo 2, Coleta e lotes de sementes | **pronta** |
| 4. Módulo 3, Viveiro | **pronta** |
| 5. Módulo 4, Catálogo público | **pronta** |
| 6. Módulo 5, Doação de mudas (com Plantando Água) | **pronta** |
| 7. Módulo 6, Pós-plantio | **pronta** |
| 8. Módulo 7, Relatórios e transparência | **pronta** |

Nomes no menu principal: **Árvores** (as matrizes), **Sementes** (coleta e
lotes de sementes), **Viveiro**, **Catálogo**, **Mudas** (pedidos, entrega e
Plantando Água), **Pós-plantio**, **Relatórios**, **Identificar**,
**Espécies**, **Viveiros** (cadastro dos viveiros). O app não fala em
“doação”: as mudas ficam **prontas para ir ao campo**. Nas telas, as
matrizes aparecem como **árvores** (o código continua MT).

**E-mail para quem pediu, depois da retirada das mudas:** quando a retirada
chega ao servidor, sai um e-mail para quem pediu (pelo **geprh2023@gmail.com**):

- o texto da SEMARH ("Prezado(a) Senhor(a), Informamos que a retirada das
  mudas foi concluída com êxito…"), os detalhes do pedido (código, data,
  viveiro, local, quem recebeu, mudas entregues) e como mandar as fotos do
  plantio pelo app (Pós-plantio);
- o **termo de entrega em PDF anexado** (o servidor espera o termo chegar do
  aparelho; se não chegar em 6 horas, manda sem ele);
- a **assinatura de quem registrou a retirada** (Ajustes → Minha assinatura
  dos e-mails: nome, cargo, setor e endereço, site), com a logomarca da
  instituição ao lado;
- para quem: a conta de quem pediu pelo app, ou o **e-mail anotado no
  balcão** (campo **obrigatório** no pedido, guardado com o CPF e o telefone,
  que só o gestor vê). Quem pede pelo app vê na tela o e-mail da própria conta.
  Pedidos antigos sem e-mail ficam registrados como "sem envio";
- **Plantando Água não recebe** (não precisa comprovar o plantio);
- fila no servidor: tenta de novo se o Gmail falhar, nunca manda duas vezes,
  não manda retirada com mais de 15 dias, e cada envio fica na auditoria. O
  e-mail não leva CPF, CNPJ nem telefone.

- **Na ficha do pedido retirado** (equipe do viveiro, com internet), o
  quadro **“E-mail para quem pediu”** mostra se o e-mail saiu (para quem e
  quando) ou o motivo: ainda na fila, sem e-mail de quem pediu, Plantando
  Água, retirada de antes da atualização do servidor, falha do Gmail. O
  botão **“Enviar o e-mail agora”** manda na hora (não espera o termo e vale
  para retirada antiga); sem e-mail, dá para escrever o e-mail ali (fica com
  o CPF e o telefone, que só o gestor vê). Quem não é gestor vê o e-mail pela
  metade.
- Retirada completada ou refeita (o registro já existia) também entra na fila.

Ligar o Gmail (uma vez, pelo administrador; a senha fica só no servidor):

1. Na conta geprh2023@gmail.com, ative a **Verificação em duas etapas** e
   crie uma **Senha de app** (nome "CRAD").
2. No painel do servidor (`https://<servidor>/_/`) → **Settings → Mail
   settings**: remetente `CRAD · SEMARH` / `geprh2023@gmail.com`; marque
   **Use SMTP mail server**; servidor `smtp.gmail.com`, porta `587`, usuário
   `geprh2023@gmail.com`, senha = a senha de app. Salve.
3. No app, Ajustes → Minha assinatura e telefone → **Enviar e-mail de teste
   para mim**.

**Logomarca da instituição** que usa o app (Ajustes → Logomarca da
instituição, só o administrador): escolha a imagem (PNG ou JPG) e ela vai
sozinha, em todos os aparelhos e sem internet, para:

- o **cabeçalho de todos os documentos em PDF**, no canto direito (o símbolo
  do CRAD fica no esquerdo): solicitação de mudas, termo de entrega, fichas
  das espécies e catálogo, relatório de serviço do coletor, relatório do
  plantio e relatório de indicadores;
- o **cabeçalho do termo de compromisso** que quem pede mudas lê e aceita;
- o **rodapé de todas as telas**, inclusive a entrada e o catálogo sem login.

Dá para baixar a imagem de volta e tirar a logomarca. As plaquetas dos lotes
(etiquetas pequenas com QR) ficam sem ela, por falta de espaço.

Mudas que já estavam no viveiro (estoque inicial), em Viveiro → **Registrar
mudas**:

- Três formas, todas sem internet:
  - **uma espécie por vez**: espécie → quantidade → foto das mudas
    (opcional) → canteiro opcional;
  - **várias de uma vez**: lista de espécies com a quantidade ao lado;
  - **planilha** (.xlsx ou .csv), com as colunas Espécie (nome popular ou
    científico), Quantidade, **Pronta em**, Canteiro e Observação. Em
    “Pronta em”, vazio = as mudas já estão prontas; ou o dia (dd/mm/aaaa)
    ou “3 meses”. Há um botão para
    baixar o modelo, e a prévia mostra as linhas com problema antes de gravar.
- Cada espécie vira um lote **LM-AAAA-I-NNN** (I de inicial), com plaqueta e
  QR. O código definitivo vem do servidor na sincronização.
- Entram **prontas para ir ao campo** (catálogo, pedidos, reservas e retirada). Como são as mais antigas, saem primeiro nas
  reservas.
- **Mudas que ainda não estão prontas** (“Ainda não”, em uma espécie por
  vez e em várias de uma vez; na planilha, a coluna “Pronta em”): quem registra diz quando ficam prontas (daqui a 1, 2, 3 ou 6
  meses, ou um dia escolhido). Até lá o lote fica no viveiro, **fora da
  catálogo**, e o app mostra “Pronta para ir ao campo em dd/mm/aaaa”. No dia, o
  servidor coloca o lote **sozinho** como pronto para ir ao campo (confere todo
  dia de madrugada), com registro no histórico do lote e na auditoria.
- **Toda muda pronta aparece sozinha no catálogo**, de qualquer espécie
  (inclusive as importadas da lista oficial). Não precisa publicar nem
  liberar a espécie.
- **Catálogo vazio explica o porquê** para qualquer pessoa: quantos lotes o
  servidor tem em formação, com as mudas todas reservadas, sem a quantidade
  de mudas (a entrada não chegou ao servidor), esgotados ou de espécie
  apagada (só contagens, sem dados pessoais) e de qual servidor o app leu.
- **Cadastro recusado pelo servidor** não conta no saldo do celular: o lote
  aparece no Viveiro com "recusado pelo servidor: veja Avisos" e o motivo
  fica em Avisos, na barra do alto. No pedido de
  mudas, "De qual viveiro?" sem opções diz que nenhum viveiro tem mudas
  prontas agora.
- **Por que minha muda não aparece?** Quem é da equipe e abre o catálogo vê
  a lista dos lotes deste aparelho que não estão no catálogo, cada um com o
  motivo e o que fazer: em formação (marcar como pronta), todas reservadas,
  ainda não enviado (abrir com internet) ou **servidor
  desatualizado** (rodar a atualização do servidor). Tocar no lote abre a
  ficha dele.
- **Nada é inventado**: o rastreio público diz que a origem das sementes não
  foi registrada. Essas mudas não entram na taxa de germinação, e os
  relatórios mostram o total separado.
- Quem pode, por padrão: gestor e viveirista (linha própria na tabela de
  permissões).

Sementes sem matriz cadastrada:

- **Botão verde "Coleta"** (em Registrar coleta): para colheita sem matriz
  cadastrada e também para **sementes guardadas antes do app**. Pede só a
  espécie e a quantidade; **não pede localização nem matriz**. A data pode
  ser antiga ("Quando foi colhido?") e a observação guarda de onde vieram.
  A coleta vira um lote de sementes sozinha, como as outras, e não conta
  como matriz na diversidade.

Reserva e catálogo:

- Ao **aprovar** o pedido, o servidor reserva as mudas na hora (dos lotes mais
  antigos primeiro). As reservadas **saem do catálogo** no mesmo instante e
  ficam guardadas para quem pediu; o catálogo mostra só as mudas livres.
- Pedido só enviado (em análise) ainda não reserva nada.
- As reservadas **voltam ao catálogo** quando: o pedido é **cancelado** (na
  hora) ou, na retirada, sobra o que não foi levado.
- **Cancelar pedido**: quem pediu, ou quem aprova pedidos no viveiro, cancela
  o pedido **em análise ou já aprovado**, escolhendo o motivo ("Vou pedir em
  outro viveiro", "Não preciso mais das mudas" ou outro, escrito). O motivo
  aparece na ficha; quem e quando ficam na auditoria. Pedido já retirado
  ou recusado **não pode mais ser cancelado** (o servidor recusa), para
  ninguém escapar da comprovação do plantio.
- **Pedir em outro viveiro** (quem pede pelo app, com mais de um viveiro): o
  viveiro antigo sai da lista e a pessoa **escolhe as mudas de novo, entre as
  disponíveis no viveiro novo** (a seleção antiga não vem). O resto vem
  preenchido com o antigo (APP, local, área, nome, instituição, número e logo
  do ofício). CPF e telefone se digitam de novo (só o gestor os lê). Ao
  **enviar** o novo, o antigo é cancelado ("Pedido refeito em outro viveiro:
  …") e as mudas reservadas para ele voltam ao catálogo. Se a pessoa desistir
  no meio, o pedido antigo continua valendo.
- No relatório **Estoque e disponibilidade**: "No catálogo (livres para
  pedir)", "Reservadas (pedidos aprovados)" com quantos pedidos aguardam a
  retirada, e "Prontas para ir ao campo" = no catálogo + reservadas.

Doação: combinar a retirada e baixa no estoque:

- Depois da aprovação, o pedido mostra **Combinar a retirada**:
  - quem entrega as mudas (viveirista ou gestor) toca em **Ver telefone de
    quem pediu** (com internet), liga ou chama no WhatsApp e marca o **dia
    combinado** com uma observação. Cada vez que alguém vê o telefone, isso
    fica registrado na auditoria (LGPD);
  - quem pediu vê o dia combinado, o telefone e o endereço do viveiro
    (cadastre em Viveiros → tocar no viveiro).
- Na retirada, quem entrega toca em **As mudas saíram (dar baixa)**, confere
  as quantidades, colhe a assinatura e toca em **Confirmar: as mudas saíram
  do viveiro**. Cada muda entregue **sai do estoque do lote** (baixa), a
  reserva é consumida e o catálogo é atualizado.
  - Retirada com **0 mudas** não é aceita; nunca sai mais que o aprovado.
  - Item aprovado que ficou **sem reserva no aparelho** não trava: as mudas
    saem dos lotes prontos da espécie (os mais antigos primeiro).
  - A baixa e o "retirado" vêm antes do PDF: se o termo não puder ser gerado
    na hora, a retirada vale e o termo sai depois na ficha do pedido.
  - Pedido que ficou "retirado" sem nenhuma muda baixada mostra **Completar a
    retirada (dar baixa)**; a coluna "Entregues" conta o que de fato saiu do
    estoque.
  - **Lote zerado some do Viveiro e do Inventário**; continua no histórico,
    no rastreio e nos relatórios.

Relatório do plantio (PDF):

- Na ficha do plantio, **Baixar relatório do plantio (PDF)** gera o
  "Relatório simplificado de execução" pedido no termo de compromisso:
  dados do pedido e do plantio (local, coordenadas, área, programa), mudas
  entregues, plantadas e vivas por espécie, sobrevivência, todos os
  acompanhamentos e **as fotos com data e ponto do GPS** (a foto tirada longe
  do local aparece com "Conferir"). No fim, o e-mail para onde enviar,
  tirado do termo aceito. Sem CPF nem telefone.

Termo de compromisso e declaração:

- Pedido registrado (no app ou no balcão): aviso em destaque para **enviar
  o ofício de solicitação de mudas ao Secretário** pelo e-mail
  protocolo@semarh.to.gov.br: o app já prepara o ofício em PDF. O
  aviso fica na ficha enquanto o pedido aguarda análise; o gestor autoriza
  ou não pelo app.
- No fim do pedido de mudas, quem pede vê o **Termo de compromisso e
  declaração**: pode tocar em **Ler o termo** ou só marcar **Li e aceito**.
  Sem aceitar, o botão **Enviar pedido** fica desligado (no balcão, a equipe
  lê para a pessoa e marca).
- O texto vem **preenchido com o pedido**: nome, espécies e quantidades,
  coordenadas do plantio (ou "não informadas"), área e data.
- O pedido guarda **a data do aceite e o texto aceito**; ele aparece na ficha
  do pedido e nas páginas finais do PDF da solicitação. O servidor recusa
  pedido feito pelo app sem o termo aceito.
- O **administrador** muda o texto em **Ajustes → Termo de compromisso dos
  pedidos** (com **Voltar ao texto original**). Os marcadores [NOME],
  [ESPÉCIES E QUANTITATIVO], [COORDENADAS UTM/DECIMAIS], [ÁREA TOTAL] e
  [DATA] são preenchidos sozinhos. Vale para os próximos pedidos.

Imprimir (PDF gerado no próprio aparelho):

- **Catálogo com fotos**: no catálogo, **Imprimir o catálogo com fotos**
  gera as fichas das espécies da lista (respeita a busca e o viveiro
  escolhido), duas por folha A4: foto, nomes populares, nome científico,
  família, mudas prontas, como reconhecer, época de flores e frutos, onde
  tem mudas e referência. Só entra o que está cadastrado na espécie.
- **Fichas das espécies do pedido**: no pedido (ex.: 20 espécies),
  **Fichas das espécies com fotos (PDF)**, com as quantidades pedidas,
  aprovadas e entregues de cada uma. Sem internet, sai a ficha guardada; sem
  ficha guardada, saem só os nomes.
- **Etiquetas com QR para as mudas**: na ficha do lote de mudas, **Imprimir
  etiquetas (PDF)**: 24 etiquetas por folha A4 para recortar e fixar nas
  mudas, com nome popular, nome científico, código do lote, viveiro e data
  da semeadura. O QR abre a origem do lote (rastreio público) em qualquer
  celular, e o leitor de QR do app abre a ficha do lote.
- Solicitação de mudas e termo de doação, como antes.

Avisos com som:

- O app toca um som, vibra e mostra um aviso quando chega:
  - para quem aprova: **pedido de mudas novo**;
  - para quem pediu: **pedido aprovado**, recusado ou **retirada combinada**;
  - para quem entrega: **pedido aprovado** (combinar a retirada);
  - para quem cuida da equipe: **pedido de acesso**.
- Aparece **um aviso por vez** (o mais novo), para não cobrir a tela; os
  outros ficam em **Ver mais avisos**, e **Fechar todos** limpa a lista.
- Tocar no aviso abre a tela certa. Em Ajustes → Avisos com som: ligar ou
  desligar o som e **permitir notificações no aparelho**.
- **Com o app fechado** o aviso também chega (Web Push), com o som de
  notificação do próprio celular. Basta tocar em "Permitir notificações no
  aparelho" (Ajustes → Avisos com som). No iPhone, só com o app instalado na
  tela inicial (iOS 16.4 ou mais novo).
  - No servidor, o "carteiro" (`servidor/push/push.mjs`, serviço
    `crads-push`) entrega os avisos; o PocketBase decide quem recebe o quê,
    com a mesma regra dos avisos com o app aberto. O instalador configura
    tudo (Node.js, chaves e serviço).

Excluir o que foi preenchido errado:

- Nas fichas de matriz, lote de sementes e lote de mudas: **Excluir
  (preenchido errado)**, para o administrador e para quem fez o cadastro.
  Vai para a lixeira. Não exclui se houver algo ativo ligado (ex.: lote com
  mudas já entregues numa doação) e diz o motivo.

Identificar com ajuda do Google Lens (com internet):

- Na matriz ainda sem espécie certa, o bloco **Ajuda para identificar**:
  1. **Pesquisar no Google Lens**. No celular, a foto vai pelo "Compartilhar"
     (escolha Google Lens ou Pesquisar com o Google). No computador, a foto é
     baixada e o Lens abre noutra aba.
  2. **Escolher a espécie sugerida**: a pessoa escolhe a espécie na lista do
     app. Ela fica como **provável**, com a marca "com ajuda do Google Lens",
     até o gestor confirmar.
- Em Identificar também dá para tirar uma foto e mandar ao Lens.
- O Lens só sugere: nada é gravado sem a pessoa escolher, e só espécies que
  já existem no cadastro podem ser escolhidas.

Relatório de serviço do coletor (Relatórios → Relatório de serviço do coletor; o coletor, que não vê Relatórios, abre pelo link "Relatório do meu serviço (PDF)" no fim da tela Sementes):

- Comprova o trabalho de campo num período (este mês, mês passado, este ano
  ou outras datas):
  - dias de campo;
  - matrizes cadastradas com fotos, espécie, data, certeza e local;
  - coletas (data, matriz, espécie, quantidade);
  - registros de flor e fruto.
- Gera um PDF com espaço para a assinatura do coletor e do gestor.
- Funciona sem internet com o que está no aparelho. Com internet, as fotos
  tiradas em outro aparelho são baixadas do servidor.
- O gestor escolhe de qual coletor quer o relatório.

Corrigir cadastros e lixeira (administrador, bloco **Lixeira** na tela inicial):
- **Apagar de vez** leva junto os detalhes: o pedido leva os itens, as
  reservas, as baixas e as **retiradas**; o lote leva as movimentações, os
  eventos, as linhas de **inventário** e as reservas já usadas. Só uma
  **reserva ativa** (pedido aprovado ainda não retirado) segura o lote.
- Marcando vários, o app apaga na ordem certa: pedidos e plantios primeiro,
  depois lotes, coletas e matrizes, e por fim espécies e pessoas.
- Quando algo ainda segura o cadastro, a mensagem diz **qual** é (ex.: "1 em
  lote de mudas: LM-2026-I-007").

- **Excluir cadastros** preenchidos errado (matriz, coleta, lote, doação,
  plantio, espécie, pessoa, viveiro), **um por um ou vários de uma vez**
  (marque as caixas ou "Selecionar todos"). Funciona sem internet. O cadastro
  vai para a **lixeira** e some de todos os aparelhos. O que tem algo ativo
  ligado fica, e o app diz o motivo.
- Na lixeira (com internet), o administrador pode, também em vários de uma
  vez:
  - **restaurar**;
  - **apagar de vez**. Leva junto os detalhes (fotos, flor e fruto, itens,
    movimentos). Não apaga se ainda houver algo ativo ligado, como uma coleta
    de uma matriz; o app diz o que é. Fica só a anotação de quem apagou e
    quando. Para pessoas, os dados pessoais saem também do histórico (LGPD).
    Os aparelhos também tiram o que foi apagado de vez, mesmo os que estavam
    sem internet.
- Em Equipe, o administrador pode **apagar a conta** de alguém. O que a
  pessoa já registrou continua. O nome e o e-mail do pedido de acesso dela
  são apagados, inclusive do histórico.

Contas, equipe e permissões:

- **Criar conta pelo celular** (botão "Criar conta" na entrada):
  - quem vai **pedir mudas** entra na hora;
  - quem vai **coletar sementes** ou **trabalhar no viveiro** escolhe o
    viveiro e fica aguardando o gestor. Enquanto isso, a tela inicial mostra
    o pedido em análise. Até ser aprovada, a conta não vê dados de ninguém.
  - Freio contra robôs: no máximo 10 contas por hora por endereço de
    internet.
- **Telas protegidas**: quem digita o endereço de uma tela que não é do seu
  perfil vê "Sem acesso", e os botões das tarefas sem permissão não aparecem.
  O servidor também recusa a gravação.
- **Equipe** (gestor, precisa de internet):
  - aprovar ou recusar pedidos de acesso, com motivo;
  - cadastrar uma pessoa com senha inicial, viveiro e perfil;
  - tirar o acesso de alguém.

  Só um gestor dá o perfil de gestor, e ninguém tira o próprio acesso.
- **Permissões** (Equipe → O que cada perfil pode fazer): uma tabela com o que cada perfil
  pode fazer (administrador, grupo gestor, viveirista, coletor, solicitante).
  - Só o administrador (gestor geral) muda a tabela.
  - Algumas caixas são fixas: CPF e telefone (LGPD) continuam só com o
    gestor, e o solicitante não recebe funções internas do viveiro.
  - A tabela vale também no servidor, não só nos botões do app.
  - No celular, escolhe-se um perfil por vez; no computador aparece a tabela
    inteira.
  - Sem mudanças na tabela, valem as regras originais. Um teste garante isso.

O que o Módulo 7 entrega:

- **Painel do gestor** (menu Relatórios), calculado no aparelho com os dados
  já sincronizados, funciona sem internet:
  - filtros: período (este ano, ano passado, tudo), viveiro (todos somados ou
    um por um) e o recorte **Só Plantando Água**;
  - números: matrizes (ativas, espécies), coletas (kg), sementes em
    estoque, mudas prontas e germinação, mudas entregues e pedidos em análise,
    pedidos do Plantando Água, mudas plantadas e sobrevivência;
  - barras de mudas por fase e tabela por viveiro.
  - **resumo rápido** no fim, em frases (matrizes, viveiro, pedidos,
    entregas, plantio).
- **Estoque e disponibilidade** (Relatórios → Estoque e disponibilidade),
  sem internet:
  - **a base de cálculo é sempre o aprovado, não o pedido.** Por espécie:
    lotes, mudas no viveiro, prontas, **aprovadas a retirar** (já reservadas
    e fora do catálogo), **pronto − aprovado** (em vermelho, "faltam N",
    quando o aprovado passa do que está pronto, por exemplo se mudas
    morreram depois da aprovação), no catálogo, em formação (e quantas
    ficam prontas em 90 dias) e o próximo lote a ficar pronto. Pedidos
    ainda em análise não entram na conta;
  - por viveiro, os próximos lotes a ficar prontos (data marcada ou
    prevista pelo tempo da espécie) e a lista de lotes;
  - filtros: espécie (nome popular ou científico) e viveiro;
  - gráficos: mudas no viveiro por espécie (no catálogo + aprovadas + em
    formação) e prontas no viveiro × aprovadas a retirar;
  - **PDF profissional** (paisagem, com as duas logomarcas, caixas de
    números, gráficos, tabelas e o resumo) e planilha (por espécie, por
    viveiro, lotes e próximos a ficar prontos);
  - **resumo atual** no fim: quanto há, quanto está no catálogo, a
    comparação "Aprovado × viveiro" (quanto do que está pronto já foi
    aprovado), onde falta e o que fica pronto logo.
- **Pedidos de mudas:** as contas também são pelo aprovado. "% entregue" é
  entregue ÷ aprovado; gráficos de mês e de espécie mostram aprovadas ×
  entregues; as tabelas por espécie, município e quem pediu têm a coluna
  Aprovadas.
- **Análise do pedido (gestor):** para cada espécie aparece o que há no
  viveiro (prontas, já aprovadas para outros pedidos e livres) e, enquanto
  digita, quantas ficam livres depois de aprovar.
- O PDF dos pedidos também ficou no mesmo padrão, com gráficos (por mês,
  situação, espécies, municípios e finalidade).
- **Pedidos de mudas em detalhe** (Relatórios → Pedidos de mudas em
  detalhe), sem internet e sem CPF, telefone nem e-mail:
  - filtros: período (este ano, ano passado, últimos 12 meses, tudo ou
    datas escolhidas), busca por nome, instituição ou código, viveiro,
    situação, espécie, município, finalidade, onde pediu (app ou balcão) e
    Só Plantando Água;
  - números: pedidos, solicitantes, mudas pedidas, aprovadas e entregues (%
    do pedido), espécies, municípios, plantio comprovado e área;
  - gráficos: mudas pedidas e entregues por mês, situação dos pedidos,
    espécies mais entregues e mais pedidas, municípios, finalidades,
    viveiros e o plantio dos pedidos retirados;
  - tabelas: cada pedido (quem pediu, instituição, município, espécies,
    pedidas, aprovadas, entregues, situação, data da retirada, plantio e %
    de mudas vivas), por espécie, por quem pediu e por município;
  - planilha (uma aba por tabela e uma linha por espécie de cada pedido) e
    PDF, com os filtros escolhidos;
  - **resumo rápido** no fim: quantos pedidos e mudas, % atendido, espécie
    e município com mais mudas, mês com mais pedidos, quem mais recebeu, o
    que falta fazer (análise e retirada) e o plantio comprovado.
- **Baixar arquivos**, feitos no próprio aparelho e sem CPF nem telefone:
  - PDF de prestação de contas com a logo;
  - planilha Excel com as abas Indicadores, Matrizes, Coletas, Lotes de mudas
    e Doações;
  - CSV (indicadores e doações, com `;`, abre no Excel em português);
  - mapa KML com matrizes, coletas e plantios, em cores separadas. Abre no
    Google Earth e no QGIS.
- **Rastrear um código** (uso interno): de qualquer código (MT, LS, LM ou
  DO), mostra a cadeia inteira. Para trás vai até as matrizes; para frente,
  até as doações e os plantios. A doação só traz os lotes de onde saíram as
  suas mudas.
- **Transparência** (`/transparencia`, **só para quem entrou no app**; sem
  login não há link e o servidor não entrega os dados). Mostra:
  - mudas doadas e plantadas, sobrevivência e Plantando Água;
  - doações por ano e espécies mais doadas;
  - mapa dos plantios com o ponto arredondado (cerca de 1 km), sem nomes nem
    documentos.

  Uma cópia fica guardada para abrir sem internet.

O que o Módulo 6 entrega (tudo funciona sem internet):

- **Registro do plantio** de cada doação retirada, feito pelo solicitante ou
  pela equipe:
  - mudas plantadas por espécie; **plantar mais do que recebeu é bloqueado**;
  - ponto do GPS no local, município, data e pelo menos uma foto;
  - **cada foto guarda o GPS do momento**.
- **Acompanhamentos:** o solicitante informa quantas mudas estão vivas, com
  fotos. **Vivas não podem passar das plantadas.**
- **Vistoria (opcional)** da equipe, no mesmo formato. No mesmo dia, a
  vistoria vale mais que o relato.
- **Taxa de sobrevivência** (vivas ÷ plantadas), no total e por espécie, pelo
  acompanhamento mais recente.
- **Conferência das fotos:** foto sem GPS, ou tirada mais longe do local que
  o parâmetro `distancia_max_foto_plantio_m` (padrão: 500 m), fica marcada
  "conferir".
- **Lista do pós-plantio:** doações retiradas, com quem ainda não registrou o
  plantio e a sobrevivência de cada plantio.

O que o Módulo 5 entrega:

- **Pedido de mudas**, uma coisa por tela, inclusive sem internet:
  - **mudas só para Área de Preservação Permanente (APP)**: os CRADs são
    instrumento da Gerência de Revitalização de Bacias Hidrográficas. O
    pedido começa com a tela “Mudas para beira de rio e nascente” (com um
    desenho e o botão “Vou plantar em APP”). A finalidade é só de APP — margem de rio ou
    córrego, nascente ou olho d'água, lago ou represa, vereda (pode marcar
    mais de uma) — e o termo de compromisso traz a declaração de plantio em
    APP (Lei nº 12.651/2012). O app confia na declaração (não há conferência
    por mapa). O aviso também aparece no catálogo, na página de baixar o
    app e no e-mail depois da retirada;
  - **todos os campos são obrigatórios**: finalidade, município, endereço,
    área (hectares), nome completo, instituição (ou “particular”), CPF ou
    CNPJ (conferido pelos dígitos) e telefone com DDD. Falta algo, a tela
    diz o quê, sem perder o que já foi escrito. O ponto do GPS segue
    opcional, porque muita gente pede de casa;
  - o solicitante pede pelo app, a partir do catálogo; a equipe registra o
    pedido do balcão;
  - o pedido traz espécies e quantidades, finalidade, município, local (com
    ponto do GPS), área e dados do solicitante. **Não precisa de ofício**;
  - **sem limite de mudas por espécie, mas nunca mais do que o estoque:** a
    tela bloqueia o que passa do disponível, e o servidor recusa o pedido
    que chegar acima do estoque (por exemplo, feito sem internet com o
    estoque antigo). Na análise, só se reserva o que existe;
  - **plantio comprovado antes de pedir de novo:** quem já retirou mudas só
    faz um pedido novo depois de registrar o plantio **com fotos** em
    Pós-plantio. A tela diz quais pedidos faltam e leva direto ao registro.
    No balcão, a equipe é avisada pelo CPF/CNPJ (o aparelho não vê o
    documento de ninguém: quem compara é o servidor). Quem decide é o
    servidor, que também recusa o pedido feito sem internet. **Doações do
    Plantando Água não precisam comprovar**;
  - CPF, CNPJ e telefone ficam na tabela que só o gestor lê. A exceção é o
    telefone, que quem entrega as mudas vê depois da aprovação para combinar a
    retirada (fica registrado na auditoria).
- **Ofício de solicitação de mudas em PDF**, gerado no aparelho (também sem
  internet), no padrão de ofício (A4, tudo em preto). O botão **Baixar o ofício
  em PDF** aparece logo depois de enviar e fica na ficha do pedido ("Ofício de
  solicitação (PDF)"). O app preenche tudo com o pedido:
  - **cabeçalho**: a **logo da instituição**, que quem pede coloca no fim do
    pedido (tirar foto ou anexar; opcional). Sem logo, sai o **nome da
    instituição** (ou da pessoa, se pediu como particular). Quem pede pelo app
    reaproveita a última logo no próximo pedido;
  - **Ofício nº**: o número digitado no pedido (opcional); sem ele, fica o
    espaço "________ /ano" para escrever à mão;
  - **município e data** do pedido, por extenso;
  - **destinatário**: o secretário da SEMARH, que o administrador edita em
    **Ajustes → Secretário da SEMARH (ofício)** ("Ilmo. Senhor"/"Senhor
    Secretário" ou "Ilma. Senhora"/"Senhora Secretária", pelo cargo escrito);
  - **texto**: quem pede, o viveiro, o total de mudas por extenso, a APP e o
    local; a tabela das espécies (com o nome científico) e o **Total**; a
    declaração de APP (Lei nº 12.651/2012) e o compromisso de comprovar o
    plantio com fotos;
  - **assinatura** com o nome de quem pede e a instituição;
  - **rodapé** com quem pede, o município e o código do pedido. CPF, telefone
    e e-mail não entram (LGPD: o ofício passa por muitas mãos).
  - Nas páginas seguintes vai o termo de compromisso aceito no app.
- **Análise** (aprovar tudo, em parte ou recusar com motivo):
  - **precisa de internet**: o servidor reserva as mudas dos **lotes prontos
    mais antigos primeiro**, numa transação, e duas pessoas nunca reservam a
    mesma muda;
  - **quem aprova é configurável** pelo parâmetro `perfis_aprovadores` (padrão: gestor);
  - a retirada **não tem prazo**: as mudas ficam reservadas até a entrega ou o cancelamento.
- **Retirada no viveiro**, que funciona sem internet:
  - confere as quantidades (pode levar menos que o aprovado, nunca mais) e
    registra quem recebeu (documento só para o gestor);
  - **assinatura com o dedo na tela** e **termo de doação em PDF** com a assinatura;
  - baixa o estoque pelos lotes reservados (rastreio até a matriz), e a sobra
    da reserva volta ao catálogo.
- **Pedidos vencidos pela regra antiga** voltam sozinhos quando o servidor liga
  (`reativarPedidosVencidos`): aprovados, com as mudas reservadas de novo, se
  ainda há mudas; para a análise, se não há ou se a pessoa já fez outro pedido.
- **Plantando Água:**
  - um botão na doação, no registro e na análise, que marca e desmarca
    deixando **histórico de quem e quando**;
  - depois da retirada, desmarcar pede motivo;
  - a doação segue o fluxo normal e conta **uma vez só** nos totais gerais,
    porque o programa é um recorte;
  - há filtro "Plantando Água" na lista de pedidos, e o programa já vem cadastrado.
- **Proteções no servidor:**
  - nenhum aparelho aprova pedido, cria reserva ou muda quantidade aprovada
    pela sincronização;
  - o solicitante só envia ou cancela o próprio pedido;
  - pedido retirado ou recusado não é cancelado.

O que o Módulo 4 entrega:

- **Catálogo público, sem login** (`/catalogo`, com link na tela de entrada):
  - espécies com **mudas prontas** e a quantidade **já sem as reservas** de pedidos aprovados;
  - total e quantidade por viveiro, foto, busca por nome e filtro por viveiro.
- **Ficha pública da espécie:**
  - fotos por parte da planta, nomes populares e como reconhecer;
  - meses de flor e fruto e referência do Lorenzi;
  - onde tem mudas.
- **Rastreio do lote**, na ficha ou pelo código `LM-…`:
  - de quantas matrizes vieram as sementes e em quais municípios;
  - lote de sementes e datas;
  - **nunca** a coordenada da árvore, o proprietário, o coletor ou o código da matriz.
- **Regras de publicação:** toda espécie com muda pronta e disponível
  aparece; não precisa marcar nada.
- **Botão Voltar** no catálogo de quem não fez login (aberto direto pelo
  endereço, volta para a tela de entrada).
- **Sem internet:** o catálogo, as fichas já vistas e as fotos ficam guardados
  no aparelho e abrem com o aviso "mostrando o catálogo de [data]".
- **Fotos da espécie:** o gestor envia na ficha, comprimidas no aparelho, por
  parte (muda, árvore, folha, casca, flor, fruto, semente).

O que o Módulo 3 entrega (tudo funciona sem internet):

- **Semeadura** a partir de um lote de sementes com saldo:
  - número de sementes e/ou peso; sem contagem, o app estima pelo peso;
  - recipiente (tubete, saquinho, sementeira ou outros) e canteiro;
  - cria o lote de mudas `LM-AAAA-NNN-A` e baixa as sementes do lote de origem.
- **Contagem de germinação** acumulada:
  - a **taxa real** é plântulas ÷ sementes semeadas;
  - só a diferença para a contagem anterior entra no estoque;
  - contagem menor que a anterior é recusada (para mudas mortas, use "Perda").
- **Perdas**, com causa. **Perda maior que o saldo é bloqueada.**
- **Sem fases intermediárias**: o lote está **em formação** ou **pronto para
  doação**. O botão "Marcar como pronta" libera as mudas para doação.
- **Fotos das mudas** em cada lote. A mais recente aparece no catálogo
  (quando a espécie não tem foto própria, e sempre na ficha).
- **Medição** (altura média), no histórico do lote.
- **Inventário:** contagem por lote; as diferenças viram ajustes no estoque.
- **Lista do viveiro**: prontas para doação ou em formação, com saldo e mudas prontas por espécie.
- **Semeadas, esperando germinar**: o lote recém-semeado (ainda sem muda contada) aparece no Viveiro, com a data da semeadura, o número de sementes e o recipiente; filtro próprio.
- **Rastreio:** o lote de mudas leva ao lote de sementes, que leva às matrizes.
- **Transferência entre viveiros** (sementes e mudas), em **Sementes → Transferir para outro viveiro** e **Viveiro → Transferir para outro viveiro**. Só a transferência do material, **sem pedido**:
  - a tela de transferências mostra **só o que sai daqui** (Enviar daqui) e o histórico. O que os outros viveiros têm fica em **Comparar viveiros**, com o **telefone/WhatsApp** do viveiro (cadastro em Viveiros) **e de cada pessoa da equipe** que pôs o telefone de trabalho em **Ajustes → Minha assinatura e telefone** (só a equipe vê; não vai no e-mail);
  - em Comparar viveiros, o quadro **Banco de sementes de cada viveiro** diz em palavras quantas coletas e lotes o viveiro tem, quantos lotes têm sementes, quantos acabaram (semeados, descartados ou transferidos), quantas coletas não viraram lote porque a árvore está sem espécie e o que foi registrado **sem viveiro** (não aparece em viveiro nenhum);
  - se um viveiro tem coletas que **não viraram lote** porque a árvore está sem espécie, a tela Sementes avisa ("2 coletas ainda não viraram lote: a árvore está sem espécie"); na tela Sementes, essas coletas aparecem com o selo "sem espécie: ainda não virou lote". Quando alguém diz a espécie em Árvores, o lote nasce sozinho;
  - quantidades grandes aparecem em kg (100.000 g aparece "100 kg");
  - **Enviar daqui** lista os lotes do viveiro (também dá pela ficha do lote, em "Enviar para outro viveiro"). **Um passo só:** sai do lote e já nasce um **lote novo** no outro viveiro, ligado ao de origem (validade, germinação e rastreio até as árvores seguem junto). O outro viveiro não aceita nem confirma: recebe só o aviso;
  - **cada lote vai na medida em que foi cadastrado**: frutos em unidades ou litros (mesmo antes de pesar), sementes em kg, g ou unidades. O lote novo fica na mesma medida. Não sai mais do que o lote tem; nas mudas, as reservadas para pedidos ficam;
  - lote sem quantidade registrada aparece "falta pesar ou contar", com o botão **Pesar primeiro**;
  - **Comparar viveiros**: tabela espécie × viveiro (sementes, lotes a pesar, mudas disponíveis) e onde a espécie não está; PDF e planilha;
  - precisa de internet (mexe nos dois viveiros); tudo na auditoria.

O que o Módulo 2 entrega (tudo funciona sem internet):

- **Registrar coleta**, uma coisa por tela:
  - a matriz vem pela plaqueta (QR), pela busca ou pela lista ordenada por distância do GPS;
  - quantidade em kg, g, litros ou frutos (aceita vírgula: "2,5");
  - frutos ou sementes, foto opcional e GPS da coleta.
  - **a matriz recebe coleta assim que é cadastrada** (não precisa de
    aprovação); só não recebe se estiver morta, inativa ou excluída.
- **Rota de coleta:** mapa **híbrido** (imagem de satélite com nomes de
  cidades e estradas), com as matrizes cadastradas, quem teve **fruto
  maduro** nos últimos 45 dias, a posição do coletor e a distância até cada
  matriz.
  - o botão **Satélite** liga e desliga o fundo;
  - **toque numa matriz** (na lista ou no mapa): o mapa mostra só ela e você,
    com a **linha do ponto onde você está até a árvore**, a distância em
    linha reta e a direção (ex.: "78 m em linha reta, para o nordeste").
    Funciona sem internet. O botão **Caminho pelas estradas (Google Maps)**
    abre o trajeto no Google Maps do celular (precisa de internet). O voltar
    do celular ou "Ver todas as matrizes" volta para a lista;
  - as imagens vêm do serviço gratuito da Esri (World Imagery). O híbrido do
    próprio Google não é usado: exige chave paga da Google Maps Platform
    (com cartão de crédito), e baixar as imagens do Google direto viola os
    termos de uso;
  - as imagens já vistas ficam guardadas no aparelho (até 3000 imagens, por
    180 dias) e aparecem no campo sem internet. Sem sinal e sem imagem
    guardada, o mapa mostra só os pontos e as distâncias.
- **Lote de sementes automático** (sem formar, sem aprovação):
  - cada coleta vira um lote sozinha quando chega ao servidor, com código
    `LS-AAAA-NNN` e **etiqueta com QR**. A ligação coleta → lote → matriz
    mantém a **rastreabilidade** até a árvore;
  - coleta de **sementes** pesadas (g ou kg): o peso já entra no saldo;
  - coleta de **frutos**: a ficha do lote mostra "Pesar as sementes limpas"
    (peso e, se quiser, número de sementes); o lote já pode ser semeado antes;
  - coleta de matriz ainda sem espécie: o lote nasce quando a matriz for
    identificada; coletas antigas sem lote ganham o lote quando o servidor liga.
- **Ficha do lote** (abre tocando na coleta em "Últimas coletas", pela
  leitura do QR da etiqueta ou pelo rastreio; não há mais lista de lotes
  nem tela de armazenamento):
  - saldo, que é sempre a soma das movimentações;
  - teste de germinação (%), descarte e ajuste;
  - **saída maior que o saldo é bloqueada**;
  - aviso de validade;
  - **matrizes de origem**, o rastreio do lote até as árvores.

O que o Módulo 1 entrega (tudo funciona sem internet):

- **Espécies:**
  - lista com busca tolerante (sem acento, variação regional, erro de digitação);
  - ficha editável pelo gestor;
  - **vários nomes populares para o mesmo nome científico**, já na
    **Nova espécie** (um de cada vez ou separados por vírgula; nomes
    repetidos não entram de novo);
  - marcação **"revisar"** com o motivo.
- **Importação de espécies** pela tela do gestor, sempre com prévia antes de gravar:
  - **Baixar a lista oficial pelo servidor**: o servidor baixa a lista da
    Flora e Funga do Brasil (JBRJ) só com as espécies do Tocantins (nome
    científico, família e nomes populares) ao ser instalado ou atualizado e
    uma vez por mês (`servidor/deploy/flora.py`). Nada é digitado à mão;
  - da planilha de controle atual (aba "Espécies") ou do modelo completo `dados/modelo-especies.xlsx`;
  - do pacote de dados abertos da **Flora e Funga do Brasil**, filtrado por UF e forma de vida.
- **Assistente de identificação:**
  - uma pergunta por tela, com figuras;
  - "não sei" não pesa, e um engano é tolerado;
  - filtro por bioma e época (flor/fruto no mês);
  - comparação lado a lado;
  - grau de certeza (certo, provável, a identificar).
- **Cadastro de matriz:**
  - GPS com a precisão em metros;
  - espécie pelo assistente ou pelo nome;
  - **alerta de matriz da mesma espécie a menos de 100 m**;
  - fotos comprimidas no aparelho, com as obrigatórias definidas por parâmetro;
  - dados da árvore (altura, DAP/CAP, estado, local);
  - proprietário, com o telefone visível só para o gestor;
  - plaqueta com QR code para imprimir.
- **Ficha da matriz:**
  - fotos, mesmo sem internet;
  - registro de fenologia a cada visita;
  - **validação do gestor**: confirma a espécie e aprova ou reprova. Só aprova com espécie "certa" e GPS válido.
- **Lista de matrizes:**
  - fila "para validar";
  - **metas por espécie** (ex.: 12);
  - leitura da plaqueta pelo QR (câmera, foto do QR ou digitando o código).

O que a etapa 1 entrega:

- **Esquema único** (`dominio/src/esquema.ts`): define todas as tabelas do
  modelo aprovado. O servidor e o aparelho são gerados a partir dele.
- **Banco no aparelho** (IndexedDB): cada alteração entra numa **fila** e
  espera o sinal. Ao fechar o app ou desligar o celular, nada se perde.
- **Sincronização** com:
  - reenvio seguro, que não duplica registros;
  - fusão campo a campo quando duas pessoas mexem no mesmo cadastro;
  - tela de **Avisos** para os conflitos.
- **Códigos do lote sem internet**: cada aparelho reserva uma faixa de códigos
  com o botão “Preparar para ir a campo”. Se a faixa acabar, o código fica
  provisório e o servidor troca pelo definitivo, avisando o usuário.
- **Número vermelho de pendências** no canto do botão de cada módulo, na
  tela inicial (funciona sem internet). Conta só o que a pessoa pode
  resolver com as permissões que tem:
  - **Mudas**: pedido para analisar; aprovado aguardando a retirada
    (para quem entrega e para quem vai buscar); retirado sem as mudas terem
    saído do estoque.
  - **Pós-plantio**: mudas retiradas sem o plantio registrado (quem pediu);
    plantio sem vistoria técnica (equipe).
  - **Árvores** (matrizes): sem espécie ou com a espécie ainda não confirmada.
  - **Sementes**: lote sem o peso das sementes limpas (as sementes não têm vencimento).
  - **Viveiro**: lote com mudas atrasado (passou da data prevista sem ficar
    pronto); inventário aberto.
  - **Espécies**: marcadas para revisar (ex.: nome vindo da Wikipédia).
  - **Equipe**: pedidos de acesso esperando aprovação.
  - **Ajustes**: avisos da sincronização (algo que o servidor recusou).
  Para quem cuida de mais de um viveiro, conta só o viveiro escolhido, como
  as listas. Na lista de pedidos, cada pedido que espera a pessoa vem
  marcado com **Precisa de você**. Zerou, o número some.
  **Depois de vista, a pendência sai do número**: ao abrir o item (o pedido,
  a matriz, o lote, a espécie, a vistoria, a lista de pedidos de acesso, os
  avisos), ele deixa de contar. Se o motivo mudar (ex.: o pedido aprovado
  agora espera a retirada), volta a contar como novo. O "visto" fica
  guardado no aparelho, para cada pessoa. A marca "Precisa de você" na
  lista continua até a ação ser feita.
  Segue o padrão dos "badges" (Material Design): até "99+", vermelho de erro
  com borda branca, aparece com uma animação curta (sem animação para quem
  pediu menos movimento no celular). O leitor de tela ouve o número no nome
  do botão ("Mudas, 3 pendências"). O total vai também para o
  título da aba, "(3) CRAD", e para o ícone do app instalado (Badging API:
  iPhone/iPad com notificações permitidas, Windows e macOS; no Android o
  sistema mostra a bolinha quando chega notificação).
  O vermelho é exceção às cores da logo, pedida para chamar atenção.
- **Manual de utilização** em `docs/tutorial`: série de 12 vídeos curtos
  (criar conta, tela inicial, matriz, coleta, lote de sementes, cadastro de
  mudas, cuidar das mudas, pedir, aprovar, entregar, pós-plantio, gestão) e o
  manual em PDF (`manual-crad.pdf`), gerados das telas reais do app, com
  roteiros e scripts para refazer quando o app mudar.
- **Vários celulares e computadores ao mesmo tempo**: cada aparelho tem a
  sua fila e a sua faixa de códigos. O servidor grava cada envio numa
  transação, e a aprovação de pedidos é feita uma de cada vez, então nunca
  reserva mais mudas do que existem. Edições de campos diferentes do mesmo
  cadastro, feitas em aparelhos diferentes, se juntam. Se duas pessoas
  mudam o mesmo campo, vale o servidor e o conflito fica registrado. O teste
  `servidor/test/concorrencia.test.ts` simula 10 aparelhos enviando juntos,
  dois gestores aprovando ao mesmo tempo pedidos que disputam as mesmas
  mudas, e duas pessoas editando a mesma matriz.
- **Toda foto tem data**: a data em que foi tirada aparece por cima de cada
  foto (matrizes, coleta, lotes, espécies, plantio e catálogo) e no PDF das
  fichas. Nas fotos antigas, sem essa data, vale a data do cadastro.
- **Nova espécie**: só o nome popular é obrigatório. Sem nome científico ou
  família, o app procura na Wikipédia em português (com os dados do
  Wikidata ligados à página) assim que tiver internet, preenche só o que
  estiver vazio e marca a espécie “para revisar”. Se não achar, deixa um
  aviso e tenta de novo no dia seguinte. O grupo “Referência” não aparece
  no cadastro de espécie nova.
- **Procurar o nome científico pelo nome popular** (Nova espécie, e em
  espécie sem nome científico ou para revisar), com internet:
  - procura em três fontes abertas ao mesmo tempo: a **lista oficial Flora e
    Funga do Brasil do Tocantins** (o servidor baixa do JBRJ ao instalar e
    todo mês; só árvores, arbustos e palmeiras), o **GBIF** (nomes populares
    de várias listas) e a **Wikipédia**;
  - aceita **erro de digitação e outras grafias** (t/d, b/p, o/u, s/z, “r”
    que some ou aparece…): “bortao” acha “bordão-de-velho”;
  - mostra as opções com nome científico, família, onde achou, se **ocorre
    no Tocantins** (essas vêm primeiro) e os outros nomes populares; a
    pessoa toca em **É esta** e o app preenche e guarda os outros nomes;
  - quando há várias espécies com o mesmo nome (ex.: “sete-cascas”), avisa;
  - ao escrever o nome de uma espécie nova, mostra as espécies do app com
    nome igual ou parecido (“Já existe no app?”), para não cadastrar duas
    vezes;
  - a busca automática (quando se salva só o nome popular) usa as mesmas
    fontes: com uma resposta clara, preenche e marca para conferir; com
    várias, marca para a pessoa escolher.
- **Botão Editar** em toda matriz, coleta, lote de sementes e lote de mudas (espécie, data da semeadura, sementes semeadas, recipiente, canteiro, observação e fotos das mudas: inserir e apagar, a apagada vai para a lixeira; quantidade e fase seguem pelos registros, para ficar no histórico). A coleta tem
  ficha própria. Só os campos alterados são enviados e tudo fica na
  auditoria.
- **Catálogo**: quando um lote pronto não aparece, o diagnóstico mostra o
  motivo (inclusive “o servidor não tem este lote” ou “no servidor está em
  outra espécie”) e oferece **Reenviar ao servidor**.
- **Perfis por viveiro** (coletor, viveirista, gestor, solicitante). Cada
  pessoa só recebe os dados do seu viveiro.
- **LGPD**: CPF, documento e telefone ficam numa tabela que só o gestor lê.
  Se outra pessoa cadastrou o dado, ele é apagado do aparelho dela depois de
  enviado.
- **Auditoria**: toda criação e alteração fica registrada com usuário,
  aparelho, data no aparelho e data no servidor. Isso vale também para o
  que for feito pelo painel do PocketBase, que não deixa apagar de verdade.
- **App instalável (PWA)** com:
  - **abertura em tela cheia** com a logomarca animada (gota, semente, broto, folhas), ao abrir o app e ao atualizar a tela inicial; um toque pula. Não aparece com "reduzir movimento" nem para quem chega por QR code ou aviso. A tela que o próprio Android mostra antes do app (ela não pode ser desligada) tem só uma gota: ícones `abertura-*.png` do manifesto;
  - tela inicial com a **logomarca do CRAD** no alto (símbolo em alta resolução e o nome em texto, nítido em qualquer tela) e ícones grandes;
  - login que continua valendo sem internet por 30 dias;
  - **sem campo de endereço do servidor**: o app acha o servidor sozinho
    (o que já funcionou no aparelho, o da publicação e o do piloto, nessa
    ordem) e guarda o que respondeu;
  - escolha do viveiro;
  - cadastro de viveiros;
  - guia de instalação no iPhone.

## Tirar ou anexar fotos

Em todo lugar que pede foto há dois botões: o grande, que **abre a câmera**, e
**"Anexar foto"** (borda tracejada), que abre a **galeria ou os arquivos** do
aparelho. Vale para árvores, coletas, lotes de mudas, mudas que já estavam no
viveiro, fotos das espécies, leitura do QR da plaqueta e identificação por foto.
Nas fotos das espécies, o botão de anexar é o ícone de imagem ao lado de cada
parte.

**Exceção: a comprovação do pós-plantio** continua só com a câmera, porque a
foto precisa ser tirada no local, com o GPS do momento.

## Tons por módulo

Cada módulo tem um tom claro próprio, tirado só das 3 cores da logomarca (nenhuma
cor nova), para reconhecer o módulo pela cor:

| Módulo | Tom |
|---|---|
| Mudas (pedidos) | verde claro |
| Pós-plantio | verde bem claro |
| Catálogo | verde-azulado claro |
| Viveiro (e Transferências, Manual) | azul claro |
| Sementes | azul bem claro |
| Árvores | azul-escuro claro |
| Relatórios, Identificar, Espécies | azul-escuro bem claro |
| Viveiros, Equipe, Lixeira | branco com borda |

A tela inicial continua com os círculos azuis de sempre; o tom aparece dentro
do módulo: o topo da tela e os botões grandes ficam no tom. O
botão principal de cada tela continua verde; tons escuros só no que pede
atenção (número vermelho de pendências, erros, "faltam N"). Os tons ficam em
`app/src/estilo.css` (`.tom-…`) e a regra de qual tela é de qual módulo em
`app/src/componentes/tons.ts`.

## Avisos com som e vibração

- **Dois toques:** boa notícia (salvou, aprovou, chegaram mudas) toca duas
  notas agudas e vibra curto; o que pede atenção (erro, recusado,
  novo pedido para analisar) toca dois toques graves e vibra mais.
- **Avisos que chegam** (com o app aberto ou fechado): novo pedido, aprovado,
  recusado, retirada combinada, **mudas entregues** (pede o plantio com fotos),
  **pedido cancelado**, **plantio registrado**
  (para quem faz vistoria), **lote pronto para ir ao campo**, mudas ou
  sementes de outro viveiro e pedido de acesso.
- **Mensagens da tela** que respondem a uma ação (salvou, não foi possível…)
  também tocam e vibram. As que já estão na tela ao abrir não tocam.
- **Ajustes:** "Tocar som nos avisos" e "Vibrar nos avisos" ligam e desligam
  separados; dá para ouvir os dois toques. No iPhone não há vibração (a Apple
  não deixa app web vibrar): fica só o som.

## Totais no fim das listas

Toda lista com quantidades termina com uma linha de total, que segue o filtro
escolhido:

- **Mudas (pedidos):** quantos pedidos e quantas mudas pedidas.
- **Viveiro:** quantos lotes, quantas mudas e, nos recém-semeados, quantas
  sementes semeadas.
- **Catálogo:** quantas espécies e quantas mudas prontas.
- **Sementes:** quantas coletas e quanto foi coletado, sem misturar medidas
  ("1,5 kg · 3 litros · 40 frutos").
- **Transferências:** o que este viveiro pode enviar e o histórico.
- **Inventário:** mudas no sistema e mudas contadas.
- **Relatórios:** toda tabela termina com a linha **Total**, na tela, no PDF e
  na planilha. Vale para indicadores por viveiro; pedidos por espécie, por
  quem pediu e por município; estoque por viveiro e lotes com mudas; próximos
  lotes a ficar prontos; e comparar viveiros. O total soma todas as linhas,
  mesmo as escondidas em "Mostrar todos". Nas tabelas por espécie, a coluna
  Pedidos do total conta cada pedido uma vez só.
- **Pós-plantio:** pedidos retirados, plantios registrados e mudas plantadas.
- **Árvores, metas e espécies:** quantas árvores e espécies.

## Almoxarifado

Botão **Almoxarifado** na tela inicial (a Ajuda continua como está). Serve para saber **o que tem, o que comprar e o que saiu e para onde**, tudo pelo celular.

**Quem usa:** em *Almoxarifado → Pessoas do almoxarifado*, o administrador vê a lista dos **viveiristas e coletores cadastrados** e liga ou desliga três botões por pessoa (outras pessoas da SEMARH entram pelo e-mail da conta):
- **Pedir material:** vê só o necessário — os itens (para escolher) e os **próprios** pedidos. Não vê Comprar, Saiu, relatórios nem o histórico dos itens.
- **Almoxarife:** cadastra itens, dá entrada, saída, acerto e entrega os pedidos. Também pode pedir.
- **Autorizar pedido:** aprova (inteiro ou em parte) ou recusa os pedidos, como o administrador. Vê o almoxarifado inteiro, mas não mexe no estoque.

O **grupo gestor** vê tudo e não muda nada. O **administrador** vê e muda tudo. O servidor confere cada regra, e toda mudança de acesso fica na auditoria. A tela **Permissões** (grupo *Almoxarifado*) mostra o que cada perfil faz. Quem ganha acesso recebe os itens já cadastrados na sincronização seguinte.

**Cadastrar item pela foto:** a pessoa tira (ou anexa) a foto e a IA começa sozinha. Em poucos segundos aparecem nome, descrição, categoria e unidade (em azul, para conferir); a pessoa põe a **quantidade** e salva. Se a IA não conseguir (sem internet, sem chave, limite do dia, ou demora), aparece "Não deu para identificar agora. Preencha você mesmo." e os campos ficam livres. O botão **Identificar de novo** repete com a mesma foto. O servidor pergunta primeiro a um modelo rápido e, se ele demora, falha ou tem dúvida, pergunta ao mais detalhado (até 45 s no total). A IA nunca apaga o que a pessoa já escreveu. Fica anotado no item se foi "preenchido pela IA" ou "à mão".

**Cadastrar por lista ou planilha:** escreva um item por linha ou anexe uma planilha **Excel (.xlsx) ou CSV** (coluna "Item"; "Quantidade" e "Unidade" opcionais; sem cabeçalho, A = item, B = quantidade, C = unidade). A IA completa nome, descrição, categoria e unidade e dá um termo de busca em inglês; o servidor procura fotos de uso livre na **Wikipédia**, no **Wikimedia Commons** e no **Openverse** (com crédito, marcadas como "ilustrativa"). A **IA olha as fotos** e deixa só as que mostram bem o objeto, como num catálogo (gasta 1 uso da IA por item); a melhor já vem escolhida. Se a IA não puder conferir, as fotos aparecem sem nenhuma escolhida. **Buscar fotos de novo** repete com o nome escrito no campo. Fotos que não abrem somem da lista sozinhas.

**Todo item tem foto:** a tirada/anexada pela pessoa ou a ilustrativa escolhida. Sem foto, o app não salva.

**Tela simples:** três botões (*Cadastrar*, *Entregar*, *Pedir*), o que falta fazer em destaque e as abas. O resto fica em *Mais opções*. Tocar numa saída mostra hora, quem recebeu, quem entregou, pedido e código.

**Pedido ou saída?** São dois caminhos para o mesmo lugar, e nunca se registra os dois:
- **Com pedido:** alguém pede → é autorizado → o almoxarife toca em **Entregue** (já vem escrito quem pediu como quem recebeu). O app tira do estoque sozinho e o item aparece em *Saiu*. A ficha do pedido mostra os três passos. **Quem pede não autoriza** o próprio pedido, nem sendo administrador: outra pessoa autoriza (em *Mais opções → Pessoas*, o administrador escolhe quem).
- **Sem pedido:** o almoxarife usa **Entregar** (que mostra antes os pedidos prontos, para não registrar duas vezes) ou o botão *Saída* na ficha do item. Se ainda não sabe quem recebeu, a remessa fica em *Saiu → Quem recebeu?*, até escrever o nome e tocar em **Entregue** (só completa o que está em branco; fica na auditoria).

**Entregar sem pedido, pela foto:** o almoxarife junta o que vai sair e tira uma foto de tudo. A IA reconhece os itens **já cadastrados** e conta cada um; o app monta a lista (quantidades em azul) e mostra à parte o que está na foto sem cadastro. O almoxarife confere, corrige, põe outros itens se faltar, diz o destino e toca em **Entregar**: só então sai do estoque (uma saída por item, com código, data, hora e quem aprovou). A IA erra ao contar muitos objetos iguais (ex.: 200 tubetes), por isso a conferência é obrigatória. Sem IA ou sem internet, escolhe os itens na lista.

**Estoque sempre bate com o histórico:** a quantidade só muda por **entrada**, **saída** (com destino) ou **acerto** (com motivo). O saldo nunca fica negativo (o servidor recusa, mesmo com dois celulares sem internet). "Desfazer" não apaga: registra um acerto ligado ao lançamento. Editar o item guarda o que era, o que ficou, quem e quando.

**Abas:** *Tem*, *Pedidos* (primeiro os que faltam fazer), *Saiu* (para onde, quem recebeu, quando) e *Comprar*, todas com **Total**. **A lista de compras se enche sozinha:** cada saída entra nela, mesmo sem mínimo definido, e sai quando se dá a entrada (botão **Comprei**). Quanto comprar = o que saiu e não foi reposto, ou o que falta para o mínimo (o maior dos dois). Lançamento desfeito não conta. Avisos com som e vibração: pedido novo (administrador), aprovado (quem pediu e almoxarife), recusado e entregue (quem pediu), cancelado.

**Códigos:** item `AL-0001`, movimentação `MA-2026-0001`, pedido `PA-2026-0001`. Cada registro guarda data, hora e quem fez.

**Relatórios** (*Almoxarifado → Relatórios do almoxarifado*), no padrão do CRAD — filtros, números, gráficos, tabelas com Total, resumo rápido no fim, PDF deitado com as logomarcas e planilha:
estoque atual · lista de compras · saídas (distribuição) · entradas · pedidos (pedido × aprovado × entregue) · consumo por destino. A conta usa o que foi **aprovado e entregue**, nunca o só pedido. Sem CPF nem telefone.

### Ligar a identificação pela foto (Gemini grátis)
1. Entre em **aistudio.google.com** com a conta Google da SEMARH.
2. *Get API key* → *Create API key* e copie a chave.
3. No app (administrador): **Almoxarifado → Identificação pela foto (IA)**, cole a chave e salve.

A chave vai **só para o servidor** (coleção interna `config_servidor`): nunca volta para a tela, não vai para os celulares nem para a sincronização. **Não mande a chave por chat, WhatsApp ou e-mail.** Há um limite de fotos por dia (padrão 200, de 1 a 5000). No plano grátis o Google pode usar as fotos para melhorar os produtos dele: fotografe só o objeto, sem pessoas nem documentos. Se o Google trocar o nome do modelo, o servidor procura outro modelo "flash" sozinho e guarda.

**Próximas etapas (ainda não feitas):** patrimônio (plaqueta), termo de comodato, ocorrências, bloqueio e pendências (etapa 2); levantamento patrimonial, baixa automática na semeadura e manutenção (etapa 3).

## Auditoria técnica (dezembro de 2026)

O que a auditoria mudou no comportamento do app:

- **Estoque nunca negativo com duas pessoas ao mesmo tempo.** O servidor recusa
  uma perda de mudas, um descarte ou um teste de sementes maior que o saldo do
  lote naquele momento (por exemplo, quando outra pessoa já registrou uma saída
  sem internet). A pessoa vê o motivo em Avisos.
- **Sem registros órfãos.** Um evento (perda, contagem, pesagem…) cujo lote de
  origem não está no servidor é recusado, com o motivo em Avisos.
- **Alertas novos no Viveiro:** "germinação baixa" (abaixo de
  `germinacao_minima_pct`, padrão 50%) e "muitas perdas" (acima de
  `perdas_alerta_pct`, padrão 20%), nos dois casos em Ajustes → Parâmetros.
- **Esqueci a senha** (tela de entrar): a pessoa escreve o e-mail e toca em
  "Esqueci a senha". O servidor manda um link (vale 30 minutos) para criar a
  senha nova, pelo mesmo Gmail dos outros e-mails. A resposta é a mesma exista
  ou não a conta, e vai no máximo um e-mail a cada 2 minutos para a mesma
  conta. Sem o e-mail configurado, o app diz para pedir ao gestor.
- **Textos:** os números usam o plural certo ("1 árvore", "3 árvores") em vez
  de "árvore(s)"; o canteiro não repete a palavra ("canteiro canteiro 9").
- **Telas:** nenhuma tela sem saída (a escolha de viveiro tem voltar), botões
  pequenos com área de toque de pelo menos 44 px, e uma tela com erro mostra
  "Esta tela teve um problema" em vez de ficar em branco.
- **Teste automático da auditoria** (`app/e2e/zz-auditoria.spec.ts`): abre
  todas as telas com quatro perfis (administrador, gestora, viveirista,
  solicitante) e falha se aparecer erro de JavaScript, tela em branco, rolagem
  para o lado, botão sem nome, tela sem saída ou link para uma rota que não
  existe. O resultado fica em `app/test-results/auditoria.json`.

## Como o projeto está organizado

```
dominio/    regras de negócio em TypeScript, usadas pelo app e pelo servidor
servidor/   PocketBase: migrações geradas do esquema, rotas de sincronização (pb_hooks)
app/        o aplicativo (React + Vite + PWA)
docs/       arquitetura e modelo de dados
```

## Rodar no seu computador

Você precisa do **Node.js 22** ou mais novo.

```bash
npm install                                # instala tudo
npm run baixar-pocketbase -w servidor      # baixa o PocketBase (um arquivo só)
npm run dev -w servidor                    # sobe o servidor em http://127.0.0.1:8090
```

Na primeira vez, o terminal mostra um link para criar o **superusuário** do
painel (`http://127.0.0.1:8090/_/`). Depois, no painel:

1. Abra **users** e crie o primeiro gestor: e-mail, senha, nome e
   **gestor_geral** marcado.
2. Em outro terminal, rode `npm run dev` (o app abre em http://localhost:5173)
   e entre com esse gestor.
3. Pelo app, cadastre os viveiros em **Viveiros**.
4. Para dar perfil a coletores e viveiristas: crie a pessoa em **users** e um
   registro em **usuario_viveiro** com o `usuario_id`, o `viveiro_id` e o
   `perfil`. Hoje isso se faz pelo painel; a tela de usuários entra numa
   próxima etapa.

### Testes

```bash
npm test             # regras de negócio, sincronização offline e servidor real
npm run test:e2e     # navegador: abre, grava sem internet e envia quando o sinal volta
npm run typecheck
```

Os testes do servidor e o de ponta a ponta sobem um PocketBase temporário
sozinhos. Para isso, é preciso ter rodado `npm run baixar-pocketbase -w
servidor` antes.

## Instalar o servidor com um comando

Em qualquer máquina Ubuntu com as portas 80 e 443 abertas (Azure, Oracle ou
servidor do Estado), troque o endereço e rode:

```bash
curl -fsSL https://raw.githubusercontent.com/eduardorisuenho-sys/crad/HEAD/servidor/deploy/instalar.sh | sudo bash -s -- crads-to.brazilsouth.cloudapp.azure.com
```

No **Azure**, há um atalho que também cria a máquina. Abra o Cloud Shell
(ícone `>_` no alto do portal, modo Bash) e rode:

```bash
curl -fsSL https://raw.githubusercontent.com/eduardorisuenho-sys/crad/HEAD/servidor/deploy/azure-criar.sh | bash -s -- seu@email.com
```

Ele testa as regiões e os tamanhos pequenos liberados para a assinatura, cria
a máquina com endereço fixo, instala o CRADS e mostra a senha do administrador.

O script de instalação baixa o CRADS e o PocketBase e deixa o serviço ligando sozinho, com
HTTPS. No fim, mostra como criar o administrador. Para atualizar, rode o mesmo
comando de novo.

## Hospedar de graça

São duas partes: o **app**, que é um site estático, e o **servidor**, o
PocketBase.

### Servidor: Oracle Cloud “Always Free”

1. Crie uma conta em cloud.oracle.com e uma VM **Ampere (ARM) Always Free**
   com Ubuntu. Ela dá até 4 núcleos, 24 GB de memória e 200 GB de disco.
2. Libere as portas 80 e 443 na *Security List* da rede e no firewall da VM.
3. Aponte um domínio para o IP da VM. Pode ser um subdomínio do órgão (pedir
   à ATI) ou um gratuito (ex.: DuckDNS).
4. Na VM:
   ```bash
   sudo apt install -y unzip nodejs npm git
   sudo git clone <este repositório> /opt/crads && cd /opt/crads/servidor
   sudo npm run baixar-pocketbase
   ```
5. Para o servidor ligar sozinho, use o serviço pronto em
   `servidor/deploy/crads.service`. As instruções estão no começo do arquivo.
   Troque `crads.seudominio.gov.br` pelo seu domínio. O PocketBase pega o
   certificado HTTPS sozinho (Let's Encrypt).
6. Abra `https://seu-dominio/_/` e crie o superusuário. Depois crie o
   primeiro gestor em *users* (marque `gestor_geral`).
7. **Backup:** no painel (`/_/`), vá em *Settings → Backups*, ative o backup
   automático diário e envie para um armazenamento S3 gratuito (Cloudflare R2
   ou Backblaze B2, 10 GB grátis). A Oracle pode recuperar VMs gratuitas
   paradas, então o backup é obrigatório.

### Defesas do servidor

`servidor/test/ataques.test.ts` tenta quebrar o servidor por fora do app e
`app/e2e/zz-ataques.spec.ts` abre todas as telas com endereços que não existem.
O que o servidor garante, mesmo para quem não usa o app:

- A resposta da sincronização nunca mostra um registro a quem não pode lê-lo
  (CPF, telefone, e-mail, pedido de outra pessoa), nem em recusa ou conflito. Quem não
  pode ler um registro só muda o que ele mesmo cadastrou.
- Quantidade negativa, zero ou quebrada de mudas é recusada; a soma do pedido nunca
  passa do que o viveiro tem, mesmo com a espécie repetida ou aumentada depois.
- A mesma retirada feita em dois aparelhos sem internet baixa o estoque uma vez só.
- Pedido enviado não é apagado por quem pediu (só cancelado); pedido apagado pela
  equipe devolve as mudas ao catálogo; pedido analisado não volta para análise.
- Transferências, aprovações e saídas ao mesmo tempo nunca passam do saldo.
- Senha: 60 tentativas de entrar a cada 5 minutos por endereço de internet, e 20
  pedidos de senha nova por hora.
- O catálogo público só é montado de novo quando algo muda.

### App: Cloudflare (plano gratuito)

Na Cloudflare: **Workers e Pages → Criar → Importar repositório → crad**.

- Comando de build: `npm install && npm run build -w app`
- Comando de deploy: `npx wrangler deploy` (usa o `wrangler.jsonc` da raiz)
- Variáveis de build: `NODE_VERSION=22`,
  `VITE_SERVIDOR_URL=https://crads.seudominio.gov.br` e, se o endereço do app
  mudar, `VITE_APP_URL=https://<endereço novo>` (a prévia do link no WhatsApp
  usa esse endereço; o padrão é https://crad.geprh2023.workers.dev)
- O `app/public/_headers` faz o celular conferir sempre se há versão nova.
  As telas como `/catalogo` abrem direto pelo endereço.

O app precisa de **HTTPS** para funcionar offline, usar o GPS e a câmera. Os
dois serviços já dão HTTPS.

### Divulgar o app (WhatsApp)

Mande o endereço **https://crad.geprh2023.workers.dev/instalar**: abre a página **Baixar o
CRAD**, com o botão de instalar e o passo a passo do aparelho de quem abriu
(Android, iPhone ou computador). No WhatsApp o link aparece com o logo e a
descrição. Em **Ajustes → Enviar o app pelo WhatsApp** a mensagem já sai pronta.

### Atualizar

- **Servidor:** `git pull` e reinicie o PocketBase. As migrações rodam sozinhas.
- **App:** cada publicação nova chega aos aparelhos na próxima vez em que
  abrirem com internet.

## iPhone

No iPhone, o CRADS precisa ser **adicionado à tela de início** pelo Safari
(Compartilhar → Adicionar à Tela de Início). Se for usado só dentro do Safari,
o iPhone pode apagar os dados guardados sem internet depois de 7 dias sem
uso. O app mostra esse aviso e um guia com figuras.

## Importar os municípios (IBGE)

O gestor faz isso uma vez, em **Ajustes → Municípios (IBGE)**:

1. Confira a UF (TO) e toque em **Baixar do IBGE**. O app busca no IBGE os
   contornos e os nomes dos municípios.
2. Se o IBGE não responder, abra os dois links da tela, salve os arquivos e
   use **Escolher arquivos**, escolhendo os dois de uma vez. Também serve um
   GeoJSON do IBGE com as colunas `CD_MUN`, `NM_MUN` e `SIGLA_UF`.
3. Confira a prévia (novos, atualizados, sem mudança) e toque em **Gravar**.

Depois disso, sem internet:

- a matriz recebe o município pelo GPS e o assistente dá preferência às
  espécies já registradas ali;
- o plantio e o pedido de doação sugerem o município pelo ponto marcado e
  completam o nome enquanto se digita;
- o rastreio público do lote mostra os municípios das matrizes.

## Importar a planilha de espécies

No app, entre como gestor e vá em **Espécies → Importar**.

- **Planilha (.xlsx, .xlsm ou .csv):**
  - O app acha as colunas pelo título: *Nome popular* (aceita "Nome Polular"),
    *Família* e *Nome científico*. As outras colunas da ficha são opcionais.
  - Pode ser a planilha de controle usada hoje: só a lista de espécies é lida,
    sem quantidades.
  - O modelo completo, com instruções, está em `dados/modelo-especies.xlsx`.
  - A mesma espécie em várias linhas vira um registro só, com todos os nomes
    populares. "Pau-de-óleo/Copaíba" vira dois nomes.
  - Variedades e subespécies ficam separadas.
  - É marcado **"revisar"**, com o motivo: família diferente na mesma espécie,
    nome com "ou" ou "et al." e nome só até o gênero.
  - A importação **nunca sobrescreve** a ficha: só completa campos vazios e
    acrescenta nomes populares. Pode importar de novo sem duplicar.
- **Flora e Funga do Brasil (.zip):**
  - Baixe o pacote "Darwin Core Archive" da Lista de Espécies da Flora do
    Brasil no IPT do JBRJ (ipt.jbrj.gov.br) e envie o .zip.
  - Entram as espécies aceitas que ocorrem na UF (TO), por padrão árvores,
    arbustos e palmeiras, com nomes populares, sinônimos, biomas e origem
    (nativa, cultivada…).
  - Se o nome da planilha for sinônimo na Flora, a espécie é marcada
    "revisar" com o nome aceito. A troca de nome fica com a equipe.
  - Atenção: este importador foi testado com um pacote de exemplo no formato
    oficial, mas não com o arquivo real, porque a rede usada no
    desenvolvimento não alcança o site do JBRJ. Teste com o arquivo verdadeiro
    na primeira importação e confira a prévia.
- **Assistente:** em **Espécies → Assistente de identificação**:
  - "Criar perguntas padrão" cria as perguntas de folha, disposição, látex,
    espinhos, casca, flor e fruto;
  - na ficha de cada espécie, o gestor marca as respostas que valem para ela.

## Decisões pequenas tomadas sem consulta

- Códigos `MT` numa sequência única do órgão (não por viveiro). `LS` e `DO`
  recomeçam a cada ano. `LM` herda o número do `LS` e ganha uma letra.
- Datas guardadas como texto ISO 8601.
- Ligações entre tabelas guardadas como texto e não como “relation” do
  PocketBase, porque offline um registro filho pode chegar antes do pai. A
  integridade é conferida pelas regras do domínio.
- O PocketBase guarda número vazio como 0 e texto vazio como "". Para a
  sincronização, vazio, 0 e "" contam como iguais.
- Eventos (perdas, movimentos de estoque, fotos) **nunca** são alterados ou
  apagados. Uma correção é um novo evento.
- Exclusão é sempre lógica (campo `excluido`).
- Se uma tela quebrar, o app não fica em branco: mostra "Esta tela teve um problema", diz que os dados estão guardados no aparelho e oferece "Voltar ao início" e "Tentar de novo".
- Botões: o que abre outra tela tem uma seta no fim; todo botão afunda um pouco ao toque. No Viveiro, a ação do dia a dia (Nova semeadura) vem primeiro, em verde.
- Todo acesso aos dados passa pelas rotas `/api/crads/*`. O acesso direto às
  tabelas fica só para o superusuário.
- A sessão do aparelho vale 30 dias sem internet (parâmetro
  `dias_sessao_offline`).
- O mapa da rota de coleta só funciona sem internet nas áreas já abertas com
  sinal. Ainda não há como baixar antes a região inteira (pacote de campo).
- Se o lote de sementes ainda tem código provisório (criado sem internet e
  sem faixa reservada), o lote de mudas também nasce provisório. Ao
  sincronizar, o servidor gera os dois definitivos (`LS-2026-012` →
  `LM-2026-012-A`).
- Só as fotos das espécies são públicas (para o catálogo). Fotos de
  matrizes, coletas e pessoas continuam protegidas.
- O termo de doação usa um texto padrão (em `app/src/modulos/doacao/pdf.ts`)
  até chegar o modelo da secretaria. O texto pode ser trocado pelo campo
  `texto_termo_doacao` da instalação, sem mexer no código.
- Avisos por WhatsApp ou SMS não foram feitos: custam dinheiro e não estão no
  pedido inicial.
- Campos decimais aceitam vírgula ou ponto ("2,5" ou "2.5").
- Gravação de trilha GPS não existe. Só o ponto da matriz, da coleta e da foto.
- Fotos: lado maior de 1280 px (JPEG) e miniatura de 320 px. A miniatura fica
  no aparelho para ver as fotos sem internet.
- As fotos obrigatórias da matriz (árvore inteira e folhas) e a precisão
  mínima do GPS (30 m) são parâmetros do gestor.
- O QR da plaqueta guarda só o código (ex.: `MT-0123`): qualquer leitor
  mostra o código, e o CRADS abre a ficha.
- **Matriz e sementes não precisam de aprovação**: a matriz cadastrada já
  pode receber coleta e formar lotes. O gestor pode confirmar ou corrigir a
  espécie na ficha, e o que foi cadastrado errado é excluído (lixeira).
- Municípios: os contornos do IBGE são simplificados (cerca de 50 m) para
  ficarem leves no celular. A espécie "registrada no município" vem das
  matrizes já identificadas com certeza ali. Não é usada nenhuma lista
  inventada.
- Visual:
  - O app usa só as cores da logo do CRAD: verde `#48672f`, azul `#259ad4`,
    azul-escuro `#33618d`, branco e tons claros dessas cores. A única exceção
    são as figuras de cor de flor do assistente, porque ali a cor é a resposta.
  - Do sistema SIACOB vêm só a tipografia, os tipos de botão e os grafismos
    (círculos azuis, ondas). A estrutura das telas é a do próprio CRAD.
  - A fonte (Inter, licença SIL OFL) fica dentro do app e funciona sem internet.
  - As cores ficam em `app/src/estilo.css`, nas variáveis do topo.
- Dependências: `npm audit` sem alertas (React Router 7, Vite 6.4, Vitest 5,
  Playwright 1.64).
- Licença: **AGPL-3.0** (arquivo `LICENSE`). Quem adaptar e hospedar o app
  (outros municípios, consórcios) precisa manter o código aberto.

## Pendências

- `especificacao.md`: o projeto segue o prompt inicial. As regras marcadas
  como **[hipótese]** no modelo de dados continuam valendo até haver uma
  especificação.
- Importar os municípios do Tocantins no servidor de produção (Ajustes →
  Municípios). Este ambiente de desenvolvimento não acessa o IBGE.
- Pacote de campo com mapa de fundo sem internet (PMTiles).
- Modelo do termo de doação de mudas: a estrutura está pronta (texto configurável).
- Modelo da ficha de solicitação de mudas.

### Textos de explicação e avisos de código

As explicações ficam escondidas. O botão **?** no alto aparece só nas telas que têm alguma e mostra ou esconde todas (no código: `className="dica explica"`; avisos de erro, de privacidade e do que falta fazer nunca levam `explica`). O aviso de que um código provisório mudou só aparece para árvores e lotes, que têm etiqueta; em pedidos e no almoxarifado a troca é silenciosa e o código continua no histórico.

### Painel de gestão do almoxarifado

Em *Almoxarifado → Relatórios*, a aba **Painel** mostra o que mais sai (por vezes ou quantidade), o que **não sai** (tem estoque e não saiu no período, e há quantos dias), o que vai acabar, para onde vai, o movimento por mês e as categorias. Tocar num item, destino, categoria ou mês filtra o resto; tocar de novo desfaz. PDF e planilha saem com os mesmos filtros. A aba **Tabelas** guarda os relatórios detalhados.

- Lançamento desfeito não conta.
- *Vão acabar*: estoque dividido pelo ritmo das saídas dos últimos 90 dias; só aparece com pelo menos 14 dias de histórico e duas saídas, e quando a previsão é de até 60 dias.
- A comparação com o período anterior só aparece se o almoxarifado já era usado naquele tempo todo.

### Pedir a compra de item que o almoxarifado não tem

Em *Almoxarifado → Novos → Pedir compra* (ou *Não achou? Peça a compra*, dentro de *Pedir*), a pessoa cola o link do produto (Mercado Livre ou outra loja). O nome vem do próprio endereço, sem abrir a página. Quando o link não traz o nome (o curto do Mercado Livre, `meli.la`), a pessoa anexa o **print da tela do produto**: a IA preenche nome, detalhes e unidade e recorta a foto; falta só a quantidade. O servidor não abre a página da loja: o Mercado Livre bloqueia leitura automática. Conta no limite diário da IA.

| Quem | Pode |
|---|---|
| Viveirista e coletor | pedir, ver os próprios pedidos e cancelar antes da análise |
| Grupo gestor | pedir e ver todos |
| Administrador | **editar** (item, link, quantidade), **aprovar** e **recusar** (com motivo) |
| Almoxarife | pedir, ver todos e registrar a chegada |

Aprovado, entra em *Comprar* e no relatório *Lista de compras*, com o link. O botão **Comprei** abre o cadastro do item já preenchido; ao salvar, o item entra no estoque e quem pediu é avisado. A quantidade pedida no início fica guardada ao lado da aprovada. Coleção `almox_compra`, códigos `PC-2026-0001`.

Testes de ponta a ponta em partes ao mesmo tempo: `CRADS_PORTA_E2E=4181 npx playwright test --shard=1/3 --output=/tmp/e2e-1` (uma porta e uma pasta para cada parte).

**Não comprar mais:** na ficha do item, o almoxarife ou o administrador tira da lista de compras um item que não vai mais ser comprado (*Voltar a comprar* desfaz). O estoque não muda e a troca fica no histórico do item.

### Patrimônio (bens com plaqueta)

Em *Almoxarifado → Patrimônio*. Só os bens com **plaqueta** são emprestados, sempre com **termo de comodato**; material de consumo continua saindo por entrega.

- **Cadastrar bem:** a foto mostra o bem com a plaqueta; a IA lê o número e o nome, e a pessoa confere (sem internet ou sem IA, escreve). A mesma plaqueta não entra duas vezes, com ou sem os zeros da frente. A **lista oficial** (.xlsx ou .csv, com as colunas de número e descrição) entra de uma vez; o filtro *Sem foto* mostra os que faltam fotografar.
- **Emprestar** (precisa de internet): bem, foto de hoje, pessoa, CPF, contato, uso, prazo e **assinatura na tela**. Gera o termo `CO-ano-número` em PDF preto (`pdfComodato.ts`), montado no aparelho com o que foi registrado, com o quadro de devolução. O texto das cláusulas ainda espera a **revisão jurídica**.
- **Avisar problema** (funciona sem internet): quem está com o bem, ou o almoxarife, registra *quebrou, com defeito, perdido* ou *furtado* (`OC-ano-número`). Quebra e defeito exigem foto; furto exige o boletim de ocorrência antes da liberação (pode ser anexado depois).
- **Bloqueio:** bem atrasado, quebrado sem devolver, perdido ou furtado bloqueia **toda saída** para a pessoa, menos **EPI**. Devolver libera sozinho; perda e furto, só quando o almoxarifado libera, com motivo. Em urgência, o **administrador** libera um pedido ou empréstimo, com motivo registrado. Na saída sem pedido, a pessoa é reconhecida pelo nome igual ao do termo.
- **Prazo:** aviso dois dias antes e no vencimento (para a pessoa e para o almoxarife), uma vez por prazo. O almoxarife pode dar prazo novo, com motivo.
- **Ninguém** empresta, recebe, prorroga ou libera para si mesmo. **Baixa** do bem: só o administrador.
- **Quem vê:** almoxarife e administrador, tudo; grupo gestor vê tudo, menos CPF, telefone e assinatura, e não muda nada; quem está com o bem vê só o que é seu, em *Comigo*.
- **Relatórios:** *Patrimônio*, *Empréstimos e pendências* e *Ocorrências*, com totais, em PDF e planilha, sem CPF nem telefone.

No código: regras em `dominio/src/patrimonio.ts`; coleções `almox_bem`, `almox_bem_evento` (linha do tempo), `almox_emprestimo`, `almox_comodatario` (dados pessoais, separados do empréstimo) e `almox_ocorrencia`. Empréstimo, devolução, prazo e situação do bem só mudam no servidor (`/api/crads/almox/...`).
