// T11 — identificação do vídeo pelo prompt guardado no tile (RF-08, CA-11).
import { test } from "node:test";
import assert from "node:assert/strict";
import { identificar } from "../src/agente/identificar.js";

// Falas reais de um lote (Mary, 30/11). O Agente reescreve o prompt, mas mantém o diálogo.
const blocos = [
  { id: "b01", chave: "Keep your mouth shut after watching this. Don't tell anyone.", variacoes: 1 },
  { id: "b02", chave: "Not every woman is going to see this on December first, second, or third. I don't know your name, but don't scroll.", variacoes: 1 },
  { id: "b03", chave: "Because if this reached you today, it reached you as a final warning.", variacoes: 1 },
];
const base = "A woman with long straight black hair in a navy USA t-shirt drives a moving car, static dashboard phone camera, raw iPhone footage. She says: ";
const tile = (fala: string) => `${base}"${fala}" Then she stays silent.`;

test("tiles fora de ordem recebem o bloco certo", () => {
  const prompts = [tile(blocos[2].chave), tile(blocos[0].chave), tile(blocos[1].chave)];
  assert.deepEqual(identificar(blocos, prompts), ["b03", "b01", "b02"]);
});

test("tile que não bate com nenhum bloco fica a conferir (null)", () => {
  const prompts = [tile("Something completely different about the weather and groceries.")];
  assert.deepEqual(identificar(blocos, prompts), [null]);
});

test("dois tiles para um bloco sem variação: só o melhor leva o nome, o outro fica a conferir", () => {
  const prompts = [tile(blocos[0].chave), tile(blocos[0].chave)];
  const r = identificar(blocos, prompts);
  assert.equal(r.filter((x) => x === "b01").length, 1);
  assert.equal(r.filter((x) => x === null).length, 1);
});

test("com 2 variações, os 2 tiles do mesmo bloco ficam com ele", () => {
  const bs = [{ ...blocos[0], variacoes: 2 }, blocos[1]];
  const prompts = [tile(blocos[0].chave), tile(blocos[1].chave), tile(blocos[0].chave)];
  assert.deepEqual(identificar(bs, prompts), ["b01", "b02", "b01"]);
});

test("ambíguo (tile que serve igualmente a dois blocos) fica a conferir", () => {
  const bs = [
    { id: "b01", chave: "I know this sounds crazy but listen", variacoes: 1 },
    { id: "b02", chave: "I know this sounds crazy but listen", variacoes: 1 },
  ];
  assert.deepEqual(identificar(bs, [tile("I know this sounds crazy but listen")]), [null]);
});

test("hooks: identificados pelo prompt da cena", () => {
  const hs = [
    { id: "hA", chave: "The woman holds the airtight glass jar of ground cinnamon toward the camera, flips open the metal wire clasp.", variacoes: 1 },
    { id: "hB", chave: "Close-up inside the car: the woman's hand tilts the open jar and pours ground cinnamon onto the dollar bills in the glovebox.", variacoes: 1 },
  ];
  const prompts = [
    "Close-up in a car, a hand pours ground cinnamon from an open jar over dollar bills inside the glovebox, then closes it.",
    "In the driver's seat a woman holds an airtight glass jar of cinnamon toward the camera and flips open its wire clasp.",
  ];
  assert.deepEqual(identificar(hs, prompts), ["hB", "hA"]);
});
