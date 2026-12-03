// Executor do lote (spec 052, T20–T22; plano §4 e §5). Usa a página já conectada; o cli cuida do Chrome.
// Ordem: saldo → padrões → conversa nova → para cada envio: anexar, enviar, ler o cartão, aprovar ou rejeitar →
// esperar os tiles → identificar pelo prompt → baixar → manifest.json e relatório.
// No ensaio (--ensaio) todo cartão é rejeitado, nada é gravado em estado.json e nada é baixado (A-11).
import { join } from "node:path";
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { assinatura, escolherPorQuadro, gruposPorFrame } from "./quadro.js";
import type { Page } from "playwright-core";
import { HOME, pastaDownloadsOcioso, type Conta } from "./chrome.js";
import * as fa from "./flow_agente.js";
import { avaliarCotacao, type PedidoCotado } from "./cotacao.js";
import { agruparEnvios, montarContinuacao, montarPedido, rotulo, type Envio } from "./pedido.js";
import { carregarOuCriar, marcar, novoEstado, paraBaixar, paraEnviar, salvar, type Estado } from "./estado.js";
import { identificar } from "./identificar.js";
import { gravarManifesto, montarManifesto } from "./manifesto.js";
import { codigoSaida, gerarRelatorio, type Parada } from "./relatorio.js";
import type { BlocoEfetivo, LoteValidado } from "./lote.js";
import { ParadaSeguranca } from "./sentinela.js";

export interface Opcoes {
  ensaio: boolean;
  retomar: boolean;
  log: (s: string) => void;
  prazoTilesMs?: number; // padrão 20 min (RF-12: já passou de 12 min)
}

export interface RegistroEnvio {
  blocos: string[];
  tentativa: number;
  resposta: string; // tipo da resposta do Agente
  cartao: string | null; // "N vídeos, X créditos"
  avaliacao: string | null;
  decisao: string; // aprovado | rejeitado | rejeitado (ensaio) | sem cartão | …
  texto_agente?: string;
}

export interface Resultado {
  codigo: number;
  relatorio: string;
  parada?: Parada;
  envios: RegistroEnvio[];
}

export const pedidosDoEnvio = (e: Envio): PedidoCotado[] => e.blocos.map((b) => ({ id: b.id, custo: b.custo, variacoes: b.variacoes }));

// Envios só com os blocos ainda pendentes. Hook com metade já enviada não é repetido: a metade pendente fica a conferir.
export function enviosPendentes(l: LoteValidado, e: Estado): { envios: Envio[]; orfaos: string[] } {
  const pend = new Set(paraEnviar(e));
  const envios: Envio[] = [];
  const orfaos: string[] = [];
  for (const env of agruparEnvios(l)) {
    const blocos = env.blocos.filter((b) => pend.has(b.id));
    if (!blocos.length) continue;
    if (env.tipo === "hook" && blocos.length !== env.blocos.length) orfaos.push(...blocos.map((b) => b.id));
    else envios.push({ ...env, blocos, frames: env.tipo === "hook" ? env.frames : [blocos[0].frame] });
  }
  return { envios, orfaos };
}

// Depois de uma recusa por saldo: falas passam a ir 1 bloco por mensagem (RF-05, CA-12).
export function umPorMensagem(e: Envio): Envio[] {
  if (e.tipo === "hook" || e.blocos.length === 1) return [e];
  return e.blocos.map((b) => ({ tipo: "fala" as const, blocos: [b], frames: [b.frame] }));
}

const textoDoEnvio = (e: Envio, l: LoteValidado) => (e.continuacao ? montarContinuacao(e.blocos, l) : montarPedido(e, l));
const chaveDoBloco = (b: BlocoEfetivo) => (b.tipo === "fala" ? b.fala! : b.prompt!);

export async function rodarLote(p: Page, conta: Conta & { nome: string }, l: LoteValidado, op: Opcoes): Promise<Resultado> {
  const log = op.log;
  const e = op.ensaio ? novoEstado(l) : carregarOuCriar(l.pasta, l);
  if (!op.ensaio && !op.retomar && Object.values(e.blocos).some((b) => b.situacao !== "pendente"))
    throw new Error(`A pasta ${l.pasta} já tem este lote começado. Use --retomar para continuar sem gerar de novo.`);
  const gravar = () => {
    if (op.ensaio) return;
    salvar(l.pasta, e);
    gravarManifesto(l.pasta, montarManifesto(l, e));
  };
  const registros: RegistroEnvio[] = [];
  let parada: Parada | undefined;
  let videosAprovados = 0;

  try {
    await fa.abrirProjeto(p, l.projeto);
    const saldo = await fa.lerSaldo(p);
    e.saldo_antes ??= saldo.total;
    const { envios, orfaos } = enviosPendentes(l, e);
    for (const id of orfaos) marcar(e, id, "a_conferir", { motivo: "a outra metade do hook já tinha sido enviada; não reenvio sozinho" });
    const aEnviar = envios.flatMap((x) => x.blocos);
    const custoRestante = aEnviar.reduce((s, b) => s + b.custo * b.variacoes, 0);
    log(`saldo ${saldo.total} (Flow ${saldo.flow} + IA ${saldo.ia}); a enviar ${aEnviar.length} bloco(s), previsto ${custoRestante} créditos`);
    if (custoRestante > saldo.total) {
      parada = { tipo: "saldo", detalhe: `saldo ${saldo.total} menor que o previsto ${custoRestante}; nada foi enviado` };
      return fechar();
    }
    const jaCotado = Object.values(e.blocos).reduce((s, b) => s + (b.creditos_cotados ?? 0), 0);
    let tetoRestante = l.teto_creditos - jaCotado;

    await fa.garantirModoAgente(p);
    if (e.ancora === undefined) e.ancora = await fa.ancoraDaGrade(p);
    log(`vídeos mais novos antes do lote: ${e.ancora === null ? "(nenhum)" : e.ancora.split(fa.SEP).map((x) => `"${x}"`).join(", ")}`);
    gravar();

    if (envios.length) {
      let modelo: string | null = null;
      const fila = [...envios];
      let umPorVez = false;
      let primeiro = true;
      while (fila.length && !parada) {
        let envio = fila.shift()!;
        if (umPorVez && !envio.continuacao) {
          const partes = umPorMensagem(envio);
          envio = partes[0];
          fila.unshift(...partes.slice(1));
        }
        if (envio.blocos[0].modelo !== modelo) {
          modelo = envio.blocos[0].modelo;
          log(`padrões do Agente: ${modelo}, 9:16, x1, Always`);
          await fa.garantirPadroes(p, modelo);
        }
        if (primeiro) {
          await fa.novaConversa(p);
          log("conversa nova do Agente aberta");
          primeiro = false;
        } else await fa.pausa(p, 5000, 9000); // ritmo humano entre envios (RNF-01)

        for (let tentativa = 1; tentativa <= 2; tentativa++) {
          const ids = envio.blocos.map((b) => b.id);
          if (envio.continuacao) await fa.limparCompositor(p);
          else {
            const nomes = await fa.anexarFrames(p, envio.frames, l.lote, join(HOME, "tmp"));
            log(`${ids.join(", ")}: anexado(s) ${nomes.join(" + ")}`);
          }
          const antes = await fa.enviarPedido(p, textoDoEnvio(envio, l));
          if (!op.ensaio && tentativa === 1) for (const id of ids) marcar(e, id, "enviado");
          gravar();
          log(`${ids.join(", ")}: pedido enviado${tentativa > 1 ? " (2ª tentativa)" : ""}; esperando o cartão`);
          const r = await fa.esperarResposta(p, antes, op.ensaio ? 0 : videosAprovados);
          const reg: RegistroEnvio = { blocos: ids, tentativa, resposta: r.tipo, cartao: null, avaliacao: null, decisao: "" };
          registros.push(reg);

          if (r.tipo === "cartao") {
            reg.cartao = r.cartao ? `${r.cartao.n} vídeo(s), ${r.cartao.total} créditos` : "(não entendi o cartão)";
            const av = avaliarCotacao(pedidosDoEnvio(envio), r.cartao, tetoRestante);
            reg.avaliacao = `${av.aprovar ? "aprovaria" : "não aprova"}: ${av.motivo}`;
            log(`${ids.join(", ")}: cartão ${reg.cartao} → ${reg.avaliacao}`);
            if (op.ensaio || !av.aprovar) {
              await fa.responderCartao(p, "Reject");
              reg.decisao = op.ensaio ? "rejeitado (ensaio)" : "rejeitado";
              log(`${ids.join(", ")}: ${reg.decisao}`);
              if (op.ensaio) break;
              if (tentativa === 1) continue; // pede de novo uma vez (RF-06)
              for (const id of ids) marcar(e, id, "falhou", { motivo: `cotação rejeitada duas vezes: ${av.motivo}` });
              parada = { tipo: "cotacao", detalhe: `${ids.join(", ")}: ${av.motivo}` };
              break;
            }
            await fa.responderCartao(p, "Approve");
            reg.decisao = "aprovado";
            tetoRestante -= r.cartao!.total;
            videosAprovados += r.cartao!.n;
            const parcial = av.possiveis ? `aprovado parcial (${r.cartao!.n} de ${pedidosDoEnvio(envio).reduce((s, x) => s + x.variacoes, 0)} vídeos)` : null;
            for (const b of envio.blocos)
              marcar(e, b.id, "aprovado", { creditos_cotados: av.possiveis ? null : b.custo * b.variacoes, ...(parcial ? { motivo: parcial } : {}) });
            gravar();
            log(`${ids.join(", ")}: aprovado (${r.cartao!.total} créditos; teto restante ${tetoRestante})`);
            break;
          }

          if (r.tipo === "recusa_saldo") {
            reg.texto_agente = r.texto.slice(0, 600);
            const b0 = envio.blocos[0];
            const op1 = r.opcoes.find((o) => o.bloco === rotulo(b0.id));
            if (op.ensaio || !op1) {
              reg.decisao = op.ensaio ? "recusa por saldo (ensaio: nada escolhido)" : "recusa por saldo sem opção de 1 bloco";
              if (!op.ensaio) {
                for (const id of ids) marcar(e, id, "falhou", { motivo: "o Agente recusou por saldo" });
                parada = { tipo: "saldo", detalhe: "o Agente recusou por saldo e não ofereceu gerar 1 bloco" };
              }
              break;
            }
            // CA-12: aceita gerar só o 1º bloco; os outros vão um por mensagem na mesma conversa, e o lote segue 1 por vez.
            log(`${ids.join(", ")}: recusa por saldo; escolhendo "${op1.texto}" e passando a 1 bloco por mensagem`);
            await fa.escolherOpcaoRecusa(p, op1);
            umPorVez = true;
            const resto = envio.blocos.slice(1);
            fila.unshift(...resto.map((b) => ({ tipo: "fala" as const, blocos: [b], frames: [b.frame], continuacao: true })));
            envio = { ...envio, blocos: [b0] };
            const r2 = await fa.esperarResposta(p, new Set(), videosAprovados);
            if (r2.tipo !== "cartao") {
              marcar(e, b0.id, "falhou", { motivo: `depois da recusa por saldo o Agente não mostrou cartão (${r2.tipo})` });
              reg.decisao = "sem cartão depois da recusa";
              break;
            }
            const av = avaliarCotacao(pedidosDoEnvio(envio), r2.cartao, tetoRestante);
            reg.cartao = r2.cartao ? `${r2.cartao.n} vídeo(s), ${r2.cartao.total} créditos` : "(não entendi o cartão)";
            reg.avaliacao = av.motivo;
            if (!av.aprovar) {
              await fa.responderCartao(p, "Reject");
              marcar(e, b0.id, "falhou", { motivo: `cotação rejeitada: ${av.motivo}` });
              parada = { tipo: "cotacao", detalhe: `${b0.id}: ${av.motivo}` };
              reg.decisao = "rejeitado";
              break;
            }
            await fa.responderCartao(p, "Approve");
            tetoRestante -= r2.cartao!.total;
            videosAprovados += r2.cartao!.n;
            marcar(e, b0.id, "aprovado", { creditos_cotados: b0.custo * b0.variacoes });
            reg.decisao = "aprovado (1 bloco, depois da recusa por saldo)";
            gravar();
            break;
          }

          if (r.tipo === "gerando_sem_cartao") {
            await p.getByRole("button", { name: "Stop", exact: true }).first().click().catch(() => {});
            reg.decisao = "o Flow começou a gerar sem cartão: cliquei em Stop";
            for (const id of ids) marcar(e, id, "a_conferir", { motivo: reg.decisao });
            parada = { tipo: "cotacao", detalhe: `${ids.join(", ")}: geração sem cartão de aprovação` };
            break;
          }

          // Respondeu só com texto (pergunta, recusa) ou não respondeu: registra, tenta uma vez de novo e segue.
          reg.texto_agente = r.texto.slice(0, 600);
          reg.decisao = r.tipo === "texto" ? "o Agente respondeu sem cartão" : "sem resposta em 4 min";
          log(`${ids.join(", ")}: ${reg.decisao}${r.texto ? `: "${r.texto.slice(0, 200)}"` : ""}`);
          if (tentativa === 1 && !op.ensaio) continue;
          if (!op.ensaio) for (const id of ids) marcar(e, id, "falhou", { motivo: `${reg.decisao}: ${r.texto.slice(0, 200)}` });
          break;
        }
        gravar();
      }
    }

    if (!op.ensaio) await baixarTudo();
    return fechar();
  } catch (err) {
    if (err instanceof ParadaSeguranca) {
      parada = { tipo: err.tipo, detalhe: err.detalhe };
      return fechar();
    }
    gravar();
    throw err;
  }

  async function baixarTudo(): Promise<void> {
    const ids = paraBaixar(e);
    if (!ids.length) return;
    const blocos = l.blocos.filter((b) => ids.includes(b.id));
    const esperado = blocos.reduce((s, b) => s + b.variacoes, 0);
    log(`esperando ${esperado} vídeo(s) ficarem prontos (prazo ${Math.round((op.prazoTilesMs ?? 20 * 60_000) / 60_000)} min)`);
    let ultimo = "";
    const novos = await fa.esperarTiles(p, e.ancora ?? null, esperado, op.prazoTilesMs ?? 20 * 60_000, (s) => {
      if (s !== ultimo) log(`  ${s}`);
      ultimo = s;
    });
    const prontos = novos.filter((t) => t.tipo === "video");
    const vistos = new Map<string, number>();
    const destinoDe = (id: string) => {
      const v = vistos.get(id) ?? 0;
      vistos.set(id, v + 1);
      return join(l.pasta, `${l.lote}_${id}${v ? `_v${v + 1}` : ""}`);
    };
    const registrar = (id: string, arq: string, t: fa.TileGrade, prompt: string | null, motivo: string | null = null) => {
      const s = e.blocos[id];
      if (s.situacao !== "pronto" && s.situacao !== "baixado") marcar(e, id, "pronto", { prompt_no_tile: prompt, ...(motivo ? { motivo } : {}) });
      s.arquivos.push(arq);
      s.tiles.push(t.chave || t.titulo);
      if (s.situacao !== "baixado") marcar(e, id, "baixado");
      gravar();
      log(`${id}: baixado ${arq}`);
    };

    // 1º caminho: pelo 1º quadro, quando todo bloco tem frame local e os frames diferentes são bem diferentes (quadro.ts).
    // Blocos com o mesmo frame formam um grupo: o vídeo vai para o 1º bloco do grupo que ainda tem vaga, na ordem do lote.
    const grupos = gruposPorFrame(blocos.map((b) => ({ id: b.id, frame: b.frame, tipo: b.tipo })));
    if (grupos) {
      const juntos = grupos.filter((g) => g.ids.length > 1);
      log(`identificação pelo 1º quadro (${grupos.length} frame(s)${juntos.length ? `; mesmo frame: ${juntos.map((g) => g.ids.join("+")).join(", ")}` : ""})`);
      const vagas = new Map(blocos.map((b) => [b.id, b.variacoes - e.blocos[b.id].arquivos.length]));
      const temVaga = (id: string) => (vagas.get(id) ?? 0) > 0;
      const qs = new Set(blocos.map((b) => (b.upscale ? "upscaled" : "original")));
      const q = qs.size === 1 ? ([...qs][0] as "upscaled" | "original") : "original";
      for (const t of prontos) {
        const livres = grupos.filter((g) => g.ids.some(temVaga)).map((g) => ({ id: g.frame, sig: g.sig }));
        if (!livres.length) break;
        await fa.conferirTile(p, t);
        const tmp = await fa.baixarTile(p, fa.tileNaGrade(p, t), join(l.pasta, `_tile${t.indice}`), q, [pastaDownloadsOcioso(conta)]);
        const sig = assinatura(tmp);
        const escolha = sig ? escolherPorQuadro(sig, livres) : { id: null, d: NaN, d2: NaN };
        const g = grupos.find((x) => x.frame === escolha.id);
        const dono = g?.ids.find(temVaga);
        if (!g || !dono) {
          log(`vídeo "${t.titulo}" (tile ${t.indice}): 1º quadro sem bloco certo (dist ${escolha.d.toFixed(1)}, 2º ${escolha.d2.toFixed(1)}); fica em ${tmp}`);
          continue;
        }
        const r = { id: dono, d: escolha.d, d2: escolha.d2 };
        const motivo = g.ids.length > 1 ? `mesmo frame de ${g.ids.join(", ")}: dono pela ordem da grade, conferir qual é qual` : null;
        vagas.set(r.id, (vagas.get(r.id) ?? 0) - 1);
        const b = blocos.find((x) => x.id === r.id)!;
        const destino = destinoDe(r.id);
        let arq: string;
        if ((b.upscale ? "upscaled" : "original") === q) {
          arq = destino + extname(tmp);
          renameSync(tmp, arq);
        } else {
          rmSync(tmp, { force: true });
          await fa.conferirTile(p, t);
          arq = await fa.baixarTile(p, fa.tileNaGrade(p, t), destino, b.upscale ? "upscaled" : "original", [pastaDownloadsOcioso(conta)]);
        }
        log(`  tile ${t.indice} → ${r.id} (dist ${r.d.toFixed(1)}, 2º ${r.d2.toFixed(1)})${motivo ? " [mesmo frame]" : ""}`);
        registrar(r.id, arq, t, null, motivo);
        await fa.pausa(p, 1500, 2500);
      }
    } else {
      // 2º caminho: pelo prompt guardado no tile ("Reuse prompt").
      const prompts: string[] = [];
      for (const t of prontos) prompts.push(await fa.lerPromptDoTile(p, t));
      const donos = identificar(
        blocos.map((b) => ({ id: b.id, chave: chaveDoBloco(b), variacoes: b.variacoes })),
        prompts,
      );
      for (const [i, t] of prontos.entries()) {
        const id = donos[i];
        if (!id) {
          log(`vídeo "${t.titulo}" não casou com nenhum bloco (fica no projeto, não baixo)`);
          continue;
        }
        const b = blocos.find((x) => x.id === id)!;
        const destino = destinoDe(id);
        const s = e.blocos[id];
        if (s.situacao !== "pronto" && s.situacao !== "baixado") marcar(e, id, "pronto", { prompt_no_tile: prompts[i] });
        gravar();
        await fa.conferirTile(p, t);
        const arq = await fa.baixarTile(p, fa.tileNaGrade(p, t), destino, b.upscale ? "upscaled" : "original", [pastaDownloadsOcioso(conta)]);
        registrar(id, arq, t, prompts[i]);
        await fa.pausa(p, 1500, 2500);
      }
    }
    const gerando = novos.filter((t) => t.tipo === "gerando").length;
    const erros = novos.filter((t) => t.tipo === "erro");
    for (const id of ids) {
      const s = e.blocos[id];
      if (s.situacao === "baixado") continue;
      const motivo = gerando
        ? `ainda gerando depois do prazo (${gerando} tile(s)); rode de novo com --retomar`
        : erros.length
          ? `o Flow deu erro: ${erros.map((x) => x.erro).join(" | ").slice(0, 300)}`
          : "nenhum vídeo novo casou com a fala do bloco";
      marcar(e, id, "a_conferir", { motivo });
    }
  }

  async function fechar(): Promise<Resultado> {
    const s = await fa.lerSaldo(p).catch(() => null);
    if (s) e.saldo_depois = s.total;
    e.fim = new Date().toISOString();
    gravar();
    if (op.ensaio) return fecharEnsaio();
    const m = montarManifesto(l, e);
    const relatorio = gerarRelatorio(m, parada);
    mkdirSync(l.pasta, { recursive: true });
    writeFileSync(join(l.pasta, "relatorio.txt"), relatorio);
    return { codigo: codigoSaida(m, parada), relatorio, parada, envios: registros };
  }

  async function fecharEnsaio(): Promise<Resultado> {
    const novos = parada ? [] : fa.videosNovos(await fa.lerTopoDaGrade(p), e.ancora ?? null);
    const linhas = [`ENSAIO do lote ${l.lote} (conta ${l.conta}) — nada aprovado, nada baixado`];
    if (parada) linhas.push(`PARADA: ${parada.tipo}${parada.detalhe ? ` — ${parada.detalhe}` : ""}`);
    for (const r of registros)
      linhas.push(`${r.blocos.join("+")}: ${r.resposta} | cartão: ${r.cartao ?? "-"} | ${r.avaliacao ?? "-"} | ${r.decisao}${r.texto_agente ? ` | Agente: "${r.texto_agente.slice(0, 160)}"` : ""}`);
    const igual = e.saldo_antes !== null && e.saldo_antes === e.saldo_depois;
    linhas.push(`créditos: ${e.saldo_antes} → ${e.saldo_depois} (${igual ? "igual" : "MUDOU"})`);
    linhas.push(`vídeos novos no projeto: ${novos.length}${novos.length ? ` (${novos.map((t) => `${t.titulo} [${t.tipo}]`).join(", ")})` : ""}`);
    const todosRejeitados = registros.length > 0 && registros.every((r) => r.decisao === "rejeitado (ensaio)");
    linhas.push(todosRejeitados && igual && !novos.length && !parada ? "ENSAIO OK" : "ENSAIO COM PROBLEMA");
    const relatorio = linhas.join("\n");
    mkdirSync(l.pasta, { recursive: true });
    writeFileSync(join(l.pasta, "ensaio.txt"), relatorio);
    const codigo = parada ? codigoSaida(montarManifesto(l, e), parada) : todosRejeitados && igual && !novos.length ? 0 : 1;
    return { codigo, relatorio, parada, envios: registros };
  }
}
