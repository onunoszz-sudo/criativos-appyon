// Monta as mensagens ao Agente do Flow (spec 052, RF-03/04/05), no formato que a sessão principal usa e que funciona
// (testes/fixtures/pedido_3_falas.txt, pedido_hook.txt, pedido_continuacao.txt). Sem acentos, como nos originais.
import type { BlocoEfetivo, LoteValidado } from "./lote.js";

export interface Envio {
  tipo: "fala" | "hook";
  blocos: BlocoEfetivo[];
  frames: string[]; // imagens a anexar, na ordem
  continuacao?: boolean; // depois de uma recusa por saldo: pede o bloco na mesma conversa, sem anexar de novo
}

const MAX_FALAS = 3; // rotina-postagem-diaria: lotes de até 3

// "b07" -> "7"; outros ids ficam como estão. É o número que o Agente usa ("Bloco 7") nas opções de recusa.
export const rotulo = (id: string) => (/^b(\d+)$/.test(id) ? String(Number(id.slice(1))) : id);

const mesmaConfig = (a: BlocoEfetivo, b: BlocoEfetivo) =>
  a.frame === b.frame && a.modelo === b.modelo && a.resolucao === b.resolucao && a.variacoes === b.variacoes && (a.prompt ?? "") === (b.prompt ?? "");

export function agruparEnvios(l: LoteValidado): Envio[] {
  const envios: Envio[] = [];
  const feitos = new Set<string>();
  let atual: Envio | null = null;
  for (const b of l.blocos) {
    if (feitos.has(b.id)) continue;
    if (b.tipo === "hook") {
      atual = null;
      const par = l.blocos.find((x) => x.id === b.par)!;
      envios.push({ tipo: "hook", blocos: [b, par], frames: [b.frame, par.frame] });
      feitos.add(b.id).add(par.id);
      continue;
    }
    if (atual && atual.blocos.length < MAX_FALAS && mesmaConfig(atual.blocos[0], b)) atual.blocos.push(b);
    else {
      atual = { tipo: "fala", blocos: [b], frames: [b.frame] };
      envios.push(atual);
    }
    feitos.add(b.id);
  }
  return envios;
}

const respostas = (v: number) => (v === 1 ? "1 resposta cada" : `${v} respostas cada`);
const config = (b: BlocoEfetivo) => `${b.modelo}, 9:16, resolucao ${b.resolucao}`;

export function montarPedido(e: Envio, l: LoteValidado): string {
  const b0 = e.blocos[0];
  if (e.tipo === "hook") {
    const [a, b] = e.blocos;
    const dur = a.duracao_s === b.duracao_s ? `${a.duracao_s} segundos cada` : `VIDEO A com ${a.duracao_s} segundos e VIDEO B com ${b.duracao_s} segundos`;
    return (
      `Novo pedido, separado dos anteriores. Estao anexadas 2 imagens. Gere 2 videos SEPARADOS: ${config(a)}, ${dur}, ${respostas(a.variacoes)}, NUNCA 4 segundos. ` +
      `VIDEO A: frame inicial = ${a.descricao_frame}. Prompt: ${a.prompt} ` +
      `VIDEO B: frame inicial = ${b.descricao_frame}. Prompt: ${b.prompt}`
    );
  }
  const n = e.blocos.length;
  const prompt = b0.prompt ?? l.prompt_comum!;
  const blocos = e.blocos.map((b) => `BLOCO ${rotulo(b.id)}: ${b.duracao_s} segundos. SPOKEN DIALOGUE: "${b.fala}".`).join(" ");
  return (
    `IMPORTANTE: o frame inicial de todos os videos deste pedido e SOMENTE a imagem anexada nesta mensagem (${b0.descricao_frame}). ` +
    `Nao use nenhuma outra imagem do projeto. Novo pedido, separado dos anteriores: gere ${n} video${n > 1 ? "s" : ""} SEPARADOS, um por bloco, ` +
    `todos com a imagem anexada como FRAME INICIAL. ${config(b0)}, ${respostas(b0.variacoes)}, duracao = a do bloco, NUNCA 4 segundos. ` +
    `PROMPT DE CADA BLOCO (igual em todos, so muda a fala e a duracao): ${prompt} ` +
    `AGORA gere SOMENTE os BLOCOS listados. ${blocos}`
  );
}

// Depois de uma recusa por saldo em que o driver escolheu gerar só um bloco: pede os seguintes na mesma conversa.
export function montarContinuacao(blocos: BlocoEfetivo[], _l: LoteValidado): string {
  const b0 = blocos[0];
  const nomes = blocos.map((b) => `BLOCO ${rotulo(b.id)}`);
  const lista = nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(", ")} e o ${nomes[nomes.length - 1]}`;
  const duracoes = blocos.map((b) => `Bloco ${rotulo(b.id)} com ${b.duracao_s} segundos`).join(" e ");
  return (
    `Agora gere tambem o ${lista} (${blocos.length} video${blocos.length > 1 ? "s separados" : ""}), com o MESMO frame inicial ` +
    `(a imagem anexada no pedido anterior) e o MESMO prompt do pedido anterior, ${b0.modelo}, 9:16, ${b0.resolucao}: ${duracoes}. ` +
    `Os SPOKEN DIALOGUE sao: ${blocos.map((b) => `Bloco ${rotulo(b.id)}: "${b.fala}"`).join(" ")}`
  );
}
