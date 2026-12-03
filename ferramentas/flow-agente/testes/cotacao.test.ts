// T09 — regras do aprovador (RF-06, RF-07, CA-03).
import { test } from "node:test";
import assert from "node:assert/strict";
import { avaliarCotacao } from "../src/agente/cotacao.js";

const pedidos = [
  { id: "b01", custo: 5, variacoes: 1 },
  { id: "b02", custo: 7, variacoes: 1 },
  { id: "b03", custo: 5, variacoes: 1 },
];

test("aprova quando N e total batem e cabem no teto", () => {
  const r = avaliarCotacao(pedidos, { n: 3, total: 17 }, 40);
  assert.equal(r.aprovar, true);
});

test("reprova quando o cartão traz mais vídeos que o pedido", () => {
  const r = avaliarCotacao(pedidos, { n: 4, total: 22 }, 40);
  assert.equal(r.aprovar, false);
  assert.match(r.motivo, /mais vídeos/);
});

test("reprova quando o custo é menor que o esperado (4 s ou resolução errada)", () => {
  const r = avaliarCotacao(pedidos, { n: 3, total: 14 }, 40);
  assert.equal(r.aprovar, false);
  assert.match(r.motivo, /custo/);
});

test("reprova quando o custo é maior que o esperado", () => {
  const r = avaliarCotacao(pedidos, { n: 3, total: 34 }, 40);
  assert.equal(r.aprovar, false);
});

test("reprova quando o total passa do teto restante", () => {
  const r = avaliarCotacao(pedidos, { n: 3, total: 17 }, 16);
  assert.equal(r.aprovar, false);
  assert.match(r.motivo, /teto/);
});

test("reprova cartão não entendido", () => {
  const r = avaliarCotacao(pedidos, null, 40);
  assert.equal(r.aprovar, false);
  assert.match(r.motivo, /não entendi/);
});

test("aceita menos vídeos quando o total bate com um subconjunto do pedido", () => {
  const r = avaliarCotacao(pedidos, { n: 1, total: 7 }, 40);
  assert.equal(r.aprovar, true);
  assert.deepEqual(r.possiveis, [["b02"]]);
});

test("menos vídeos com total que não bate com nenhum subconjunto: reprova", () => {
  const r = avaliarCotacao(pedidos, { n: 2, total: 9 }, 40);
  assert.equal(r.aprovar, false);
});

test("variações multiplicam os vídeos e o custo", () => {
  const r = avaliarCotacao([{ id: "b01", custo: 6, variacoes: 2 }], { n: 2, total: 12 }, 40);
  assert.equal(r.aprovar, true);
  const r2 = avaliarCotacao([{ id: "b01", custo: 6, variacoes: 2 }], { n: 3, total: 18 }, 40);
  assert.equal(r2.aprovar, false);
});
