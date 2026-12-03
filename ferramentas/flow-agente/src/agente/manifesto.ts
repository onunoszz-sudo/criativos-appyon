// manifest.json do lote (spec 052, RF-08 e RNF-06; plano §6).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Estado, Situacao } from "./estado.js";
import type { LoteValidado } from "./lote.js";

export interface ItemManifesto {
  id: string;
  arquivo: string | null;
  fala: string | null;
  prompt_no_tile: string | null;
  modelo: string;
  resolucao: string;
  duracao_s: number;
  variacoes: number;
  upscale: boolean;
  creditos_cotados: number | null;
  envio: string | null;
  aprovacao: string | null;
  pronto: string | null;
  baixado: string | null;
  situacao: Situacao;
  motivo: string | null;
  arquivos_extras?: string[]; // variações além da 1ª
}

export interface Manifesto {
  lote: string;
  conta: string;
  inicio: string;
  fim: string | null;
  saldo_antes: number | null;
  saldo_depois: number | null;
  creditos_previstos: number;
  blocos: ItemManifesto[];
}

export function montarManifesto(l: LoteValidado, e: Estado): Manifesto {
  return {
    lote: l.lote,
    conta: l.conta,
    inicio: e.inicio,
    fim: e.fim,
    saldo_antes: e.saldo_antes,
    saldo_depois: e.saldo_depois,
    creditos_previstos: l.custo_previsto,
    blocos: l.blocos.map((b) => {
      const s = e.blocos[b.id];
      return {
        id: b.id,
        arquivo: s.arquivos[0] ?? null,
        ...(s.arquivos.length > 1 ? { arquivos_extras: s.arquivos.slice(1) } : {}),
        fala: b.fala ?? null,
        prompt_no_tile: s.prompt_no_tile,
        modelo: b.modelo,
        resolucao: b.resolucao,
        duracao_s: b.duracao_s,
        variacoes: b.variacoes,
        upscale: b.upscale,
        creditos_cotados: s.creditos_cotados,
        envio: s.envio,
        aprovacao: s.aprovacao,
        pronto: s.pronto,
        baixado: s.baixado,
        situacao: s.situacao,
        motivo: s.motivo,
      };
    }),
  };
}

export function gravarManifesto(pasta: string, m: Manifesto): string {
  const arq = join(pasta, "manifest.json");
  writeFileSync(arq, JSON.stringify(m, null, 2));
  return arq;
}
