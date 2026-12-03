# Ferramentas da produção (nov–dez/2026)

O que cada script faz, quando usar e o que ele não faz. Os que não dependem de nada do projeto original
estão em `ferramentas/` na raiz deste repositório (Python 3, `ffmpeg`, `numpy`, `pillow`; `demucs`,
`faster-whisper` e `speechbrain` onde indicado). Os que dependem do `montar.py` completo da Appyon, do
contas ficam **só descritos** aqui. O driver do Flow está **em parte** em `ferramentas/flow-agente/` (só o código próprio; ver `flow-agente.md`).

## Visão rápida
| Etapa | Ferramenta | Está no repositório? |
|---|---|---|
| Gerar takes | driver do Agente do Flow (`flow-agente.md`) | em parte: `ferramentas/flow-agente/` (lógica, executor e CLI; falta a camada da página) |
| Medir/trocar o take | `conferir_sotaque.py`, `nivelar_lufs.py`, `amb.py` | sim |
| Montar | `montar.py` da Appyon (hook + falas + legenda + música) | descrito |
| Hook por cortes | `scripts/hook_cortes.py` | sim (já existia) |
| Trocar trecho (datas) | `trocar_trecho.py` + `cama_continua.py` | `cama_continua.py` sim; `trocar_trecho` descrito |
| Trocar headline | `trocar_headline.py` | sim |
| Revisar | `revisar.py`, `folhas_robo.py`, `look_celular.py`, robô revisor | sim (exceto o robô) |
| Revisão pela API | pasta `api/` (quadros, imagem de referência, gasto, fila) | descrito |
| Postar | GeeLark (post, story, speedtest) | descrito |

## Conferir take e áudio

### `conferir_sotaque.py` — trava de sotaque
`python conferir_sotaque.py take.mp4|pasta [--limiar 0.15]`. SpeechBrain CommonAccent (ECAPA, 16
sotaques; o modelo é baixado do Hugging Face na primeira execução para `ferramentas/modelos/`).
Passa quando o sotaque mais provável é `us` ou `canada` e P(us)+P(canada) ≥ 0,15. Calibrado com 18
takes julgados de ouvido (irlandeses 0,11–0,13 com top australiano/inglês/galês; americanos 0,17–0,18
com top `us`). **Não tem classe espanhol/latino**: nesse caso, ouvir o take.

### `nivelar_lufs.py` — mesmo volume em todos os takes
`python nivelar_lufs.py pasta_takes pasta_saida`. Mede o LUFS de cada `t*.mp4`, leva todos à mediana e
recodifica só o áudio (o vídeo é copiado). Take mais alto ou mais baixo soa como "voz que mudou".

### `amb.py` — baixar o ruído de carro dos takes
`python amb.py pasta_saida take1.mp4 take2.mp4 …`. O modelo de vídeo põe a estrada alta (fundo final
~−23 LUFS). O script separa voz e ambiente (`demucs`, 2 stems) e remixa o ambiente a no máximo **voz −
12 LU**, sem tocar na voz. Resultado: fundo ~−25 LUFS. Rodar **antes** de montar.

### `look_celular.py` — a imagem parece foto de celular?
`python -I look_celular.py imagem.jpg […]` (aceita `.mp4`: usa o quadro de 3 s). Reprova saturação > 55
(HSV médio) ou tom quente > 20 (R−B); avisa quando não há luz estourada (< 1% dos pixels ≥ 245).
Limites tirados de 10 fotos de referência de celular. Sempre conferir também no olho: fundo nítido,
pele com textura, ângulo de celular.

## Revisão

### `revisar.py` — a 1ª revisão
```
python revisar.py video.mp4 [--roteiro partes.json|txt] [--data 1] [--hz 115] [--hook 8]
                  [--blueprint foto.jpg] [--fundo -26] [--rapido] [--api --avatar X --conta Y]
```
Cria `_rev_<nome>/` ao lado do vídeo com `relatorio.md/.json` e três folhas de quadros. Mede:
- **técnico:** resolução, fps, duração, LUFS e true peak, quadros pretos e congelados;
- **texto:** transcrição (faster-whisper) contra o roteiro, palavra por palavra (ordinais "2nd" →
  "second", "gonna" → "going to", "100%" → "percent"); primeira data = dia da postagem (`--data`);
- **voz:** f0 mediano e por janela de 15 s (alerta se alguma sai > 12% da mediana ou > 10% de `--hz`);
- **sotaque** por janela de 15 s (usa `conferir_sotaque.py`);
- **pausas** (alerta > 1,6 s), música e fundo (alvo ~−26 LUFS);
- **folhas:** `folha_hook.jpg` (glitch), `folha_video.jpg` (legenda e cena) e `folha_rosto.jpg` (rosto ×
  blueprint) para o olho (ou o robô) conferir.
`--rapido` roda o demucs só em 30 s e pula o sotaque por janela (menos de 1 minuto). Take cru:
`--hook 0 --roteiro fala.txt` (o item música/fundo não vale para take solto).
`--api` manda a leitura das folhas para a API (ver abaixo); sem a pasta `api/`, sem chave ou sem crédito,
o item diz que "volta para a sessão" e o resto da revisão segue.

### `folhas_robo.py` — folhas extras para o revisor
`python folhas_robo.py video.mp4 --hook 6.0`: hook a **6 fps** (12 quadros por linha), virada hook → fala
a 8 fps, o vídeo a 1 fps em fatias de 30 s e o LUFS do ambiente a cada 10 s (se o `revisar.py` já
separou o `no_vocals`). A 6 fps o glitch de pote e objeto aparece; a 1 fps não.

### Robô revisor (agente)
Um agente só de revisão que abre as folhas e passa o checklist de `revisao.md`. Devolve APROVADO /
APROVADO COM CORREÇÕES / REPROVADO com achados por segundo. A definição dele é um arquivo `.md` de
agente com ferramentas só de leitura e escrita do relatório; o conteúdo é o checklist deste
repositório.

### Revisão pela API (`api/`, descrita)
Tudo em Python, sem a chave aparecer em código, log ou saída: ela vem só da variável de ambiente
`ANTHROPIC_API_KEY`, posta pelo dono do projeto.
- `quadros.py video.mp4 --blueprint foto --hook 6 [--avatar X --conta Y]`: monta as folhas (hook a 6
  fps, virada, fala a 1 fps, rosto grande) e pede ao modelo, com o checklist e um **schema JSON**
  fechado, um item por critério (`OK`, `ACHADO`, `NAO_DEU_PARA_VER`, `NA`) com segundo inicial/final,
  gravidade (R/C/O) e o que viu. Várias folhas em lote vão pela Batch API.
- `referencia.py imagem.jpg --blueprint foto --conta C`: confere a imagem de referência **antes** de
  subir no Flow (rosto e tatuagens × blueprint, avatar certo para a conta, elemento americano, "real,
  não hiper-real") e devolve `aprovar` sim/não.
- `gastos.py`: log JSONL de cada chamada (tokens, modelo, esforço, US$) e resumo do ciclo de cobrança.
  Teto de gasto por tarefa no ciclo e aviso antes de esgotá-lo (um aviso de cada tipo por ciclo).
- `fila.py`: pendências que a API não fez (sem chave, sem crédito, no teto). A sessão olha a fila ao
  começar. Código de saída **3** = API indisponível: a tarefa volta para a sessão, nada para.
- `comparar.py`: roda cada vídeo de um gabarito em cada modelo/esforço pela Batch API e pontua contra os
  defeitos conhecidos; o dono escolhe o modelo pela tabela. Ficou: Opus 5.5 com esforço baixo (pegou 4
  de 4 defeitos, ~US$ 0,10 por vídeo).
- `guardar_reprovado.py`: antes de corrigir um vídeo reprovado, guarda uma cópia 720p (~10–15 MB) e o
  caso entra no gabarito "a confirmar". Só guarda com ≥ 15 GB livres e até 40 casos.
Regra de projeto: **nunca lançar exceção para quem chamou**; todo erro vira um resultado de reserva e a
tarefa volta para a sessão.

## Edição

### `montar.py` (descrito)
Monta o vídeo final: hook + falas (take a take, cache de transcrição por arquivo), legenda de até 3
palavras com sombra, headline no topo, riser, fingersnap, música e flash. Pontos que mudaram no período:
- música a **−11 dB** (`MUSICA_GANHO_DB`), fundo alvo ~−26 LUFS; riser **uma vez**, no começo;
- **sem pré-hook** (`hook=nenhum`): riser a −9 dB, snap a −3 dB e punch-in de 1,12x por ~5 s;
- legenda na linha do olhar (`leg_y`, ≈ 0,485 com avatar sentado, nunca acima de 47% da altura);
- **corte só depois da última palavra**: o ponto de corte vem do envelope de áudio (janelas de 20 ms)
  mais ~0,1 s de chiado; repetições de frase saem na própria montagem;
- junta tokens que o Whisper separa ("2 2 2" → "222");
- **cache de palavras** (`palavras.json`): trocou o take mantendo o nome do arquivo? Apagar a entrada.

### `scripts/hook_cortes.py`
Hook por cortes: `python hook_cortes.py bruto.mp4 saida.mp4 "0.30-1.50@1.2" "3.00-3.80@1.0"`. Cada
trecho vira um segmento 24 fps 720x1280, o último termina com fade para branco (flash). Ação importante
em `@1.0`; só deslocamento acelera. Variantes usadas em produção (descritas): a mesma ideia com trechos
de **vários arquivos** (`arquivo|ini|fim|dB`) e um 5º campo de **recorte** `w:h:x:y` para o close que
tira a boca do pote do quadro (hook H4), mais o encaixe da música no ponto da base.

### Trocar trecho (datas) — `trocar_trecho.py` (descrito) + `cama_continua.py`
Para o repost com troca das datas (só a fala do take 1 muda):
1. `trocar_trecho.py original.mp4 ini fim take_novo.mp4 saida.mp4 --leg-y 0.67 --texto "roteiro"`:
   mantém o original **intacto** fora do trecho [ini, fim], recorta o take novo do início até o fim real
   da fala + 0,30 s, desenha a legenda no mesmo estilo e iguala o volume ao do trecho, com fade de 60 ms
   nas junções (reencoda todos os pedaços nos mesmos parâmetros e concatena). A flag `--cama-original`
   **estica** a música do trecho antigo; não usar com takes mais de ~20% mais longos (o ritmo quebra).
2. `cama_continua.py original.mp4 montado.mp4 take.mp4 ini fim dur_novo saida.mp4`: refaz só o áudio do
   vídeo já montado. Separa voz e música do original inteiro (demucs), usa a voz do original antes e
   depois do trecho, a **voz nova** (nivelada pela voz antiga) no trecho, e deixa a música **contínua**
   do início ao fim, sem corte nem esticamento (o fim da música é completado repetindo o final com
   crossfade). A imagem não é tocada.
3. Conferir: nenhum corte antes de a palavra terminar (envelope nos 0,3 s antes de cada corte); o tom
   **local** da base em volta do corte (não o perfil padrão); a legenda velha das datas some antes do
   fim do corte.
Quadro inicial do take novo = quadro original com **só a faixa da legenda limpa** (o gerador de imagem
"desespelha" placas e textos).

### `trocar_headline.py` — testar outra headline sem regerar
`python trocar_headline.py base.mp4 titulo.png x0 y0 x1 y1 fim saida.mp4`. Apaga a headline velha com
`removelogo` (máscara = pixels brancos constantes em 5 quadros, dilatada para pegar o contorno preto;
com desfoque sobrava contorno cinza) e põe a nova centrada na mesma altura. O áudio é copiado.

## Postar (descrito)
Scripts próprios sobre os celulares em nuvem (GeeLark): `post.py` (Reel, com legenda, crosspost,
rótulo de IA e apagar os prints do celular), `story.py` (imagem + texto gravado + figurinha de link),
`speedtest.py` (upload do celular depois de trocar proxy; meta ≥ 5 Mbps). Regras de uso em
`contas-e-bases.md`. Cada um liga o celular, faz uma coisa, confere e desliga: nunca deixar ligado.

## Navegador econômico (spec 058)
Antes de operar um site: ler como texto (`find` → `read_page` interativo → `get_page_text` com limite)
e tirar print só quando o visual importa (imagem gerada, rosto, erro que o texto não explica) ou em
dúvida. Print custa ~1.000–1.500 tokens e se repete a cada resposta. Em lote, nenhuma captura entre
passos de rotina. Mesma sequência 3 vezes por dia = candidata a script.
