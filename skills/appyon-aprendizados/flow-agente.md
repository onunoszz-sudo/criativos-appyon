# Flow pelo Agente (o que funciona)

## Configuração
- **Modelo:** o Omni 1.1 Flash sai do Flow em 05/12/2026 (aparece como "Leaving Dec 5"). Depois disso o padrão
  é o Omni 1.2 Flash; testar o 1.2 com 1 take (voz, sotaque, glitch) antes de trocar o lote inteiro. Se o
  modelo pedido não estiver na lista, parar e avisar, nunca trocar sozinho.
- Agente: engrenagem → Padrões de vídeo → **Omni 1.1 Flash, 9:16, x1**. "Confirmar antes de gerar"
  em Sempre. Conferir na resposta do Agente que ele diz "Omni 1.1 Flash em 9:16".
- Aprovar cada proposta no painel (**Approve**, nunca "Always approve"). Depois de clicar, conferir
  que só "Approve" ficou marcado.
- Confirmação sem resposta expira e a geração é cancelada.

## Mandar um pedido
1. Anexar a imagem pelo "+" da caixa do Agente → buscar o nome do arquivo em "Search assets" →
   clicar no item (ele entra direto como ingrediente).
2. Colar o prompt na caixa e conferir: tamanho do texto, uma palavra-chave do avatar e o ingrediente.
3. Mandar uma mensagem por pedido. Mandar outra enquanto o Agente ainda processa **cancela** a anterior.
4. Falas: um pedido com 14 blocos (BLOCO 1 completo; os outros "SAME PROMPT AS BLOCO 1, except: clip N;
   fala; tempo"). O Agente propõe em lotes (1, 2, 3, 4 ou todos de uma vez) e cada lote pede aprovação.
5. Conversa longa começa a dar "Something went wrong": abrir **sessão nova** do Agente para cada avatar.
6. Hook em modo elemento: "gere 2 vídeos usando a imagem anexada como ELEMENTO / REFERÊNCIA (NÃO
   como frame inicial)". Falas: a imagem é o FRAME INICIAL.

## Imagens (Nano Banana)
- Imagem não pede aprovação e não gasta crédito de vídeo.
- Para trocar a pessoa mantendo cena e roupa: anexar a imagem de cena e o blueprint, dizer qual é qual,
  e mandar **apagar as tatuagens da pessoa original**.
- Subir uma cópia com nome novo para cada uso: o Flow pode gravar a edição por cima do arquivo anexado.

## Falhas
- "Flow is experiencing high demand" e "We couldn't check your credits" não cobram. O "Retry" do card
  costuma falhar de novo: refazer pelo Agente só com os blocos que faltam (prompt com o primeiro bloco
  faltante completo e os outros referenciando ele).
- Em dia de sobrecarga, ~25% dos takes falharam na primeira passada.

## Baixar
- Menu do card (⋮) → Download → **720p** (Original size). Imagem: 1K.
- Lista é virtualizada: rolar em passos e baixar o que aparece; conferir por hash para não duplicar.
- O nome do arquivo não diz qual take é: identificar pelo primeiro quadro (igual à imagem base) e pela
  transcrição (`scripts/conferir_takes.py`).

## Prompts das falas
- Saem do **Gerador de Animação** da Appyon, uma vez por modelo de vídeo. A Movimentação vai numa frase
  só (o gerador quebra por "." e ";" e espalha pedaços entre os takes).
- Mesmo modelo para outro avatar: reaproveitar o prompt e trocar só avatar, voz e roupa.
- Quando o Gerador não abre, dá para adaptar a saída de um modelo existente trocando a Movimentação
  inteira (numa frase) nos dois lugares em que ela aparece e o bloco de áudio (ver `prompts/f27_falas_quintal_14blocos.txt`).

## Driver do Agente (spec 052, nov–dez/2026)
Um driver próprio que fala com o Agente do Flow sem prints: um Chrome dedicado (porta de depuração
própria, perfil próprio, login feito pelo dono), conectado por Playwright (`connectOverCDP`). Fork
enxuto do MCP de terceiros <https://github.com/GTAI-1/flow-mcp> (licença ISC, crédito ao autor). Neste repositório está só a parte que escrevemos do zero, em `ferramentas/flow-agente/` (lógica pura testada, executor, CLI e o `README.md` que explica como escrever a camada de página e do Chrome a partir do MCP original).
Nada de script injetado na página ("atividade incomum"), nada de API interna, nenhum cookie lido.

### Comandos
`abrir`, `checar`, `projeto-novo`, `saldo`, `padroes` (configura o Agente), `anexar`, `baixar` e
`rodar lote.json [--ensaio] [--retomar]`. O `--ensaio` percorre tudo até o cartão de aprovação e rejeita:
nenhum crédito.

### Lote
- Entrada: nome do lote, conta/Chrome, projeto, pasta de saída, teto de créditos e blocos (id, tipo
  fala ou hook, prompt, frame inicial, fala esperada, modelo, duração, variações).
- Cada lote abre **conversa nova** do Agente e manda pedidos de até 3 vídeos por mensagem; se o Agente
  recusar o grupo por saldo e oferecer um por vez, passa a mandar um bloco por mensagem.
- **Aprovação automática com regras:** só aprova se o número de vídeos do cartão ≤ o pedido, o custo
  total bate com a tabela (modelo × resolução × duração × variações) e fica dentro do teto. Nunca usa
  "Never" nem "Always approve in project". Fora disso rejeita e registra, no máximo um pedido repetido.
- Custos vistos no Omni 1.1: 6 s/360p = 5 créditos, 6 s/720p = 10, 8 s/720p = 12, 10 s/720p = 15.
  Custo **menor** que a tabela = o Agente pôs 4 s ou resolução errada: rejeitar.
- **Saldo antes de enviar:** soma dos créditos do Flow com os créditos de IA do plano; lote que não cabe
  para antes do primeiro pedido.
- **Parada de segurança:** CAPTCHA, "atividade incomum", verificação ou tela desconhecida param o lote
  inteiro, salvam o estado e avisam. Não tenta de novo sozinho.
- Saída: arquivos `<lote>_bNN.mp4` (falas) e `<lote>_hA/_hB.mp4` (hooks) e um `manifest.json` com prompt,
  frame, arquivo, custo e horários de cada bloco; relatório em texto. Nunca baixa na pasta Downloads do
  usuário (reafirma a pasta antes de cada download: o Chrome volta a baixar em Downloads quando outro
  cliente se conecta).
- Resolução: **720p direto**. O padrão inicial era 360p + upscale do Flow (52% menos crédito), mas o
  upscale perdeu qualidade e foi abandonado em 01/12.
- Medido: um lote de 2–3 vídeos leva 3 a 5 minutos de ponta a ponta; o Agente manual gastava ~1,5
  min/take, com 18 dos 24 minutos de 16 takes só em download e upscale.

### Lições de operação
- **Identificar o vídeo pelo 1º quadro, não pelo título nem pelo texto.** O Flow dá o mesmo título a
  todos os takes de fala, troca o título do prompt inteiro para um resumo e o Agente reescreve o
  prompt. Cada bloco com frame local distinto é casado pelo 1º quadro; hooks com o mesmo frame formam
  um grupo e o vídeo vai para o 1º bloco com vaga, marcado "conferir qual é qual"; falas com o mesmo
  frame seguem pela transcrição.
- **Fala em série só pelo driver.** O MCP rastreia cada vídeo pelo título do tile: com vários prompts
  começando igual, ele não vê o vídeo novo e estoura o prazo (720 s) com o vídeo já pronto. Se tiver de
  usar o MCP, cada prompt **abre** com um texto único (a fala do bloco ou o nome do plano). Hook "sem
  fala" cai no mesmo problema (o Flow agrupa por título automático): `flow_assets` + `flow_download`
  pelo título num processo só. Tile cujo título é o prompt inteiro e cujo menu não abre = geração
  **falhou** (crédito devolvido): regerar em vez de insistir.
- **A grade do Flow é virtual.** Só ~8 tiles existem no DOM, e os vídeos não têm `data-media-id`. Em
  lote de mais de ~6 vídeos o `rodar` espera o prazo e baixa só o que vê. Saída: deixar o `rodar` enviar
  e aprovar tudo, parar a espera, rodar a ferramenta de **recuperação** (rola a grade e baixa cada vídeo
  pela miniatura, sem gastar crédito) e depois o **classificador** (falas casadas pela transcrição,
  hooks pelo 1º quadro). Em 01/12 recuperou 75 vídeos assim.
- **Um único `rodar` por Chrome.** O ensaio abre conversa nova e anexa imagens: rodar `--ensaio` com
  outro lote em andamento na mesma porta faz o lote perder a contagem. Validar o lote lendo o JSON.
- **Fila em série por PID do Windows** (não por `ps -ef`, que não enxerga): um laço de espera errado
  rodou dois lotes juntos.
- **A interface muda.** Em 01/12 o botão "Agent settings" saiu da caixa do prompt e foi para o
  cabeçalho do painel do Agente; em alguns perfis o Flow é só Agente (sem o botão "Flow Agent"), em
  outros é compositor + botão. O driver procura nos dois lugares e, se não achar, **para com mensagem
  clara** ("não achei X"), nunca clica no lugar errado.
- **Painel preso:** um `rodar` morto no meio pode deixar o painel aberto; recarregar a aba resolve.
  Upload que não termina em 90 s: recarregar e rodar de novo (nenhum crédito gasto). PC dormindo derruba
  o `rodar`; o que já foi aprovado fica no projeto.
- **Conexão travada** (timeout no `connectOverCDP` com a página respondendo): uma aba presa (nova guia,
  página offscreen de extensão, página de créditos) segura o attach. Achar a aba e fechar pelo endpoint
  `/json/close`.
- **Servidor compartilhado do MCP:** o primeiro servidor que sobe ocupa a porta 8787 e vira o servidor
  de todos; se o worker dele trava, todo job fica "queued". Destravar parando esse processo e
  reenviando; um segundo Chrome usa porta própria para as filas correrem em paralelo. Esperar um job
  terminar **nunca** com um laço que procura o nome do job na linha de comando (o próprio laço contém o
  nome): usar o PID ou um arquivo `.fim`.
- **Cancelar um job** = parar a tarefa **e** matar o processo filho do shell interno: um órfão chegou a
  postar fora de hora.
- Divisão da produção: no auge, metade dos takes pelo MCP (um clipe por vez, ~2,6 min) e metade pelo
  Agente (paralelo, ~1,5 min/take). Nunca baixar no Chrome enquanto o outro baixa: o MCP pega qualquer
  arquivo novo em Downloads como se fosse dele.
- `variants: 2` custa o dobro: subir o teto de créditos, senão o pedido é recusado (sem gastar).
- **Imagem do pré-hook só de mãos/braços:** gerar com a **imagem da fala** como referência 2, não o
  blueprint ("hands, forearms, sleeves and clothes EXACTLY as in image 2"); com o blueprint o modelo
  inventa roupa e tatuagem.
