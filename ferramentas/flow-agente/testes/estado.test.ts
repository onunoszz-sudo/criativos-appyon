// T12 — estado do lote, retomada e manifest (RF-08, RF-12, RNF-06, CA-06).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { carregarOuCriar, marcar, salvar, paraEnviar, paraBaixar } from "../src/agente/estado.js";
import { montarManifesto } from "../src/agente/manifesto.js";
import { validarLote } from "../src/agente/lote.js";
import { loteExemplo } from "./exemplo.js";

const v = validarLote(loteExemplo());
const pasta = () => mkdtempSync(join(tmpdir(), "flow-agente-teste-"));

test("estado novo: todos os blocos pendentes", () => {
  const p = pasta();
  const e = carregarOuCriar(p, v);
  assert.deepEqual(paraEnviar(e), ["b01", "b02", "b03", "hA", "hB"]);
  assert.deepEqual(paraBaixar(e), []);
  rmSync(p, { recursive: true });
});

test("transições válidas avançam; voltar atrás é recusado", () => {
  const p = pasta();
  const e = carregarOuCriar(p, v);
  marcar(e, "b01", "enviado");
  marcar(e, "b01", "aprovado", { creditos_cotados: 5 });
  assert.throws(() => marcar(e, "b01", "enviado"), /b01/);
  marcar(e, "b01", "falhou", { motivo: "teste" });
  assert.equal(e.blocos.b01.situacao, "falhou");
  rmSync(p, { recursive: true });
});

test("o lote cai depois da aprovação do grupo 2: ao retomar, nada é reenviado e só baixa", () => {
  const p = pasta();
  const e = carregarOuCriar(p, v);
  for (const id of ["b01", "b02", "b03", "hA", "hB"]) {
    marcar(e, id, "enviado");
    marcar(e, id, "aprovado");
  }
  marcar(e, "b01", "pronto", { tiles: ["t1"] });
  marcar(e, "b01", "baixado", { arquivos: ["M224_b01.mp4"] });
  salvar(p, e);
  // processo "morre" aqui; nova chamada:
  const e2 = carregarOuCriar(p, v);
  assert.deepEqual(paraEnviar(e2), []);
  assert.deepEqual(paraBaixar(e2), ["b02", "b03", "hA", "hB"]);
  assert.equal(e2.blocos.b01.arquivos[0], "M224_b01.mp4");
  rmSync(p, { recursive: true });
});

test("gravação atômica: não sobra arquivo temporário", () => {
  const p = pasta();
  const e = carregarOuCriar(p, v);
  salvar(p, e);
  assert.ok(existsSync(join(p, "estado.json")));
  assert.ok(!existsSync(join(p, "estado.json.tmp")));
  rmSync(p, { recursive: true });
});

test("estado de outro lote na mesma pasta é recusado", () => {
  const p = pasta();
  salvar(p, carregarOuCriar(p, v));
  const outro = validarLote({ ...loteExemplo(), lote: "K99" });
  assert.throws(() => carregarOuCriar(p, outro), /K99|M224/);
  rmSync(p, { recursive: true });
});

test("manifest tem os campos do plano §6 por bloco e o saldo", () => {
  const p = pasta();
  const e = carregarOuCriar(p, v);
  e.saldo_antes = 100;
  marcar(e, "b01", "enviado");
  marcar(e, "b01", "aprovado", { creditos_cotados: 5 });
  marcar(e, "b01", "pronto", { tiles: ["t1"], prompt_no_tile: "...Keep your mouth shut..." });
  marcar(e, "b01", "baixado", { arquivos: [join(p, "M224_b01.mp4")] });
  const m = montarManifesto(v, e);
  const b = m.blocos.find((x) => x.id === "b01")!;
  for (const k of ["id", "arquivo", "fala", "prompt_no_tile", "modelo", "resolucao", "duracao_s", "variacoes", "upscale", "creditos_cotados", "envio", "aprovacao", "pronto", "baixado", "situacao"])
    assert.ok(k in b, k);
  assert.equal(m.saldo_antes, 100);
  assert.equal(m.lote, "M224");
  rmSync(p, { recursive: true });
});
