// Relatório em texto e códigos de saída (spec 052, RF-11; plano §4).
import type { Manifesto } from "./manifesto.js";

export interface Parada {
  tipo: string; // "saldo" | "teto" | "cotacao" | tipos da sentinela | "tela_desconhecida"
  detalhe?: string;
  print?: string;
}

const PARADAS_DE_GASTO = new Set(["saldo", "teto", "cotacao"]);

// 0 = tudo ok; 1 = algum bloco falhou ou ficou a conferir; 2 = parou por saldo, teto ou cotação; 3 = parada de segurança.
export function codigoSaida(m: Manifesto, parada?: Parada): number {
  if (parada) return PARADAS_DE_GASTO.has(parada.tipo) ? 2 : 3;
  return m.blocos.every((b) => b.situacao === "baixado") ? 0 : 1;
}

const hora = (iso: string | null) => (iso ? iso.slice(11, 19) : "--:--:--");
const minutos = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 60_000);

export function gerarRelatorio(m: Manifesto, parada?: Parada): string {
  const linhas: string[] = [];
  linhas.push(`Lote ${m.lote} (conta ${m.conta})`);
  if (parada) {
    linhas.push(`PARADA DE SEGURANÇA: ${parada.tipo}${parada.detalhe ? ` — ${parada.detalhe}` : ""}`.replace("SEGURANÇA", PARADAS_DE_GASTO.has(parada.tipo) ? "SEM GASTO" : "SEGURANÇA"));
    if (parada.print) linhas.push(`print: ${parada.print}`);
  }
  for (const b of m.blocos) {
    const t = `envio ${hora(b.envio)} aprov ${hora(b.aprovacao)} pronto ${hora(b.pronto)} baixado ${hora(b.baixado)}`;
    const extra = b.situacao === "baixado" ? b.arquivo : b.motivo ?? "";
    linhas.push(`${b.id} ${b.situacao} | ${b.creditos_cotados ?? "-"} cr | ${t} | ${extra}`);
  }
  const ok = m.blocos.filter((b) => b.situacao === "baixado").length;
  linhas.push(`${ok} de ${m.blocos.length} baixados`);
  if (m.saldo_antes !== null && m.saldo_depois !== null)
    linhas.push(`créditos: ${m.saldo_antes} → ${m.saldo_depois} (gastou ${m.saldo_antes - m.saldo_depois}) — previsto ${m.creditos_previstos}`);
  if (m.fim) linhas.push(`tempo do lote: ${minutos(m.inicio, m.fim)} min`);
  return linhas.join("\n");
}
