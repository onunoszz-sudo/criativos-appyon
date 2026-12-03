// T07 — tabela de custos do RF-06 (spec 052).
import { test } from "node:test";
import assert from "node:assert/strict";
import { custoEsperado } from "../src/agente/custos.js";

test("Omni 1.1 em 360p: 6/8/10 s = 5/6/7", () => {
  assert.equal(custoEsperado("Omni 1.1 Flash", "360p", 6), 5);
  assert.equal(custoEsperado("Omni 1.1 Flash", "360p", 8), 6);
  assert.equal(custoEsperado("Omni 1.1 Flash", "360p", 10), 7);
});

test("Omni 1.1 em 720p: 6/8/10 s = 10/12/15", () => {
  assert.equal(custoEsperado("Omni 1.1 Flash", "720p", 6), 10);
  assert.equal(custoEsperado("Omni 1.1 Flash", "720p", 8), 12);
  assert.equal(custoEsperado("Omni 1.1 Flash", "720p", 10), 15);
});

test("Omni 1.1 com duração fora da tabela não tem custo conhecido", () => {
  assert.equal(custoEsperado("Omni 1.1 Flash", "360p", 4), undefined);
  assert.equal(custoEsperado("Omni 1.1 Flash", "720p", 12), undefined);
});

test("Omni 1.2 até 10 s: 3/s em 720p e 1/s em 360p (1/3)", () => {
  assert.equal(custoEsperado("Omni 1.2 Flash", "720p", 8), 24);
  assert.equal(custoEsperado("Omni 1.2 Flash", "720p", 10), 30);
  assert.equal(custoEsperado("Omni 1.2 Flash", "360p", 6), 6);
  assert.equal(custoEsperado("Omni 1.2 Flash", "360p", 10), 10);
});

test("Omni 1.2 acima de 10 s fica sem custo até ser confirmado (6/s ambíguo)", () => {
  assert.equal(custoEsperado("Omni 1.2 Flash", "720p", 12), undefined);
});
