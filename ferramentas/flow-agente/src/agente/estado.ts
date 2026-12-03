// Estado do lote em disco, gravado a cada passo (spec 052, RF-12, plano A-7). Permite retomar sem gerar de novo.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { LoteValidado } from "./lote.js";

export type Situacao = "pendente" | "enviado" | "aprovado" | "pronto" | "baixado" | "falhou" | "a_conferir";

const ORDEM: Record<Situacao, number> = { pendente: 0, enviado: 1, aprovado: 2, pronto: 3, baixado: 4, falhou: 9, a_conferir: 9 };

export interface EstadoBloco {
  id: string;
  situacao: Situacao;
  tiles: string[];
  arquivos: string[];
  prompt_no_tile: string | null;
  creditos_cotados: number | null;
  envio: string | null;
  aprovacao: string | null;
  pronto: string | null;
  baixado: string | null;
  motivo: string | null;
}

export interface Estado {
  lote: string;
  conta: string;
  inicio: string;
  atualizado: string;
  fim: string | null;
  saldo_antes: number | null;
  saldo_depois: number | null;
  creditos_previstos: number;
  tiles_antes: string[]; // tiles que já estavam no projeto antes do lote (nunca são deste lote)
  ancora?: string | null; // título do vídeo mais novo do projeto antes do 1º envio (null = não havia vídeo)
  blocos: Record<string, EstadoBloco>;
}

const ARQ = "estado.json";
const agora = () => new Date().toISOString();

export function carregarOuCriar(pasta: string, l: LoteValidado): Estado {
  const arq = join(pasta, ARQ);
  if (existsSync(arq)) {
    const e = JSON.parse(readFileSync(arq, "utf8")) as Estado;
    if (e.lote !== l.lote) throw new Error(`A pasta ${pasta} tem o estado do lote ${e.lote}, não do ${l.lote}. Use outra pasta.`);
    for (const b of l.blocos) e.blocos[b.id] ??= novoBloco(b.id);
    return e;
  }
  return novoEstado(l);
}

// Estado só em memória (ensaio) ou o ponto de partida de um lote novo.
export function novoEstado(l: LoteValidado): Estado {
  const t = agora();
  return {
    lote: l.lote,
    conta: l.conta,
    inicio: t,
    atualizado: t,
    fim: null,
    saldo_antes: null,
    saldo_depois: null,
    creditos_previstos: l.custo_previsto,
    tiles_antes: [],
    blocos: Object.fromEntries(l.blocos.map((b) => [b.id, novoBloco(b.id)])),
  };
}

const novoBloco = (id: string): EstadoBloco => ({
  id,
  situacao: "pendente",
  tiles: [],
  arquivos: [],
  prompt_no_tile: null,
  creditos_cotados: null,
  envio: null,
  aprovacao: null,
  pronto: null,
  baixado: null,
  motivo: null,
});

// Gravação atômica: escreve num .tmp e renomeia, para uma queda no meio nunca deixar o estado.json pela metade.
export function salvar(pasta: string, e: Estado): void {
  mkdirSync(pasta, { recursive: true });
  e.atualizado = agora();
  const arq = join(pasta, ARQ);
  writeFileSync(`${arq}.tmp`, JSON.stringify(e, null, 2));
  renameSync(`${arq}.tmp`, arq);
}

const CARIMBO: Partial<Record<Situacao, keyof EstadoBloco>> = { enviado: "envio", aprovado: "aprovacao", pronto: "pronto", baixado: "baixado" };

export function marcar(e: Estado, id: string, s: Situacao, extra: Partial<EstadoBloco> = {}): void {
  const b = e.blocos[id];
  if (!b) throw new Error(`Bloco desconhecido: ${id}`);
  const de = ORDEM[b.situacao];
  const para = ORDEM[s];
  if (para < 9 && para <= de && !(b.situacao === "falhou" && s === "pendente"))
    throw new Error(`${id}: não pode passar de "${b.situacao}" para "${s}"`);
  Object.assign(b, extra);
  b.situacao = s;
  const campo = CARIMBO[s];
  if (campo) (b as any)[campo] = agora();
}

// Na retomada, só vai de novo o que nunca foi enviado. "falhou" não volta sozinho (exige decisão).
export const paraEnviar = (e: Estado) => Object.values(e.blocos).filter((b) => b.situacao === "pendente").map((b) => b.id);
export const paraBaixar = (e: Estado) =>
  Object.values(e.blocos).filter((b) => b.situacao === "enviado" || b.situacao === "aprovado" || b.situacao === "pronto").map((b) => b.id);
