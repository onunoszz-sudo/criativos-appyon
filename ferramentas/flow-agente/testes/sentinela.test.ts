// T13 — sentinela de parada de segurança (RF-10, RNF-04, CA-04).
import { test } from "node:test";
import assert from "node:assert/strict";
import { verificarTexto } from "../src/agente/sentinela.js";
import { fixture } from "./exemplo.js";

test("atividade incomum (inglês e português) para", () => {
  assert.equal(verificarTexto("We've detected unusual activity from your account. Please try again later.")?.tipo, "atividade_incomum");
  assert.equal(verificarTexto("Our systems have detected unusual traffic from your computer network.")?.tipo, "atividade_incomum");
  assert.equal(verificarTexto("Detectamos uma atividade incomum na sua conta.")?.tipo, "atividade_incomum");
});

test("CAPTCHA visível para", () => {
  assert.equal(verificarTexto("I'm not a robot")?.tipo, "captcha");
  assert.equal(verificarTexto("Select all images with traffic lights")?.tipo, "captcha");
  assert.equal(verificarTexto("Não sou um robô")?.tipo, "captcha");
});

test("verificação de identidade para", () => {
  assert.equal(verificarTexto("Verify it's you. To help keep your account safe, Google wants to make sure it's really you.")?.tipo, "verificacao");
  assert.equal(verificarTexto("Confirme que é você")?.tipo, "verificacao");
});

test("erro de política para", () => {
  assert.equal(verificarTexto("This prompt may violate our policies. Try rephrasing it.")?.tipo, "politica");
  assert.equal(verificarTexto("We couldn't generate this because it goes against our policies")?.tipo, "politica");
});

test("textos normais do Flow não disparam (inclusive o selo do reCAPTCHA e os pedidos reais)", () => {
  for (const t of [
    "This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of Service apply.",
    "Would you like me to kick off these 3 video generations, costing 17 credits?",
    "Approve\nAlways approve in project\nReject",
    "Agent settings\nConfirm before generating\nAlways\nNever",
    fixture("pedido_3_falas.txt"),
    fixture("pedido_hook.txt"),
    fixture("recusa_saldo.txt"),
  ])
    assert.equal(verificarTexto(t), null, t.slice(0, 60));
});
