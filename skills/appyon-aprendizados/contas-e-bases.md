# Contas, bases, datas e avatares (nov–dez/2026)

## Base por conta (regra absoluta desde 30/11)
- **Cada conta tem os próprios vídeos base.** Não repostar a mesma base em outra conta.
- A conta onde o vídeo **nasceu** fica com a base e pode repostá-lo com troca de datas.
- Para usar um formato validado em outra conta, **gerar tudo do zero para ela**: imagens, pré-hook,
  falas e montagem. Pode ser o mesmo formato, não o mesmo arquivo. O vídeo novo vira a base daquela
  conta, e os reposts dela partem dele, nunca do arquivo de outra conta.
- Vale para qualquer avatar, mesmo quando duas contas usam o mesmo.
- **Por quê:** uma conta que recebia reposts de vídeos que já tinham rodado em outra fez ~150 views por
  post, contra 1,3–1,5 mil com vídeos gerados para ela, com o status da conta limpo.
- **Aquecimento do zero:** vídeo de conta em aquecimento também é gerado do zero (pré-hook e fala),
  nunca com trecho de vídeo de conta principal; a base de aquecimento só serve para aquecimento e a
  base principal só para a principal.
- Antes de mandar qualquer vídeo para a fila, conferir onde a base dele já saiu.
- O mesmo validado só volta à mesma conta depois de **2 dias**; contas do mesmo avatar recebem vídeos
  diferentes.

## Datas da copy
- A **primeira data falada é o dia da postagem** (postar no dia 2 → "December 2nd, 3rd, or 4th").
- Toda entrega ou reenvio compara com o dia de hoje; data passada = avisar na mesma mensagem e esperar
  a decisão. Não trocar por conta própria.
- Trocar a data num vídeo pronto = regerar **só o take 1** e remontar (com a regra de corte e a música
  contínua, ver `voz-e-audio.md` e `ferramentas.md`).
- No prompt, por extenso; na legenda, "2nd, 3rd, or 4th".

## Avatares atuais
- Só se produz com os avatares liberados: Kyle, Mary, Zack 2, Wes, Ava e Cole 2. Avatar antigo
  descartado (Zack antigo, Michael, Russel, Cole 1) **não sobe como está**: o validado dele é
  refeito com o avatar atual da conta, mesma cena, pré-hook e roupa.
- **Avatar novo:** cabelo preto/escuro e rosto de americano; nunca loiro (sem sucesso até hoje).
- Para refazer um blueprint com outro rosto, **anexar só a foto nova** e descrever o layout das 8
  vistas por texto: com o blueprint antigo anexado, o modelo copia o rosto velho.
- **Avatar certo na conta:** o mapa conta → avatar é conferido antes de montar e antes de postar. Toda
  imagem de cena nasce do blueprint do avatar da conta, nunca de um quadro de outro avatar.
- Tatuagens: só as do blueprint de cada avatar.

## Rotina diária (spec 040)
- **Contas principais:** 2 vídeos validados (madrugada) + 2 testes (manhã e tarde) por dia. Testes mudam
  **uma variável** por vez (pode ser só o gancho falado). Se o horário de teste passa sem post,
  antecipar, não deixar cair.
- **Contas em aquecimento:** 2 vídeos por dia por conta, sempre depois das contas de venda
  (que têm prioridade). Cada uma recebe a copy de aquecimento; depois entra na rotina das principais.
- Fluxo: vídeo aprovado → pasta do avatar → planilha de controle → pedido à sessão de postagem com
  arquivo, conta, legenda, horário e 1ª data.

## Análise de 24 h dos testes
- Controle de horário de **todos** os posts; os testes são lidos 24 h depois.
- Régua do dono do projeto (views em 24 h): **até 3 mil** = descartar; **10–15 mil ou mais** = não deu
  errado, ajustar elementos para melhorar; entre 3 e 10 mil = mostrar os dados e deixá-lo decidir.
- Régua de diagnóstico de conta: **0–10 views por post = conta marcada (shadowban)**; **100–200 views =
  conta "travada para engatar"**, não marcada. Um post isolado com 0–1 view numa conta que faz ~120
  aponta trava **do vídeo** (cópia reconhecida), não da conta.
- Conta em teste final: 4 formatos validados feitos do zero + o último teste decidem a conta: todos
  com ≤ 3 mil = parar a produção para ela; algum com ≥ 10 mil = aquele formato vira a base.

## Postagem (resumo operacional)
- Celulares na nuvem são cobrados por minuto: **um celular por vez**, ligar perto da hora, dar o Share
  assim que estiver pronto, conferir o post na grade e desligar. Horário exato importa menos que
  minutos gastos.
- Desligar só com a fila de envio do Instagram vazia e o contador de posts subido (desligar no meio do
  envio gerou posts duplicados). Nunca dar Share de novo em vídeo que ainda está na fila.
- Prints tirados no celular são apagados antes de desligar.
- Crosspost para o Facebook ligado onde existir; rótulo de IA ligado; folha de áudio/tradução da Meta
  AI sempre desligada ("Turn off and share").
- Proxy com upload lento (~0,7 Mbps) leva um post a 15–30 min: medir o upload do celular depois de
  qualquer troca de proxy (meta ≥ 5 Mbps). Depois de trocar o IP, esperar antes de entrar no celular.
- Conta com restrição de mensagens ou de links: checar o *Account Status* antes de ligar automação de DM.
- Stories com link: a imagem vem do Flow (foto de selfie real, olhando para a câmera, rosto no terço
  de cima, fundo simples), o texto é gravado na imagem e a figurinha de link entra de verdade, **nunca
  sobre o rosto**. Onde o Instagram não deixa inserir link, o story leva "Link in BIO". Conta que
  já roda venda nunca fica sem story no ar.
