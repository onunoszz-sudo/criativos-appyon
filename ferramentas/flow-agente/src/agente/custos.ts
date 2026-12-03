// Tabela de custos do RF-06 (spec 052), conferida pela sessão principal em 30/11/2026 (testes/fixtures/origem_052-textos.md).
export const MODELOS = ["Omni 1.1 Flash", "Omni 1.2 Flash"] as const;
export type Modelo = (typeof MODELOS)[number];
export type Resolucao = "360p" | "720p";

const OMNI_11: Record<Resolucao, Record<number, number>> = {
  "720p": { 6: 10, 8: 12, 10: 15 },
  "360p": { 6: 5, 8: 6, 10: 7 },
};

// Custo esperado de UM vídeo. undefined = custo não confirmado: o driver não gera esse bloco.
// Omni 1.2: 3/s em 720p e 1/3 disso em 360p até 10 s. Acima de 10 s a regra "6/s" ainda é ambígua (só o excedente ou
// o vídeo todo), então fica sem custo até um cartão real confirmar.
export function custoEsperado(modelo: Modelo | string, resolucao: Resolucao | string, duracao_s: number): number | undefined {
  if (modelo === "Omni 1.1 Flash") return OMNI_11[resolucao as Resolucao]?.[duracao_s];
  if (modelo === "Omni 1.2 Flash") {
    if (!Number.isInteger(duracao_s) || duracao_s < 1 || duracao_s > 10) return undefined;
    if (resolucao === "720p") return 3 * duracao_s;
    if (resolucao === "360p") return duracao_s;
  }
  return undefined;
}
