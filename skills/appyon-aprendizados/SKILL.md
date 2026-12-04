---
name: appyon-aprendizados
description: Regras e moldes aprendidos na produção diária dos vídeos dos avatares da Appyon (Kyle, Mary, Zack 2, Wes, Ava, Cole 2) em nov–dez/2026 - trava de voz (Hz por avatar, ±12%), sotaque, ambiente e música (−11 dB, fundo −26 LUFS), as duas revisões antes de postar (revisar.py + robô revisor), base por conta e regra de repost, corte só depois da última palavra, datas da copy, legenda, pote hermético, tatuagens do blueprint, elemento americano no cenário, hook com cortes (sem acelerar ação), moldes validados (capacho → carro, bueiro à noite, churrasqueira + "proof the universe is listening"), copy C01, copys virais de 11/2026 (São Miguel, inicial do nome + 3 selos + 33 min, money wish), resultados dos testes de 24 h (taxa de pulo, conta × formato, porta-luvas, água da lua), fluxo do Agente do Flow e driver sem prints (aprovação por regras, falhas, grade virtual, recuperação) e conferência de take (frase exata, repetição no fim, sotaque, voz, segunda mão). Use em qualquer vídeo de avatar falando da Appyon, ao montar hook, ao gerar takes no Flow pelo Agente, ao conferir takes antes de montar, ou quando o usuário disser "faz o vídeo do bueiro", "formato da churrasqueira", "troca as datas", "confere os takes", "refaz o take".
---

# Aprendizados da produção (Appyon, nov–dez/2026)

Complementa `appyon-producao` (manual do Cérebro). Aqui fica o que foi aprendido fazendo os vídeos,
com o feedback do David. Em caso de conflito com o manual, vale a regra mais recente daqui e a
dúvida vai para o David.

## O que ler, e quando
| Arquivo | Quando |
|---|---|
| `regras.md` | sempre, antes de gerar ou montar qualquer vídeo |
| `formatos.md` | ao escolher ou montar um molde (hook + falas): capacho → carro, bueiro, churrasqueira, água da lua, capacho → picape, sopro na porta |
| `copys.md` | ao escrever ou trocar a fala (datas, C01, São Miguel, inicial do nome + 3 selos + 33 min, versão curta, money wish) |
| `resultados-testes.md` | ao decidir o que testar e como ler um teste de 24 h (régua, taxa de pulo, horários, o que os números mostraram) |
| `voz-e-audio.md` | ao gerar falas e montar: trava de voz, sotaque, ambiente, música e níveis |
| `hook-e-cena.md` | ao montar hook, pote, legenda, look de celular e cenário |
| `revisao.md` | antes de exportar: as duas revisões, o checklist e a regra de corte |
| `contas-e-bases.md` | ao escolher conta, base, avatar, data e horário; análise de 24 h; postagem |
| `ferramentas.md` | para usar os scripts (revisar, trocar trecho, cama contínua, headline, API de revisão) e os de `ferramentas/` |
| `flow-agente.md` | ao gerar imagens e takes no Flow pelo Agente e pelo driver (lotes, recuperação, lições) |
| `conferencia.md` | antes de montar: frase, repetição, sotaque, voz, mão, tatuagem |
| `estudo-de-formatos.md` | ao procurar formato novo no Instagram |
| `prompts/` | modelos de prompt (imagem base, hook, falas em 14 blocos) |
| `scripts/hook_cortes.py` | monta o hook por cortes (selfie → ação em 1,0x → flash) |
| `scripts/conferir_takes.py` | identifica o avatar do take, transcreve e compara com a copy |

## As regras que mais derrubaram vídeo
1. A **primeira data** da copy é o dia da postagem. Vídeo entregue com data passada: avisar na hora.
2. **Frase exata**: o texto de referência vem do roteiro/prompt, nunca da transcrição do take.
3. O Whisper **engole repetição** no fim do take ("seal... seal"): conferir a energia do áudio.
4. **Sotaque**: "ACCENT LOCK" americano no prompt; o usuário confirma de ouvido.
5. Selfie: o avatar se filma em **handheld** o vídeo inteiro; a mão do celular nunca aparece.
6. Ação importante (abrir o pote, despejar) em **1,0x**; encurtar só com corte.
7. Pote de canela é **sempre hermético** (vidro, trava de arame, borracha laranja).
8. **Tatuagens só do blueprint**; na troca de pessoa, apagar as da imagem de origem.
9. **Elemento americano** visível em todo cenário (bandeira, futebol americano, picape).
10. **Legenda** na linha do olhar, logo abaixo do rosto, nunca em cima dele.
11. **Nenhum corte antes de a palavra terminar** (emenda, troca de datas, virada do hook): cortar no
    silêncio depois do fim real da palavra.
12. **Mesma voz no vídeo inteiro**: medir Hz (±12%) e timbre por take; nunca corrigir tom por software.
13. **Base por conta**: não repostar o mesmo arquivo em outra conta; validado em outra conta = gerado
    do zero.
14. **Duas revisões** (`revisar.py` + robô revisor) antes de qualquer vídeo ir para a fila.
15. **Música Interstellar** em todo vídeo a −11 dB, fundo ~−26 LUFS; ruído de carro rebaixado antes de
    montar.
16. **Pré-hook com pessoa, pote e ação à vista** (agachar, abrir o pote, despejar em 1 a 1,5 s, deixar o
    pote no chão). Nunca canela caindo do nada: um hook assim fez ~1,3 mil views.
