// Entrada do driver: lote.json (spec 052, RF-02 e RF-07; plano §6).
import { homedir } from "node:os";
import { resolve, sep } from "node:path";
import { z } from "zod";
import { MODELOS, custoEsperado, type Modelo, type Resolucao } from "./custos.js";

const Config = z.object({
  modelo: z.enum(MODELOS),
  resolucao: z.enum(["360p", "720p"]),
  duracao_s: z.number().int().min(3).max(15),
  variacoes: z.number().int().min(1).max(4),
  upscale: z.boolean(),
});

const Id = z.string().regex(/^[A-Za-z0-9_-]+$/, "use só letras, números, _ e -");

const Bloco = Config.partial().extend({
  id: Id,
  tipo: z.enum(["fala", "hook"]),
  frame: z.string().min(1), // "asset:<título no projeto>" ou caminho de arquivo local
  descricao_frame: z.string().min(1), // como o pedido descreve a imagem anexada
  fala: z.string().min(1).optional(),
  prompt: z.string().min(1).optional(),
  par: Id.optional(),
});

const Lote = z.object({
  lote: Id,
  conta: z.string().min(1),
  projeto: z.string().url(),
  pasta: z.string().min(1),
  teto_creditos: z.number().positive(),
  prompt_comum: z.string().min(1).optional(),
  padrao: Config,
  blocos: z.array(Bloco).min(1),
});

export type LoteEntrada = z.infer<typeof Lote>;

export interface BlocoEfetivo {
  id: string;
  tipo: "fala" | "hook";
  frame: string;
  descricao_frame: string;
  fala?: string;
  prompt?: string; // prompt próprio do bloco; nas falas, quando não há, vale o prompt_comum do lote
  par?: string;
  modelo: Modelo;
  resolucao: Resolucao;
  duracao_s: number;
  variacoes: number;
  upscale: boolean;
  custo: number; // custo de UM vídeo pela tabela
}

export interface LoteValidado {
  lote: string;
  conta: string;
  projeto: string;
  pasta: string;
  teto_creditos: number;
  prompt_comum?: string;
  blocos: BlocoEfetivo[];
  custo_previsto: number; // soma de custo × variações
}

export class ErroLote extends Error {}

export function validarLote(json: unknown): LoteValidado {
  const r = Lote.safeParse(json);
  if (!r.success) {
    const problemas = r.error.issues.map((i) => {
      const caminho = i.path.map(String);
      const bi = caminho[0] === "blocos" ? Number(caminho[1]) : NaN;
      const quem = !Number.isNaN(bi) ? `bloco ${(json as any)?.blocos?.[bi]?.id ?? `#${bi + 1}`}` : caminho.join(".");
      return `${quem}: ${caminho.slice(Number.isNaN(bi) ? 0 : 2).join(".") || "campo"} — ${i.message}`;
    });
    throw new ErroLote(`lote.json inválido:\n- ${problemas.join("\n- ")}`);
  }
  const l = r.data;
  const erros: string[] = [];

  const pasta = resolve(l.pasta);
  const downloads = resolve(homedir(), "Downloads");
  if (pasta.toLowerCase() === downloads.toLowerCase() || pasta.toLowerCase().startsWith((downloads + sep).toLowerCase()))
    erros.push(`a pasta do lote não pode ficar dentro de ${downloads} (Downloads do usuário)`);

  const vistos = new Set<string>();
  for (const b of l.blocos) {
    if (vistos.has(b.id)) erros.push(`id repetido: ${b.id}`);
    vistos.add(b.id);
  }

  const blocos: BlocoEfetivo[] = l.blocos.map((b) => {
    const e = {
      id: b.id,
      tipo: b.tipo,
      frame: b.frame,
      descricao_frame: b.descricao_frame,
      fala: b.fala,
      prompt: b.prompt,
      par: b.par,
      modelo: b.modelo ?? l.padrao.modelo,
      resolucao: b.resolucao ?? l.padrao.resolucao,
      duracao_s: b.duracao_s ?? l.padrao.duracao_s,
      variacoes: b.variacoes ?? l.padrao.variacoes,
      upscale: b.upscale ?? l.padrao.upscale,
      custo: 0,
    } as BlocoEfetivo;
    const c = custoEsperado(e.modelo, e.resolucao, e.duracao_s);
    if (c === undefined) erros.push(`${e.id}: sem custo conhecido para ${e.modelo} ${e.resolucao} ${e.duracao_s} s (tabela do RF-06)`);
    else e.custo = c;
    if (e.upscale && e.resolucao !== "360p") erros.push(`${e.id}: upscale só é usado em bloco de 360p (720p vai direto, sem upscale)`);
    if (e.tipo === "fala") {
      if (!e.fala) erros.push(`${e.id}: bloco de fala sem o texto da fala (a identificação do vídeo depende dela)`);
      if (!e.prompt && !l.prompt_comum) erros.push(`${e.id}: sem prompt próprio e o lote não tem prompt_comum`);
    } else {
      if (!e.prompt) erros.push(`${e.id}: hook sem prompt`);
      if (!e.par) erros.push(`${e.id}: hook sem par (hA/hB vão juntos numa mensagem)`);
    }
    return e;
  });

  const porId = new Map(blocos.map((b) => [b.id, b]));
  for (const b of blocos.filter((x) => x.tipo === "hook" && x.par)) {
    const p = porId.get(b.par!);
    if (!p || p.tipo !== "hook" || p.par !== b.id) erros.push(`${b.id}: o par "${b.par}" não existe ou não aponta de volta para ${b.id}`);
    else if (p.modelo !== b.modelo || p.resolucao !== b.resolucao || p.variacoes !== b.variacoes)
      erros.push(`${b.id}: o par de hook precisa do mesmo modelo, resolução e variações (vão na mesma mensagem)`);
  }

  const custo_previsto = blocos.reduce((s, b) => s + b.custo * b.variacoes, 0);
  if (!erros.length && custo_previsto > l.teto_creditos)
    erros.push(`custo previsto do lote (${custo_previsto}) passa do teto (${l.teto_creditos})`);

  if (erros.length) throw new ErroLote(`lote.json recusado:\n- ${erros.join("\n- ")}`);
  return { lote: l.lote, conta: l.conta, projeto: l.projeto, pasta, teto_creditos: l.teto_creditos, prompt_comum: l.prompt_comum, blocos, custo_previsto };
}
