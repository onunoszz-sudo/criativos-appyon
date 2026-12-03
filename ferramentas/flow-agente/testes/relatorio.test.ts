// T14 — relatório em texto e códigos de saída (RF-11).
import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarRelatorio, codigoSaida } from "../src/agente/relatorio.js";
import type { Manifesto } from "../src/agente/manifesto.js";

const m = (situacoes: string[]): Manifesto => ({
  lote: "M224",
  conta: "conta1",
  inicio: "2026-12-01T10:00:00.000Z",
  fim: "2026-12-01T10:20:00.000Z",
  saldo_antes: 100,
  saldo_depois: 83,
  creditos_previstos: 17,
  blocos: situacoes.map((s, i) => ({
    id: `b0${i + 1}`,
    arquivo: s === "baixado" ? `C:/x/M224_b0${i + 1}.mp4` : null,
    fala: "fala",
    prompt_no_tile: null,
    modelo: "Omni 1.1 Flash",
    resolucao: "360p",
    duracao_s: 6,
    variacoes: 1,
    upscale: true,
    creditos_cotados: 5,
    envio: "2026-12-01T10:00:10.000Z",
    aprovacao: "2026-12-01T10:00:40.000Z",
    pronto: s === "baixado" ? "2026-12-01T10:05:00.000Z" : null,
    baixado: s === "baixado" ? "2026-12-01T10:06:00.000Z" : null,
    situacao: s as any,
    motivo: s === "falhou" ? "cotação reprovada: custo menor" : null,
  })),
});

test("uma linha por bloco e os totais", () => {
  const r = gerarRelatorio(m(["baixado", "baixado", "falhou"]));
  assert.match(r, /b01 .*baixado/);
  assert.match(r, /b03 .*falhou.*custo menor/);
  assert.match(r, /2 de 3 baixados/);
  assert.match(r, /créditos: 100 → 83 \(gastou 17\)/);
  assert.match(r, /20 min/);
});

test("códigos de saída: 0 ok, 1 bloco falho, 2 saldo/teto/cotação, 3 parada de segurança", () => {
  assert.equal(codigoSaida(m(["baixado", "baixado"])), 0);
  assert.equal(codigoSaida(m(["baixado", "falhou"])), 1);
  assert.equal(codigoSaida(m(["baixado", "a_conferir"])), 1);
  assert.equal(codigoSaida(m(["pendente"]), { tipo: "saldo" }), 2);
  assert.equal(codigoSaida(m(["pendente"]), { tipo: "atividade_incomum" }), 3);
});

test("parada de segurança aparece no relatório com o print", () => {
  const r = gerarRelatorio(m(["aprovado"]), { tipo: "captcha", detalhe: "I'm not a robot", print: "C:/x/parada.png" });
  assert.match(r, /PARADA DE SEGURANÇA: captcha/);
  assert.match(r, /parada\.png/);
});
