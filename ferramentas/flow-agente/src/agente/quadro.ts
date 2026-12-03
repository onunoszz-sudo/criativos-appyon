// Identificação pelo primeiro quadro (01/12, lote H4A): o Agente reescreve o prompt antes de gerar e vários blocos
// podem ter a mesma fala, então o texto do tile não separa os blocos. O Omni começa o vídeo na imagem anexada:
// comparar o 1º quadro com o frame de cada bloco separa bem quando os frames são imagens diferentes.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const L = 36;
const A = 64;

// Miniatura 36×64 em cinza do 1º quadro (vídeo) ou da imagem. null se o ffmpeg falhar.
export function assinatura(arquivo: string): Float64Array | null {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", arquivo, "-frames:v", "1", "-vf", `scale=${L}:${A},format=gray`, "-f", "rawvideo", "-"], {
    maxBuffer: 1 << 20,
  });
  if (r.status !== 0 || !r.stdout || r.stdout.length !== L * A) return null;
  return Float64Array.from(r.stdout);
}

// Diferença média por pixel, de 0 (igual) a 255.
export function distancia(a: Float64Array, b: Float64Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

export const LIMITE = 30; // 1º quadro × frame do próprio bloco fica bem abaixo disso
export const FOLGA = 12; // o 2º mais parecido precisa estar ao menos isso mais longe

// Escolhe o bloco cujo frame mais se parece com o 1º quadro. null = sem certeza (fica a conferir).
export function escolherPorQuadro(sig: Float64Array, frames: { id: string; sig: Float64Array }[]): { id: string | null; d: number; d2: number } {
  const ds = frames.map((f) => ({ id: f.id, d: distancia(sig, f.sig) })).sort((x, y) => x.d - y.d);
  if (!ds.length) return { id: null, d: Infinity, d2: Infinity };
  const d2 = ds[1]?.d ?? Infinity;
  const ok = ds[0].d <= LIMITE && d2 - ds[0].d >= FOLGA;
  return { id: ok ? ds[0].id : null, d: ds[0].d, d2 };
}

// Blocos agrupados pelo arquivo de frame, na ordem do lote. Blocos com o mesmo frame não se separam por quadro:
// viram um grupo só (H4B, 01/12: hZZ41a e hZZ41b com img/h4_ZZ41.jpg).
export function agruparPorFrame(blocos: { id: string; frame: string }[]): { frame: string; ids: string[] }[] {
  const m = new Map<string, string[]>();
  for (const b of blocos) m.set(b.frame, [...(m.get(b.frame) ?? []), b.id]);
  return [...m].map(([frame, ids]) => ({ frame, ids }));
}

export interface GrupoQuadro {
  frame: string;
  ids: string[];
  sig: Float64Array;
}

// Os frames servem para identificar se todo bloco tem frame local e os frames diferentes são bem diferentes entre si.
// Falas com o mesmo frame não podem ser decididas pela ordem (cada uma diz um texto): aí volta o caminho pelo prompt.
export function gruposPorFrame(blocos: { id: string; frame: string; tipo?: string }[]): GrupoQuadro[] | null {
  if (!blocos.length || blocos.some((b) => b.frame.startsWith("asset:") || !existsSync(b.frame))) return null;
  const base = agruparPorFrame(blocos);
  if (base.some((g) => g.ids.length > 1 && g.ids.some((id) => blocos.find((b) => b.id === id)?.tipo === "fala"))) return null;
  const grupos = base.map((g) => ({ ...g, sig: assinatura(g.frame) }));
  if (grupos.some((g) => !g.sig)) return null;
  const ok = grupos as GrupoQuadro[];
  for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) if (distancia(ok[i].sig, ok[j].sig) < LIMITE + FOLGA) return null;
  return ok;
}
