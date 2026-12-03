// T08 — leitura do cartão de aprovação e da recusa por saldo (textos reais de 30/11).
import { test } from "node:test";
import assert from "node:assert/strict";
import { lerCartao, lerRecusaSaldo } from "../src/agente/cartao.js";
import { fixture } from "./exemplo.js";

const cartoes: { texto: string; n: number; total: number }[] = JSON.parse(fixture("cartoes.json"));

test("todos os cartões reais são entendidos", () => {
  for (const c of cartoes) assert.deepEqual(lerCartao(c.texto), { n: c.n, total: c.total }, c.texto);
});

test("cartão no meio de outros textos da página é achado", () => {
  const pagina = `Agent\nVou gerar 3 vídeos.\n${cartoes[1].texto}\nApprove\nAlways approve in project\nReject`;
  assert.deepEqual(lerCartao(pagina), { n: 3, total: 17 });
});

test("texto desconhecido não vira cartão", () => {
  assert.equal(lerCartao("Would you like me to generate some videos?"), null);
  assert.equal(lerCartao(""), null);
});

test("dois cartões na mesma página: usa o último (o pendente)", () => {
  assert.deepEqual(lerCartao(`${cartoes[0].texto}\n...\n${cartoes[3].texto}`), { n: 1, total: 7 });
});

test("recusa por saldo real: opções por bloco com custo", () => {
  const r = lerRecusaSaldo(fixture("recusa_saldo.txt"));
  assert.ok(r);
  assert.deepEqual(r.opcoes, [
    { bloco: "12", custo: 7, texto: "Gerar apenas o Bloco 12 (7 créditos)" },
    { bloco: "13", custo: 5, texto: "Gerar apenas o Bloco 13 (5 créditos)" },
    { bloco: "14", custo: 7, texto: "Gerar apenas o Bloco 14 (7 créditos)" },
  ]);
});

test("cartão normal não é recusa", () => {
  assert.equal(lerRecusaSaldo(cartoes[0].texto), null);
});
