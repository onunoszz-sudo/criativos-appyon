// flow-agente: driver do Agente do Google Flow (spec 052 do CELEBRO).
// Comandos de uma ação só (fase 3, para testar cada peça). Nenhum deles gera vídeo nem gasta crédito:
//   abrir        --conta conta1                         abre o Chrome da conta (o login é do usuário)
//   checar       --conta conta1 [--projeto URL]         logado? projeto aberto? sentinela
//   projeto-novo --conta conta1 --titulo "Driver 052"   cria um projeto vazio
//   saldo        --conta conta1                         créditos do Flow + créditos de IA
//   padroes      --conta conta1 --projeto URL --modelo "Omni 1.1 Flash"   Always + modelo + 9:16 + x1
//   anexar       --conta conta1 --projeto URL --frame F [--frame F2]      anexa e limpa, SEM enviar
//   baixar       --conta conta1 --projeto URL --tile "<título>" --destino C:/pasta/nome [--qualidade upscaled]
// Lote (fase 4):
//   rodar <lote.json> [--ensaio] [--retomar]   a conta vem do lote; --ensaio rejeita todo cartão (0 crédito)
import { carregarConta, conectar, paginaFlow, abrirChrome, HOME, pastaDownloadsOcioso } from "./agente/chrome.js";
import {
  abrirProjeto,
  anexarFrames,
  baixarTile,
  criarProjeto,
  garantirModoAgente,
  garantirPadroes,
  lerSaldo,
  limparCompositor,
  sentinela,
  tilePorTitulo,
} from "./agente/flow_agente.js";
import { ParadaSeguranca } from "./agente/sentinela.js";
import { rodarLote } from "./agente/executor.js";
import { validarLote } from "./agente/lote.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const arg = (nome: string) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const todos = (nome: string) => args.flatMap((a, i) => (a === `--${nome}` && args[i + 1] ? [args[i + 1]] : []));
const exigir = (nome: string) => {
  const v = arg(nome);
  if (!v) throw new Error(`falta --${nome}`);
  return v;
};

async function rodar(): Promise<number> {
  const arq = args[1];
  if (!arq || arq.startsWith("--")) throw new Error("uso: rodar <lote.json> [--ensaio] [--retomar]");
  const l = validarLote(JSON.parse(readFileSync(arq, "utf8")));
  const conta = carregarConta(l.conta);
  const ensaio = args.includes("--ensaio");
  const t0 = Date.now();
  const log = (s: string) => console.log(`${new Date().toTimeString().slice(0, 8)} ${s}`);
  log(`lote ${l.lote}: ${l.blocos.length} bloco(s), previsto ${l.custo_previsto} créditos, teto ${l.teto_creditos}${ensaio ? " — ENSAIO" : ""}`);
  const b = await conectar(conta);
  try {
    const p = await paginaFlow(b, l.projeto);
    const r = await rodarLote(p, conta, l, { ensaio, retomar: args.includes("--retomar"), log });
    console.log(`\n${r.relatorio}`);
    log(`fim (${Math.round((Date.now() - t0) / 1000)} s), código ${r.codigo}`);
    return r.codigo;
  } finally {
    await b.close().catch(() => {});
  }
}

async function main(): Promise<number> {
  const cmd = args[0];
  if (cmd === "rodar") return rodar();
  const conta = carregarConta(exigir("conta"));
  if (cmd === "abrir") {
    await abrirChrome(conta);
    console.log(`Chrome da conta "${conta.nome}" aberto na porta ${conta.porta}.`);
    return 0;
  }
  const b = await conectar(conta);
  try {
    const p = await paginaFlow(b);
    switch (cmd) {
      case "checar": {
        if (arg("projeto")) await abrirProjeto(p, arg("projeto")!);
        else await sentinela(p);
        const url = p.url();
        const logado = !/\/about\b/.test(url) && (await p.getByRole("button", { name: "Account details" }).isVisible().catch(() => false));
        console.log(JSON.stringify({ conta: conta.nome, porta: conta.porta, url: url.split("?")[0], logado, projeto_aberto: /\/project\//.test(url) }));
        return 0;
      }
      case "projeto-novo": {
        const r = await criarProjeto(p, exigir("titulo"));
        await abrirProjeto(p, r.url);
        console.log(JSON.stringify(r));
        return 0;
      }
      case "saldo": {
        console.log(JSON.stringify(await lerSaldo(p)));
        return 0;
      }
      case "padroes": {
        await abrirProjeto(p, exigir("projeto"));
        console.log(JSON.stringify({ modo: await garantirModoAgente(p), video_defaults: await garantirPadroes(p, exigir("modelo")) }));
        return 0;
      }
      case "anexar": {
        await abrirProjeto(p, exigir("projeto"));
        await garantirModoAgente(p);
        const frames = todos("frame");
        if (!frames.length) throw new Error("falta --frame");
        const nomes = await anexarFrames(p, frames, "teste", join(HOME, "tmp"));
        console.log(JSON.stringify({ anexados: nomes }));
        await limparCompositor(p);
        console.log("compositor limpo; nada foi enviado");
        return 0;
      }
      case "baixar": {
        await abrirProjeto(p, exigir("projeto"));
        const q = (arg("qualidade") ?? "original") as "original" | "upscaled";
        const t0 = Date.now();
        const arq = await baixarTile(p, tilePorTitulo(p, exigir("tile")), exigir("destino"), q, [pastaDownloadsOcioso(conta)]);
        console.log(JSON.stringify({ arquivo: arq, qualidade: q, segundos: Math.round((Date.now() - t0) / 1000) }));
        return 0;
      }
      default:
        console.log(`Comando desconhecido: ${cmd}`);
        return 1;
    }
  } finally {
    await b.close().catch(() => {});
  }
}

main().then(
  (code) => process.exit(code),
  (err: Error) => {
    if (err instanceof ParadaSeguranca) {
      console.error(`PARADA DE SEGURANÇA (${err.tipo}): ${err.detalhe}`);
      process.exit(3);
    }
    console.error(`ERRO: ${err.message}`);
    process.exit(1);
  },
);
