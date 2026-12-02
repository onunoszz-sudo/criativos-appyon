# Voz, sotaque, ambiente e música (nov–dez/2026)

Tudo que fez o vídeo "soar como uma gravação só". Ordem de uso: prompt (travas) → gerar → medir cada
take → regerar o que sair do grupo → montar → conferir o fundo.

## 1. Trava de voz por avatar (modelo "Ohio")
O Zack 2 foi o avatar com menos inconsistência depois que o prompt ganhou um **perfil de pessoa
concreta**. A mesma estrutura vale para todos os avatares:
- **Voice Profile:** idade, cidade dos EUA ("born and raised in Columbus, Ohio"), "regular American
  guy talking to a friend on a podcast", R rótico e uma lista de **proibições** (NOT British, NOT
  Irish, NOT Spanish/Latino, no narrator, no guru, no storyteller).
- **Vocal Characteristics:** registro, ressonância, "the same mic distance and the same loudness in
  every clip".
- **Tone / Delivery:** calmo, íntimo, sem teatro; ritmo lento.
- Nunca "spiritual guide", "narrator" ou "storyteller" no perfil: puxa sotaque irlandês.
- **Meta de tom no prompt** ("VOICE MATCH TARGET… around N Hz"), com N medido na própria base do
  avatar (f0 mediano dos trechos de fala). Referências usadas: Kyle ~107 Hz, Zack 2 ~120 Hz,
  Cole 2 ~105 Hz, Wes ~118 Hz, Ava ~190 Hz (o alvo de 210 do prompt não pegou; vale a medida).
- Vídeo refeito de um antigo usa o perfil com que a fala 1 dele foi gerada.
- Um validado com voz mais grave que o perfil padrão ganha **perfil próprio** ("deepest, darkest
  late-night voice, heavy bassy baritone"). O tom pode ser igual e o **timbre** diferente: medir os
  dois antes de culpar o Hz.

## 2. Medir cada take (±12%)
- Hz de cada take (f0 mediano) dentro de **±12%** da mediana do vídeo (ou do alvo do avatar).
- Distância de timbre e entonação contra um take de referência do mesmo vídeo.
- Loudness (LUFS) por take e piso de ruído; nivelar na mediana, nunca somar "cama de ruído".
- Take fora do grupo = regerar (x2) e ficar com o mais próximo. **Nunca** corrigir tom por software.

## 3. Nunca mexer no tom
Pitch shift (`rubberband`, `asetrate`) deixou a voz robótica e foi reprovado. Voz diferente do resto =
regerar no Flow com a meta de Hz da base. Diferença pequena de tom (a Mary fala a frase do "money
wish" ~1,5 semitom acima da base) é aceita sem correção.

## 4. Sotaque: três camadas, sempre
1. **Prompt:** ACCENT LOCK forte (meio-oeste, rótico, nunca britânico, irlandês, escocês, australiano
   nem mid-atlantic).
2. **Classificador** (`conferir_sotaque`, SpeechBrain CommonAccent): passa se o top for EUA/Canadá e
   P(americano) ≥ 0,15. Calibrado de ouvido (18/18).
3. **Audição:** o classificador **não tem categoria espanhol/latino** e não mede timbre. Em avatar de
   origem latina, ou quando a voz mudar, ouvir as opções numeradas antes de fechar.
Take reprovado = regerar antes de montar.

## 5. Trava de ambiente (frase idêntica em 3 lugares)
Sem ela o modelo varia ruído, sala e volume entre takes e a voz "muda" junto. Cada ambiente (carro,
banheiro, cozinha, campo, varanda, rua à noite) tem **uma frase fixa**, copiada igual na *Creative
direction*, no *Technical Settings* e no *AUDIO* do prompt, dizendo também o que nunca aparece.
Ambiente novo segue o mesmo molde.
- **Carro:** carro sempre em movimento + ruído de estrada constante. O Omni põe a estrada **alta**
  (fundo final −23 LUFS): antes de montar, separar voz e ambiente (demucs) e remixar o ambiente a no
  máximo **voz − 12 LU**. A voz fica intacta. Resultado: fundo ~−25 LUFS.

## 6. Música e níveis (padrão do `montar.py`)
- **Interstellar em todo vídeo:** entra quando o riser acaba (a partir do 23º segundo do arquivo,
  0,95x), fade-in de 1,2 s até o fim, **−11 dB** (subiu de −14 em 30/11: "som ambiente, mas
  precisamos conseguir ouvir").
- Alvo: fundo musical medido (demucs) em **~−26 LUFS**, voz em ~−19. Referência aprovada: −25,9/−26,0.
- **Riser** uma vez só, no começo e baixo; **fingersnap** na virada do hook para a fala.
- **Sem pré-hook** (formato da taça): riser a −9 dB, snap a −3 dB, 0,18 s antes de "I know it sounds
  ridiculous", e punch-in de zoom 1,12x por ~5 s junto com o snap (aplicado antes das legendas).
- **ASMR do hook** alto: estalo do pote somado (`pote_pop_a` + `pote_pop_b` no clique da trava), ganho
  extra no despejo e na selfie.
- **Vídeo de aquecimento:** música a −8 dB.
- Repost com troca de trecho (datas): a música tem que seguir **contínua**. Ver `ferramentas.md`
  (`cama_continua`); esticar a cama do trecho antigo quebra o ritmo.

## 7. Número do CTA
O modelo erra a contagem do "222": falou "22" e falou "two" quatro vezes. Conferir em todo take e,
se preciso, regerar com "two, two, two… say two exactly three times, never four".
