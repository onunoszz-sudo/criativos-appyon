// Leitura pura de textos da interface do Flow (spec 052). Textos de referência em testes/fixtures e notas/interface-2026-12.md.

const num = (s: string) => Number(s.replace(/[,.\s]/g, ""));
const norm = (t: string) => t.replace(/\r\n/g, "\n");

// Menu "Account details": "0 Google Flow credits" e "2,454 AI credits". Saldo usável = os dois (RF-13).
export function lerSaldoTexto(texto: string): { flow: number; ia: number; total: number } | null {
  const f = texto.match(/([\d.,]+)\s+Google Flow credits?/i);
  const a = texto.match(/([\d.,]+)\s+AI credits?/i);
  if (!f && !a) return null;
  const flow = f ? num(f[1]) : 0;
  const ia = a ? num(a[1]) : 0;
  return { flow, ia, total: flow + ia };
}

// Painel "Video defaults": cada modelo vem logo depois do ícone em texto radio_button_checked/unchecked.
const MODELO = /radio_button_(checked|unchecked)\s*\n\s*([^\n]+)/g;

export function modelosDisponiveis(texto: string): string[] {
  const secao = norm(texto).split(/\nAspect ratio\n/)[0];
  return [...secao.matchAll(MODELO)].map((m) => m[2].trim());
}

export function modeloMarcado(texto: string): string | null {
  const secao = norm(texto).split(/\nAspect ratio\n/)[0];
  for (const m of secao.matchAll(MODELO)) if (m[1] === "checked") return m[2].trim();
  return null;
}

// Resumo no painel do Agente: "Video defaults\nOmni 1.2 Flash, 16:9, 1 output".
export function resumoVideoDefaults(texto: string): { modelo: string; proporcao: string; saidas: number } | null {
  const m = norm(texto).match(/Video defaults\s*\n\s*([^,\n]+),\s*(\d+:\d+),\s*(\d+)\s+outputs?/);
  return m ? { modelo: m[1].trim(), proporcao: m[2], saidas: Number(m[3]) } : null;
}

// Submenu de download de um tile: escolhe as linhas de tamanho original e de upscale (ignora o GIF).
export function opcoesDownload(itens: string[]): { original: string | null; upscaled: string | null } {
  const limpos = itens.map((i) => i.replace(/\s+/g, " ").trim());
  return {
    original: limpos.find((i) => /original size/i.test(i)) ?? null,
    upscaled: limpos.find((i) => /upscaled/i.test(i)) ?? null,
  };
}
