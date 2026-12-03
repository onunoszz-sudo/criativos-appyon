// T06 — validação do lote.json (RF-02, RF-07).
import { test } from "node:test";
import assert from "node:assert/strict";
import { homedir } from "node:os";
import { join } from "node:path";
import { validarLote } from "../src/agente/lote.js";
import { loteExemplo } from "./exemplo.js";

test("lote válido: blocos herdam o padrão e o custo previsto soma a tabela", () => {
  const v = validarLote(loteExemplo());
  assert.equal(v.blocos.length, 5);
  const b01 = v.blocos.find((b) => b.id === "b01")!;
  assert.equal(b01.modelo, "Omni 1.1 Flash");
  assert.equal(b01.resolucao, "360p");
  assert.equal(b01.upscale, true);
  assert.equal(b01.duracao_s, 6);
  assert.equal(b01.custo, 5);
  // 5 + 7 + 5 (falas) + 5 + 5 (hooks de 6 s)
  assert.equal(v.custo_previsto, 27);
});

test("campo obrigatório faltando dá erro claro", () => {
  const l = loteExemplo();
  delete l.blocos[0].frame;
  assert.throws(() => validarLote(l), /b01|frame/);
});

test("fala sem o texto da fala é recusada (identificação precisa dela)", () => {
  const l = loteExemplo();
  delete l.blocos[1].fala;
  assert.throws(() => validarLote(l), /b02.*fala/);
});

test("hook sem par, ou com par que não aponta de volta, é recusado", () => {
  const l = loteExemplo();
  l.blocos[4].par = "hZ";
  assert.throws(() => validarLote(l), /par/);
  const l2 = loteExemplo();
  l2.blocos = l2.blocos.filter((b: any) => b.id !== "hB");
  assert.throws(() => validarLote(l2), /par/);
});

test("ids repetidos são recusados", () => {
  const l = loteExemplo();
  l.blocos[2].id = "b01";
  assert.throws(() => validarLote(l), /repetido/);
});

test("teto menor que o custo previsto é recusado antes de qualquer envio (RF-07)", () => {
  const l = loteExemplo();
  l.teto_creditos = 20;
  assert.throws(() => validarLote(l), /teto/);
});

test("duração sem custo conhecido é recusada", () => {
  const l = loteExemplo();
  l.blocos[0].duracao_s = 4;
  assert.throws(() => validarLote(l), /custo/);
});

test("upscale só a partir de 360p", () => {
  const l = loteExemplo();
  l.blocos[0].resolucao = "720p";
  assert.throws(() => validarLote(l), /upscale/);
  l.blocos[0].upscale = false;
  assert.doesNotThrow(() => validarLote(l));
});

test("pasta do lote dentro de ~/Downloads é recusada (CA-07)", () => {
  const l = loteExemplo();
  l.pasta = join(homedir(), "Downloads", "lote");
  assert.throws(() => validarLote(l), /Downloads/);
});

test("fala sem prompt comum nem prompt próprio é recusada", () => {
  const l = loteExemplo();
  delete l.prompt_comum;
  assert.throws(() => validarLote(l), /prompt/);
});
