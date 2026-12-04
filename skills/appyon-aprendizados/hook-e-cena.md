# Hook, pote e cena (nov–dez/2026)

## Regra do pré-hook: pessoa, pote e ação à vista (04/12/2026, vale para todo vídeo)
Vale para testes de cenário e de formato, aquecimentos e vídeos do zero.
1. **Avatar e pote à vista, sempre com ação.** Nunca canela caindo do nada, sem pessoa e sem pote.
   - O que motivou: um hook do Cole 2 (~1,3 mil views) em que a canela só caía na terra, em frente a
     uma árvore. Nas palavras do dono do projeto: "do nada começa a cair canela… não aparece um pote,
     não aparece nada que desperte curiosidade". Sem pessoa e sem objeto, não há o que dê curiosidade.
2. **Ações em sequência são o que prende e viraliza**, nos nossos vídeos e nos de qualquer criador:
   **agachar → abrir o pote (estalo do fecho) → despejar rápido → deixar o pote no chão.** Essas
   quatro ações são essenciais em todo pré-hook, e o pote fica visível até o fim.
3. **O despejo dura no máximo 1 a 1,5 s.** Despejo longo (~5 s de canela caindo) fica monótono. Na
   montagem, encurtar com **corte**, nunca acelerando (ver "Hook: cortar, nunca acelerar"), e manter o
   hook inteiro com movimento.
4. **Cenário novo pode ser testado, mas sempre nesse estilo.** Exemplo: o Cole agachado no mato ou na
   terra, abre o pote, joga a canela e deixa o pote no chão.
5. O pote continua sendo o hermético, com fecho de arame. O hook fica em até 8 s, de preferência até
   6,5 s. Na revisão, é o item A11 do checklist (`revisao.md`): reprova (R).

## Hook: cortar, nunca acelerar
- Ação importante (abrir o pote, despejar, enrolar a nota, mão alisando o tapete) fica em **1,0x** e
  é encurtada **só com corte**. Acelerar só deslocamento (ida até a picape), no máximo 1,2x.
- Duração: ≤ 6,5 s; hook de várias etapas até 8 s. Pré-hook do porta-luvas: 5–6 s.
- Entrada na picape: o take começa **já em movimento** (pé subindo). Molde aprovado: de fora (~0,9 s,
  câmera atrás da porta aberta, ele levanta a perna) → corte para dentro, já sentado, a porta bate
  ~0,3 s depois do corte, mãos no volante. No prompt: porta aberta e ninguém a fecha; "um único
  movimento rápido, em velocidade normal, sem hesitar".
- Flash branco de ~0,25 s no fim do hook, antes da primeira fala.
- **Headline** no topo (~12% da altura); se cobrir a cabeça, baixar o plano aberto em vez de subir o
  texto.

## Pote hermético, trava única e nunca abrindo
- Pote de vidro com tampa de vidro presa por **uma** trava de arame e borracha laranja, igual em todos
  os planos. Nunca rosca (mason).
- O modelo tende a inventar arame **dos dois lados** quando mostra a tampa abrindo. Por isso, quando o
  formato permite, o pote **nunca aparece abrindo**: agachado com o pote fechado + close do canto do
  capacho (a mão levanta, a canela cai de cima, o pote fora do quadro, o capacho cobre).
- Quando a abertura é parte do hook (sopro na porta), o close **recorta a palma** e tira a boca do
  pote do quadro: o Omni some com a tampa no close. Terminar o plano 1 antes do corte interno do Flow
  e conferir quadro a quadro.
- **Glitch:** folha de quadros a **6 fps recortada no objeto** em todo take com pote ou objeto na mão
  (tampa mudando, pote que abre e fecha sozinho, nota que flutua, canivete que duplica). Refazer só o
  trecho; se o glitch cabe num corte de ≤ 0,3 s, cortar.
- **Canela só embaixo do capacho** (ou no porta-luvas), nunca por cima; nunca dois tapetes.
- **Hook de terra** (sal/canela no campo): um take extra do avatar **cavando** antes de despejar.

## Moldes de hook que passaram
- **Capacho:** um prompt simples + imagem do avatar agachado com o pote, gerar 2–3 e reaproveitar.
  Prompts longos e várias imagens foram reprovados.
- **Porta-luvas:** abre o pote e sacode → a mão abre o porta-luvas fechado (dinheiro e calcinha de
  renda) → despeja → fecha → 0,5–0,75 s dirigindo.
- **H4 (sopro na porta):** abre o pote no plano normal → close recortado na palma recebendo o fio de
  canela → volta ao plano e entra **já soprando**, ~0,1 s antes da nuvem sair da mão (sem pausa).
- **Hook só de mãos/braços:** gerar a imagem com a **imagem da fala** (mesma roupa, manga e
  tatuagem) como referência, não com o blueprint, senão hook e fala parecem duas pessoas.

## Selfie e corpo
- Selfie sempre "films himself in handheld mode": uma mão sempre no celular, nunca solta, a mão do
  celular nunca aparece. Conferir se surge a segunda mão.
- Tatuagens só as do blueprint (apagar as da cena de origem na troca de pessoa).
- Mesma roupa no vídeo inteiro (hook e fala).

## Legenda (atualizado)
- Na **linha do olhar**, logo abaixo do queixo, sem cobrir boca, rosto, dinheiro, mãos ou objeto.
- Existe uma **linha de limite a ~47% da altura**: a borda de cima do texto fica nela ou abaixo,
  nunca acima. Com avatar sentado, usar `leg_y` ≈ 0,485.
- Conferir num painel de quadros ao longo do vídeo (a cabeça desce em alguns takes). Sombra na
  legenda; "100%" num token só.

## Look de celular e cultura americana
- Imagem de referência com **cara de iPhone**: bloco PHOTO LOOK no prompt (luz do dia com janela ou céu
  estourados, tudo em foco, cor neutra e pouco saturada, pele com textura, grande-angular,
  enquadramento imperfeito). Nunca "bokeh", "golden hour", "cinematic", "photoreal". Conferir a
  imagem com um script de saturação (≤ 55) e tons quentes (≤ 20) antes de gerar. Vídeo que parece
  gravado no celular converte e sobe mais.
- Todo cenário leva **elemento americano** visível (bandeira, futebol americano, picape, camiseta USA)
  para filtrar o público para EUA/Europa de língua inglesa. Conferir na imagem base antes de gerar.
- Avatar novo: cabelo escuro e rosto de americano; nunca loiro.
- Story/imagem estática: "real, não hiper-real" (foto de celular comum, nada de brilho de estúdio).
