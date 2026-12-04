# Regras (com o porquê)

## Datas da copy
- A copy C01 fala "Not every woman is going to see this on November 25th, 26th, or 27th."
- **A primeira data é o dia em que o vídeo vai ao ar** (postar no dia 25 → 25/26/27).
- No prompt, por extenso ("November twenty-fifth, twenty-sixth, or twenty-seventh"); no texto de
  legenda, "25th, 26th, or 27th".
- Toda vez que entregar ou reenviar um vídeo, comparar com o dia de hoje. Data passada → avisar na
  mesma mensagem e esperar o usuário decidir (postar assim ou trocar).
- Trocar a data num vídeo pronto = regerar **só o take 1** (x2) e remontar.

## Legenda e headline
- Headline "IT WORKS SO FAST, IT IS SCARY!" no topo (~12% da altura) durante o hook, sem cobrir a ação.
- Legenda das falas na linha do olhar, **logo abaixo do queixo**. Medir num quadro real: na selfie da
  rua à noite o queixo fica em ~70% da altura; na selfie de quintal em ~44% (legenda em 0,50).

## Hook
- Hook de várias etapas: até 8 s; os demais, até 6,5 s.
- **Pessoa e pote à vista, com ação (04/12):** agachar → abrir o pote (estalo) → despejar → deixar o
  pote no chão. Nunca canela caindo do nada. **Despejo de no máximo 1 a 1,5 s**, encurtado com corte.
  Cenário novo só nesse estilo (ver `hook-e-cena.md`).
- **Nunca acelerar ação importante** (abrir o pote, despejar, enrolar a nota): cortar o meio em 1,0x.
  Só pode acelerar deslocamento (selfie mostrando o pote, ida até a picape), no máximo 1,2x.
- Entrada na picape: começar no primeiro quadro em que o pé sobe.
- Flash branco de ~0,25 s no fim do hook (fade para branco) antes da primeira fala.
- ASMR do hook com ganho maior no POV (+14 dB no despejo, +12 dB na selfie, limitador 0,7).

## Pote, roupa e corpo
- Pote de canela **sempre hermético**: vidro, tampa de vidro com trava de arame e borracha laranja,
  igual em todos os planos; a tampa só abre quando a mão abre a trava. Nunca tampa de rosca.
- Roupas validadas (nov/2026): Kyle e Robert de camisa social preta (gola aberta, mangas dobradas);
  Zack 2 com a roupa do blueprint (camiseta cinza-claro oversized com logo pequeno da New Balance,
  calça preta); Mary com o macacão tomara que caia azul-marinho risca de giz.
- Tatuagens: só as do blueprint. Robert tem só letras pequenas no pescoço, um desenho redondo pequeno
  à esquerda e patchwork nos braços. Zack 2 tem a peça grande no pescoço (é do blueprint). Mary não tem.

## Cenário e público
- O público é americano (ou europeu de língua inglesa). **Todo cenário leva elemento da cultura
  americana** visível: bandeira dos EUA, bola de futebol americano, picape, copo vermelho de festa.
- Formatos com estética de ritual indiano (pote de barro fumegante, incenso) atraíram público da
  Índia: evitar ou adaptar.
- Os avatares rendem mais com vídeo **orgânico e pouco místico** (dia a dia: varanda, carro, rua,
  quintal, Starbucks) do que com cartas, fumaça e cenário de ritual.

## Voz e fala
- Selfie: "films himself in handheld selfie mode the whole clip: one arm always extended holding the
  phone (out of frame), never lets go of the phone and that hand never appears". Sem isso o Flow
  solta o celular e aparece a segunda mão.
- "ACCENT LOCK: natural GENERAL AMERICAN accent (United States), exactly the same in every clip;
  never British or any other accent." Um take com sotaque britânico passou despercebido.
- Take refeito precisa da mesma voz (distância de timbre na faixa dos outros; ver `conferencia.md`)
  e do mesmo volume (nivelar o LUFS do take na mediana dos outros).

## Entrega
- Enviar os vídeos um por um, cada um assim que fica pronto (não esperar os quatro).
- Vídeo aprovado: copiar a versão final para a pasta do avatar com o próximo número e registrar na
  planilha de controle (código, avatar, modelo, variável testada, descrição, status, arquivo, data, spec).

## Atualizações de dez/2026
Detalhes em `voz-e-audio.md`, `hook-e-cena.md`, `revisao.md` e `contas-e-bases.md`. Em resumo:
- **Legenda:** borda de cima do texto nunca acima da linha de ~47% da altura (`leg_y` ≈ 0,485 com
  avatar sentado).
- **Música:** −11 dB (padrão do montar desde 30/11), fundo medido ~−26 LUFS.
- **Pote:** uma trava de arame; quando possível o pote nunca aparece abrindo.
- **Datas:** a 1ª data é o dia da postagem; data passada = avisar e esperar.
- **Corte:** nunca antes de a palavra terminar (regra absoluta de 01/12).
- **Pitch shift:** proibido; voz diferente = regerar com a meta de Hz da base.
