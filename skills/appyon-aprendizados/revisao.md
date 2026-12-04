# As duas revisões antes de postar (desde 30/11/2026)

Todo vídeo passa por **duas revisões** antes de ir para a fila de postagem. Se o dono do projeto não
responde na hora da entrega, as duas rodam sozinhas, o que for preciso é corrigido e o vídeo é aprovado
para a fila: o horário do post não atrasa por falta de resposta.

## Revisão 1: `revisar.py`
Script que lê o vídeo montado e mede (detalhes em `ferramentas.md`):
- roteiro × transcrição palavra por palavra (palavra faltando, trocada, repetida, ordem);
- primeira data falada = dia da postagem;
- Hz por bloco e sotaque por janela;
- pausas (alerta acima de 1,6 s; olhar acima de 1,25 s);
- música e fundo (alvo ~−26 LUFS, sem ruído de carro);
- folhas de quadros (hook, rosto, mãos) para o passo seguinte.
Com `--api`, a leitura das folhas vai para a API (Opus com esforço baixo, ~US$ 0,10 por vídeo): o
robô só abre os trechos que ela apontou. Sem chave, crédito ou no teto, o item vai para uma fila e a
sessão olha as folhas como antes.

## Revisão 2: robô revisor
Um agente separado, só de revisão, que abre os quadros e passa o **checklist** abaixo. Devolve um
veredito (APROVADO / APROVADO COM CORREÇÕES / REPROVADO) com os achados por segundo.
**Toda correção nova do dono do projeto vira um item do checklist na mesma hora**, com a fala dele e a
data. Gravidade: **R** reprova (regerar/cortar), **C** corrige na edição, **O** só anota.

### Checklist (resumo)
**A. Hook e objetos**
- A1 pote hermético com trava de arame, o mesmo em todos os planos (R).
- A2 sem glitch de pote/tampa; objetos de mão sem glitch (R; se cabe num corte de ≤ 0,3 s, C).
- A4 canela só embaixo do capacho, um capacho só (R).
- A5 ações essenciais do hook presentes e inteiras, com o som (C/R).
- A6 entrada no carro dinâmica, começando em movimento (C).
- A7 hook ≤ 8 s, cortes antes de acelerar, aceleração ≤ 1,2x e nunca em ação importante (C).
- A8 hook no modelo validado da conta (R). A10 porta-luvas com a sequência completa (R).
- A11 pessoa e pote à vista com a sequência agachar → abrir o pote → despejar → pote no chão; nunca
  canela caindo do nada; despejo de no máximo 1 a 1,5 s (R; despejo longo: C, cortar).

**B. Áudio**
- ASMR alto e amplificado; riser uma vez e baixo; fingersnap na transição; Interstellar entrando depois
  do riser; música −11 dB e fundo ~−26 LUFS.
- Ambiente igual em todos os takes (take "seco" = regerar); sem áudio paralelo ou duplicado.

**C. Voz e fala**
- Mesma voz no vídeo inteiro (Hz ±12% + timbre) (R). Nunca pitch shift (R).
- Sotaque americano (R). Frase completa, sem corte antes da última palavra (R/C).
- Sem repetição; ordem e palavras iguais ao roteiro; nenhuma frase faltando.
- Pausas ≤ ~1,25 s. Primeira data = dia da postagem, com a mesma voz no take da data.
- Troca de trecho: comparar com o tom **local** da base em volta do corte, não com o perfil padrão.

**D. Imagem e cena**
- Rosto certo para a conta e tatuagens só do blueprint (R). Mesma roupa no vídeo inteiro (R).
- Carro sempre em movimento (R). Selfie em handheld (R). 1º quadro de cada bloco igual (C/R).
- Aparência de foto de celular, não hiper-real (C).

**E. Legenda, título e transições**
- Legenda na linha do olho, abaixo do rosto e nunca acima da linha de ~47% (C).
- Sombra, mesma fonte, "100%" num token (C). Headline no topo (~12%) sem cobrir a ação (C).
- Transição hook → fala com flash + fingersnap (C).

## Regra de corte (absoluta)
**Nenhum corte antes de a palavra terminar.** Vale para emenda de take, troca de trecho (início e fim),
virada hook → fala e corte de repetição. O ponto de corte fica no silêncio **depois** do fim real da
palavra: a voz já no nível do chiado, mais ~0,1 s. Antes de exportar, medir o envelope de áudio (janelas
de 20 ms) nos 0,3 s antes de cada corte; se a voz ainda está acima do chiado, recuar até o fim. Caso
que originou a regra: uma troca de datas cortou ~80 ms do fim de "anyone".

## Conferências que quase passaram
- **Cache de palavras do montar:** ao trocar um take mantendo o nome do arquivo, apagar a entrada dele
  no cache de transcrição, senão a montagem usa os tempos do take antigo (uma frase inteira sumiu).
- **Repetição:** o montar já tira frase repetida sozinho; corte manual por cima pode apagar a frase
  inteira. Montar primeiro sem corte manual e só cortar se a transcrição final ainda mostrar a repetição.
- **Whisper engole repetição no fim** ("seal… seal"): última palavra com mais de 0,6 s ou dois picos de
  energia = repetição.
- **Rosto da conta:** antes de montar e de postar, colocar lado a lado um quadro do hook, um de cada
  take e o blueprint da conta. Barba, cabelo, tatuagens e acessórios têm que bater (um vídeo de
  aquecimento saiu com o rosto de outro avatar porque a imagem de cena veio de outra pessoa).
- **Casos reprovados** são guardados (cópia 720p + motivo) para virar gabarito de teste do revisor.
