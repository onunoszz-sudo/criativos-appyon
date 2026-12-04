# Moldes validados e em teste

Todos: hook ASMR sem fala → flash branco → 13 ou 14 takes de fala (~1:40 no total), headline no topo
durante o hook, legenda de 2 a 3 palavras abaixo do rosto, música −11 dB (desde 30/11; era −14).

## 1. Capacho → carro (campeão)
- **Hook:** na varanda, abre o pote hermético → close de cima só com mãos, pote, capacho e chão:
  levanta o capacho, despeja um monte grande de canela, solta e alisa → entra na picape (vista de
  fora, de lado) e a porta bate.
- **Falas:** dirigindo, carro sempre em movimento, ruído constante de estrada e motor.
- **Resultado:** os maiores alcances das páginas (3,6 mi, 1,6 mi, 560 mil, 394 mil views).
- Prompts: `prompts/k28_capacho.txt` (capacho), `prompts/e28_picape.txt` (entrada) e o modelo carro do
  Gerador de Animação para as falas.

## 2. Canela no bueiro (rua à noite)
- **Hook (3,4–3,8 s):** selfie à noite mostrando o pote (1,2x) → POV abrindo a trava (1,0x) → despejo
  da canela num bueiro de rua (1,0x) → flash.
- **Falas:** selfie handheld na mesma rua, embaixo da placa e do poste, segurando perto da boca o
  microfone do fone com fio branco. Áudio com ruído de rua à noite.
- **Resultado:** 233 mil views no primeiro teste da Mary.

## 3. "Proof the universe is listening" + churrasqueira (teste, nov/2026)
- **Origem:** estudo de formatos de manifestação com ≥ 1 mi de views (criador americano que fala em
  selfie, ao ar livre, com um exercício simples e "me conta o que mudou").
- **Hook (3,6–4,0 s):** selfie no quintal mostrando o pote (1,2x) → POV abrindo a trava (1,0x) →
  despejo da canela nas brasas da churrasqueira a carvão, ao lado de hambúrguer e salsicha (1,0x) →
  flash.
- **Falas:** 14 takes em selfie handheld no quintal, churrasqueira ao fundo, bandeira dos EUA na cerca,
  ambiente de quintal (passarinhos, vento, chiado da grelha). Copy em `copys.md`.
- **Mesma copy no molde 1:** capacho → picape → falas dirigindo (spec 028).

## 4. Água da lua (varanda à noite)
- **Hook (5–6 s):** close de cima: pote de água limpa no parapeito, a lua no fundo; a mão tatuada
  entra com o pote hermético, abre a trava (estalo alto), solta uma pitada na água (ela gira e desce) →
  corte para o pote de água com a lua → flash.
- **Falas:** sentado no degrau da varanda à noite, segurando o pote de água com as duas mãos; luz amarela
  e bandeira no pilar. Copy curta de aquecimento (~43 s) ou C01.
- **Resultado:** 11,5 mil numa segunda conta do Kyle (pulo 23,5%, 569 seguidores ganhos), mas 2,3 mil no
  Cole, 430 no Zack 2 e 120 na segunda conta da Mary com o mesmo hook: depende da conta.
- Variações a testar: fio contínuo de canela formando nuvem, abrir já com a lua refletida na água.

## 5. Capacho de dia → picape com cascata em close baixo (Cole)
- **Hook:** 1º quadro com o corpo inteiro agachado na porta; em ~2 s, **close baixo de uma cascata grande
  de canela** formando um monte no chão; a mão alisa o capacho, abre a porta da picape, ele entra.
- **Falas:** dirigindo, C01 pura. **Resultado:** 13,4 mil (pulo 21,9%), contra 552 do porta-luvas da mesma
  conta no mesmo dia. Variação a testar: abrir direto no close da cascata (canela só embaixo do capacho).

## 6. Hook do sopro na porta (H4)
Abre o pote no plano normal → close recortado na palma recebendo o fio de canela → volta ao plano já
soprando (~0,1 s antes da nuvem sair da mão). Usado em 02/12 como variação de pré-hook de um teste por
conta sobre bases validadas (ver `resultados-testes.md`).

## 7. Capacho → fala no Starbucks / café
Molde que fez 175 mil num teste; uma conta que nunca passou de 1,5 mil recebeu os moldes bueiro, capacho →
varanda, capacho → Starbucks e money wish + capacho → picape, todos do zero, como teste final.

## Cortes do hook
`scripts/hook_cortes.py` recebe o take bruto e a lista de cortes `(início, fim, velocidade)`:
selfie curta a 1,2x, micro-corte na trava abrindo a 1,0x, despejo a 1,0x com fade branco no fim.
Os pontos de corte saem de uma folha de quadros a 4 fps (`ffmpeg -vf fps=4,tile=13x2`).

## O que não funcionou
- Hook sem pessoa e sem pote, só canela caindo na terra diante de uma árvore (Cole 2): ~1,3 mil views.
  "Não aparece um pote, não aparece nada que desperte curiosidade." Todo cenário novo parte do avatar
  agachado abrindo o pote, despejando em 1 a 1,5 s e deixando o pote no chão (`hook-e-cena.md`).
- Porta-luvas como pré-hook de teste: empata em uma conta e perde ou morre nas outras (13,8 mil contra 112 mil
  na mesma fala); parar fora da conta que o sustenta.
- Vela (2,4–5,1 mil), closet com gaveta e taça de vinho sem pré-hook (150–450): descartados.
- Gancho falado pela inicial do nome ('M, A, S') fora do Kyle: 1,3–2,6 mil.
- Dinheiro escondido (gaveta secreta, porta-luvas): 5 de 5 na base (146 a 5 mil views).
- Ritual de fumaça com pote de barro: viralizou, mas trouxe público fora dos EUA.
- Cartas de tarô "pick a card": formato de outro funil (soulmate) e místico demais para os avatares.
