// Leitura de textos da interface do Flow (T05/T16/T17), com os textos lidos em 30/11.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lerSaldoTexto, modeloMarcado, modelosDisponiveis, resumoVideoDefaults, opcoesDownload } from "../src/agente/interface.js";
import { fixture } from "./exemplo.js";

test("saldo: créditos do Flow + créditos de IA, com vírgula de milhar", () => {
  assert.deepEqual(lerSaldoTexto(fixture("conta_creditos.txt")), { flow: 0, ia: 2454, total: 2454 });
  assert.deepEqual(lerSaldoTexto("1,050 Google Flow credits\nResets Dec 21\n"), { flow: 1050, ia: 0, total: 1050 });
  assert.equal(lerSaldoTexto("nada aqui"), null);
});

test("modelo marcado e modelos disponíveis no Video defaults", () => {
  const t = fixture("video_defaults.txt");
  assert.equal(modeloMarcado(t), "Omni 1.2 Flash");
  assert.deepEqual(modelosDisponiveis(t), ["Omni 1.2 Flash", "Omni 1.1 Flash", "Veo 3.1 - Lite", "Veo 3.1 - Fast", "Veo 3.1 - Quality"]);
  const t2 = t.replace("radio_button_checked\nOmni 1.2", "radio_button_unchecked\nOmni 1.2").replace("radio_button_unchecked\nOmni 1.1", "radio_button_checked\nOmni 1.1");
  assert.equal(modeloMarcado(t2), "Omni 1.1 Flash");
});

test("resumo do Video defaults no painel do Agente", () => {
  assert.deepEqual(resumoVideoDefaults(fixture("painel_agente.txt")), { modelo: "Omni 1.2 Flash", proporcao: "16:9", saidas: 1 });
  assert.deepEqual(resumoVideoDefaults("Video defaults\nOmni 1.1 Flash, 9:16, 2 outputs\n"), { modelo: "Omni 1.1 Flash", proporcao: "9:16", saidas: 2 });
  assert.equal(resumoVideoDefaults("Image defaults\n🍌 Nano Banana 2.1, 16:9, 2 outputs"), null);
});

test("opções do submenu de download", () => {
  assert.deepEqual(opcoesDownload(fixture("menu_download.txt").split(/\r?\n/)), {
    original: "360p Original size",
    upscaled: "720p Upscaled",
  });
  assert.deepEqual(opcoesDownload(["720p Original size", "1080p Upscaled", "270p Animated GIF"]), {
    original: "720p Original size",
    upscaled: "1080p Upscaled",
  });
});
