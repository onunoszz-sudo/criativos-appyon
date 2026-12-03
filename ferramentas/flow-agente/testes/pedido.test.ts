// T10 — montagem do pedido ao Agente (RF-03, RF-04, RF-05), no formato que já funciona na sessão principal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validarLote } from "../src/agente/lote.js";
import { agruparEnvios, montarPedido, montarContinuacao, rotulo } from "../src/agente/pedido.js";
import { loteExemplo, PROMPT_COMUM } from "./exemplo.js";

const v = validarLote(loteExemplo());

test("grupos: até 3 falas com o mesmo frame; o par de hooks vai junto numa mensagem", () => {
  const g = agruparEnvios(v);
  assert.deepEqual(
    g.map((x) => x.blocos.map((b) => b.id)),
    [["b01", "b02", "b03"], ["hA", "hB"]],
  );
  assert.equal(g[1].tipo, "hook");
});

test("falas com frames diferentes não vão no mesmo grupo, e mais de 3 quebra", () => {
  const l = loteExemplo();
  l.blocos = l.blocos.filter((b: any) => b.tipo === "fala");
  for (let i = 4; i <= 7; i++) l.blocos.push({ ...l.blocos[0], id: `b0${i}`, fala: `fala numero ${i} diferente` });
  l.blocos[1].frame = "asset:outro";
  l.teto_creditos = 100;
  const g = agruparEnvios(validarLote(l));
  assert.deepEqual(
    g.map((x) => x.blocos.map((b) => b.id)),
    [["b01"], ["b02"], ["b03", "b04", "b05"], ["b06", "b07"]],
  );
});

test("pedido de falas: frame SOMENTE anexado, novo pedido, modelo, 9:16, 360p, nunca 4 s, prompt e falas exatos", () => {
  const [g] = agruparEnvios(v);
  const t = montarPedido(g, v);
  assert.match(t, /SOMENTE a imagem anexada/);
  assert.match(t, /Nao use nenhuma outra imagem do projeto/);
  assert.match(t, /Novo pedido, separado dos anteriores/);
  assert.match(t, /Omni 1\.1 Flash, 9:16, resolucao 360p/);
  assert.match(t, /NUNCA 4 segundos/);
  assert.ok(t.includes(PROMPT_COMUM), "prompt comum byte a byte");
  for (const b of g.blocos) assert.ok(t.includes(`SPOKEN DIALOGUE: "${b.fala}"`), b.id);
  assert.match(t, /BLOCO 1: 6 segundos\./);
  assert.match(t, /BLOCO 2: 10 segundos\./);
  assert.match(t, /gere 3 videos SEPARADOS/);
});

test("pedido de hook: uma mensagem, 2 imagens, VIDEO A e VIDEO B com o frame de cada um", () => {
  const g = agruparEnvios(v)[1];
  const t = montarPedido(g, v);
  assert.match(t, /Estao anexadas 2 imagens/);
  assert.match(t, /VIDEO A: frame inicial = a mulher segurando o pote no carro\. Prompt: /);
  assert.match(t, /VIDEO B: frame inicial = a mao despejando canela/);
  for (const b of g.blocos) assert.ok(t.includes(b.prompt!), b.id);
  assert.match(t, /6 segundos cada/);
});

test("continuação depois de recusa por saldo cita os blocos e repete modelo e resolução", () => {
  const [g] = agruparEnvios(v);
  const t = montarContinuacao(g.blocos.slice(1), v);
  assert.match(t, /BLOCO 2 e o BLOCO 3/);
  assert.match(t, /MESMO frame inicial/);
  assert.match(t, /Omni 1\.1 Flash, 9:16, 360p/);
  assert.match(t, /Bloco 2 com 10 segundos/);
});

test("rótulo: b07 vira 7; outros ids ficam como estão", () => {
  assert.equal(rotulo("b07"), "7");
  assert.equal(rotulo("b12"), "12");
  assert.equal(rotulo("hA"), "hA");
});

test("variações aparecem como respostas por bloco", () => {
  const l = loteExemplo();
  l.blocos = l.blocos.slice(0, 1);
  l.blocos[0].variacoes = 2;
  const vv = validarLote(l);
  assert.match(montarPedido(agruparEnvios(vv)[0], vv), /2 respostas cada/);
});
