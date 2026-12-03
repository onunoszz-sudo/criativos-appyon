# flow-agente: driver do Agente do Google Flow (parte própria)

Driver que gera os vídeos de um lote (falas e hooks) pelo **modo Agente do Google Flow**, aprova o
cartão de custo dentro de um teto, identifica cada vídeo gerado, baixa em 720p e escreve um
manifesto. Roda em um Chrome dedicado por conta, controlado por Playwright (`playwright-core`) pela
porta de depuração, sem tocar na pasta de downloads do usuário.

Esta pasta traz **só o que escrevemos do zero**: a lógica pura e testada, o executor do lote e a CLI.
A camada que mexe na página do Flow e a que abre o Chrome **não estão aqui** (ver
"O que falta e como escrever"). O ponto de partida delas é o MCP de terceiros abaixo.

## O MCP de onde partimos

**<https://github.com/GTAI-1/flow-mcp>** (licença ISC no `package.json` do original; crédito ao autor).
Nosso driver começou como um fork enxuto dele, no commit `770e001`. Daquele projeto vieram, como
ponto de partida, as ideias de: criar projeto, anexar e subir imagem, passar o mouse no tile para os
botões aparecerem, baixar pelo menu do tile e forçar a interface em inglês com `hl=en`. Quem for
montar um driver parecido deve clonar o original, ler o `src/flow.ts` e o `src/chrome.ts` dele, e
respeitar a licença dele.

## O que há aqui

| Arquivo | Para quê |
|---|---|
| `src/agente/lote.ts` | formato do `lote.json` (zod), validação, modelos e resoluções aceitos |
| `src/agente/custos.ts` | tabela de custo em créditos por modelo, duração e resolução |
| `src/agente/cotacao.ts` | regra do aprovador: aprova o cartão só se o total bate com o esperado e cabe no teto |
| `src/agente/cartao.ts` | lê o cartão de aprovação ("Generate N videos, costing X credits?") e a recusa por saldo |
| `src/agente/pedido.ts` | monta a mensagem ao Agente (falas e hooks, no máximo 3 por mensagem, continuação) |
| `src/agente/identificar.ts` | descobre qual bloco é cada vídeo pelo prompt que o Flow guarda no tile; na dúvida devolve `null` ("a conferir"), nunca um nome errado |
| `src/agente/quadro.ts` | assinatura do primeiro quadro, para separar blocos de hook com o mesmo frame |
| `src/agente/estado.ts` | estado do lote em disco, gravado a cada passo, para retomar sem gerar de novo |
| `src/agente/manifesto.ts`, `relatorio.ts` | `manifest.json` do lote, relatório em texto e códigos de saída |
| `src/agente/sentinela.ts` | para tudo ao ver CAPTCHA, "atividade incomum", verificação de identidade ou erro de política |
| `src/agente/interface.ts` | leitura pura dos textos da interface (saldo, modelo marcado, defaults de vídeo, opções de download) |
| `src/agente/executor.ts` | orquestra o lote inteiro: padrões, anexos, envio, aprovação, espera, identificação, download |
| `src/cli.ts` | comandos `abrir`, `checar`, `projeto-novo`, `saldo`, `padroes`, `anexar`, `baixar` e o lote |
| `testes/` | 61 testes que passam sem navegador, com os textos reais da interface em `testes/fixtures/` |
| `notas/interface-2026-12.md` | o que a interface do Flow mostrava em 12/2026 (botões, painel do Agente, cartão, menu de download) |
| `contas.exemplo.json` | formato do arquivo de contas (porta de depuração + pasta do perfil por conta) |

## Regras que o driver segue (e o porquê)

- **Só a interface real:** cliques, teclado e leitura de texto/acessibilidade. Nada de script que
  altere o DOM, porque o Flow marcou script injetado como "atividade incomum".
- **Um Chrome por conta**, com perfil próprio, sem extensões, downloads apontados para uma pasta do
  driver. Nunca a pasta de downloads do usuário.
- **A conta decide o limite:** cada pedido tem o custo esperado calculado por `custos.ts`; o cartão
  só é aprovado se o total bate e o saldo e o teto do lote permitem. Recusa por saldo gera relatório,
  não tentativa às cegas.
- **Parada de segurança:** a sentinela roda antes de toda ação. CAPTCHA, verificação de identidade
  ou "atividade incomum" encerram o lote com código de saída próprio e print.
- **Identificar pelo primeiro quadro / prompt do tile**, nunca pelo título do tile (o Flow agrupa
  títulos de geração "No speech"). Blocos de hook com o mesmo frame viram um grupo.
- **Estado em disco a cada passo**: queda no meio do lote retoma de onde parou, sem pagar de novo.
- **720p direto**, sem upscale: o 360p com upscale perde qualidade.
- **Um lote por vez por conta** (fila serial). Uma geração por mensagem quando o pedido é de hook.

## O que falta e como escrever (a parte que não está aqui)

Duas peças ficam por conta de quem montar o driver, escritas contra a sua própria cópia do Flow:

1. **`src/agente/chrome.ts`**: abrir o Chrome com `--remote-debugging-port` e um `--user-data-dir` por
   conta (lidos do `contas.json`), esperar a porta, conectar com `chromium.connectOverCDP`, achar a
   aba do Flow e forçar `hl=en` na URL (os botões são achados pelo nome em inglês). O login é feito
   pelo usuário na janela; o driver nunca digita senha.
2. **`src/agente/flow_agente.ts`**: as ações na página. O executor e a CLI esperam estas funções
   (todas recebem a `Page` do Playwright):
   `abrirProjeto`, `criarProjeto`, `lerSaldo`, `garantirModoAgente`, `garantirPadroes(modelo)`,
   `anexarFrames`, `limparCompositor`, `novaConversa`, `enviarPedido`, `esperarResposta`,
   `responderCartao("Approve" | "Reject")`, `escolherOpcaoRecusa`, `lerTopoDaGrade`, `ancoraDaGrade`,
   `esperarTiles`, `videosNovos`, `lerPromptDoTile`, `tileNaGrade`, `conferirTile`, `baixarTile`,
   `tilePorTitulo`, `pausa`, `sentinela`.

Em `notas/interface-2026-12.md` estão os nomes de botões, painéis e menus do Flow que essas funções
usam, e em `testes/fixtures/` os textos reais de cada tela. Lições que custaram caro:

- A galeria é **virtual**: só os tiles na tela existem no DOM. Rolar com a **roda do mouse** (evento
  de scroll real), não por `scrollTop`.
- Os botões do tile (`Reuse prompt`, `More options`) só aparecem com o mouse real em cima do tile.
- Os radios do seletor de modelo não têm `aria-checked`: o estado sai do ícone em texto
  (`radio_button_checked` / `radio_button_unchecked`) antes do nome.
- O Flow ora mostra o botão "Flow Agent" (alternância com `aria-pressed`), ora só o modo Agente. O
  driver precisa lidar com as duas interfaces.
- `Escape` não fecha o menu "More options": são 2 ou 3, ou um clique no backdrop.
- Anexar imagem: `Add media menu` → subir arquivo com nome único; conferir o anexo pelo endereço base
  da imagem (sem o sufixo `=s512-rw`), não pelo nome.
- O cartão de aprovação demora 13 a 20 s para aparecer depois do envio.
- Um projeto onde outro processo já gera (por exemplo, um MCP em paralelo) não deve ser usado: mudar
  os padrões do Agente ali atrapalha o outro.

## Como montar

```powershell
cd ferramentas/flow-agente
npm install
npm test          # compila e roda os 61 testes das partes puras (sem executor e CLI)
```

`executor.ts` e `cli.ts` ficam fora da compilação (`exclude` no `tsconfig.json`) porque dependem de `chrome.ts` e `flow_agente.ts`. Depois de escrevê-los, tire o `exclude`. Copie
`contas.exemplo.json` para `contas.json` e ajuste as portas e as pastas de perfil.
