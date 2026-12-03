# Interface do Flow lida na T05 (spec 052), 30/11/2026 ~23h, Chrome do driver (porta 9334)

Só leitura: nada gerado, nada baixado, nada de configuração salva. O modo Agente foi ligado só para ler o painel e depois desligado de novo. Textos completos em `testes/fixtures/`.

## Compositor (projeto aberto)
- **Neste perfil a interface é a de compositor + botão "Flow Agent"** (alternância com `aria-pressed`). Em 30/11 ~19h, no Chrome do MCP (9333), a mesma conta estava na interface **só de Agente**, sem esse botão. O Flow parece variar por perfil ou sessão, e o driver precisa lidar com as duas:
  - se existir o botão "Flow Agent" → garantir `aria-pressed=true`;
  - se não existir → já é só Agente.
- Botões do compositor:
  - modo normal: `Add ingredients to the prompt box`, `Settings trigger`, `Flow Agent`, `Start generation`;
  - com o Agente ligado: `Add ingredients to the prompt box`, `Agent settings`, `Flow Agent`, `Start generation`.
- O texto vai num `.ProseMirror` (um só).
- Fora do compositor: `Add media menu` (subir arquivo), `Home`, `More options for the project`, `Account details`, abas `All media / Images / Videos / Characters / Scenes / Uploads`.

## Agent settings (botão `Agent settings` dentro de `flow-base-prompt-box`)
- O painel fica em `flow-agent-panel`, com estas seções:
  - **Confirm before generating:** Always / Never (radios);
  - **Image defaults:** "🍌 Nano Banana 2.1, 16:9, 2 outputs";
  - **Video defaults:** "Omni 1.2 Flash, 16:9, 1 output" (o padrão deste projeto é **16:9**: o driver precisa pôr 9:16);
  - **Memory**.
- **Video defaults** (botão com esse nome) tem:
  - **Model:** Omni 1.2 Flash (marcado), **Omni 1.1 Flash "Leaving Dec 5"**, Veo 3.1 Lite, Fast "Leaving Dec 5" e Quality "Leaving Dec 5". Esses radios **não têm** `aria-label` nem `aria-checked`: o estado sai do ícone em texto (`radio_button_checked` / `radio_button_unchecked`) logo antes do nome.
  - **Aspect ratio:** radios `crop_16_9 16:9` e `crop_9_16 9:16`, com `aria-checked`.
  - **Number of outputs:** radios `x1`…`x4`, com `aria-checked`.
- Sair: botão `Back`, uma vez em cada nível.

## Saldo (botão `Account details`)
- Links "`0 Google Flow credits`" (com "Resets Dec 10 at 3:31 PM") e "`2,454 AI credits`" ("Used when you're out of Google Flow credits").
- Saldo usável = Flow + IA. O número usa vírgula de milhar.

## Tile de vídeo
- O tile (`flow-grid-tile-container`) mostra o texto "360p" ou "720p". O `aria-label` é o título (ex.: "fix_vid-scene-02").
- O tile tem os botões `Favorite`, `Reuse prompt` e `More options`. Os botões aparecem com o mouse real em cima, como o GTAI já fazia.
- Menu "More options": Favorite, Reuse prompt, Add to scene, Add to prompt, **Download**, Copy, Rename, Share, Publish to YouTube, Set project cover, Flag output, Move to trash.
- **Submenu Download (clipe 360p):** `270p Animated GIF`, `360p Original size`, `720p Upscaled`. Não há 1080p, como a sessão principal já tinha dito.
- Um Escape não fecha o menu: são precisos 2 ou 3, ou um clique no `.cdk-overlay-backdrop`.

## Cartão de aprovação (T20, lido em 01/12)
- **Sem o painel lateral (modo do driver):** cartão compacto acima do compositor com o texto "`Generate 1 video, costing 5 credits?`" e o grupo `Permission options` com **botões** `Approve` / `Always approve in project` / `Reject`. Enquanto o cartão está pendente, aparece o botão `Stop`.
- **Com o painel lateral (`Use side panel`):** o texto longo "`Would you like me to kick off this 1 video generation, costing 5 credits?`", um `radiogroup "Permission options"` com **radios**, e o plano do Agente em texto ("Vou gerar 1 vídeo de 6 segundos com a proporção 9:16 e resolução 360p usando o modelo Omni 1.1 Flash…"). Depois de respondido, os radios ficam `disabled`, com a escolha `checked`.
- Depois de Reject, o Agente responde em texto: "A geração do vídeo foi cancelada. Você gostaria de alterar algum detalhe…". Nada é gerado, e o saldo não muda.
- O cartão chega 13 a 20 s depois do envio (ensaio E22).
- Custos vistos: 1 × 6 s 360p Omni 1.1 = 5; 6 s + 8 s = 11; hook 2 × 6 s = 10. Todos batem com a tabela.

## Conversa do Agente (T20)
- O compositor fica preso à conversa atual (o texto de boas-vindas muda: "Hey <nome>, how can I help…" / "what are we working on?").
- **Conversa nova:** `Use side panel` → `Open session history` → `Create new session` (aparece o heading "What would you like to create?") → `Close`.
- No painel, o compositor é o textbox "What do you want to create?"; sem painel, é "Describe your goal" ou "What’s next?". O driver trabalha sem o painel, e `Agent settings` e `Flow Agent` ficam na caixa do compositor.
- O pedido é digitado com `keyboard.insertText` no `.ProseMirror` e enviado em `Start generation`.
- Subir imagem pelo `Add media menu` não toca em ~/Downloads (conferido pela data da pasta em 01/12).
