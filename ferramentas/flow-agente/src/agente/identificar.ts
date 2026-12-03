// Identifica cada vídeo pelo prompt que o Flow guardou no tile (spec 052, RF-08, plano A-8).
// Ideia adaptada do matchScenes do GTAI-1/flow-mcp (referencia/flow.ts): palavras próprias de cada bloco, sem as que
// quase todos compartilham. Diferença: na dúvida não dá nome (null = "a conferir"), porque nome errado é pior que nenhum.

export interface ChaveBloco {
  id: string;
  chave: string; // a fala (falas) ou o prompt da cena (hooks)
  variacoes: number;
}

const PARADAS = new Set(
  "the and with from into over under that this then than are was for her his its their onto next near across wide shot close scene image you your not but she him has have".split(" "),
);
const palavras = (t: string) => new Set(t.toLowerCase().match(/[a-z0-9']{3,}/g)?.filter((w) => !PARADAS.has(w)) ?? []);

const LIMIAR = 0.5; // fração das palavras próprias do bloco que precisa aparecer no prompt do tile
const FOLGA = 0.15; // se o 2º melhor bloco chega a essa distância do 1º, o tile é ambíguo

export function identificar(blocos: ChaveBloco[], prompts: string[]): (string | null)[] {
  const todos = blocos.map((b) => palavras(b.chave));
  const conta = new Map<string, number>();
  for (const ws of todos) for (const w of ws) conta.set(w, (conta.get(w) ?? 0) + 1);
  const comum = (w: string) => blocos.length > 2 && (conta.get(w) ?? 0) >= Math.max(2, Math.ceil(blocos.length * 0.6));
  const proprias = todos.map((ws) => {
    const own = new Set([...ws].filter((w) => !comum(w)));
    return own.size >= 3 ? own : ws;
  });

  const nota = prompts.map((p) => {
    const tem = palavras(p);
    return proprias.map((want) => (want.size ? [...want].filter((w) => tem.has(w)).length / want.size : 0));
  });

  const resultado: (string | null)[] = prompts.map(() => null);
  const vagas = blocos.map((b) => b.variacoes);
  const pares: { t: number; b: number; s: number }[] = [];
  nota.forEach((linha, t) => {
    const ordenadas = [...linha].sort((x, y) => y - x);
    const ambiguo = ordenadas.length > 1 && ordenadas[0] - ordenadas[1] < FOLGA;
    if (ambiguo) return; // fica null
    linha.forEach((s, b) => {
      if (s >= LIMIAR) pares.push({ t, b, s });
    });
  });
  pares.sort((x, y) => y.s - x.s);
  for (const { t, b } of pares) {
    if (resultado[t] !== null || vagas[b] <= 0) continue;
    resultado[t] = blocos[b].id;
    vagas[b]--;
  }
  return resultado;
}
