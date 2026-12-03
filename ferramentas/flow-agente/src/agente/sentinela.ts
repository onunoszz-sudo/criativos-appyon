// Sentinela de parada de segurança (spec 052, RF-10, RNF-04, plano A-6). A parte pura: classifica o texto da página.
// Os padrões pedem frases de desafio, não a palavra "reCAPTCHA" sozinha: o selo "protected by reCAPTCHA" é normal.

export type TipoParada = "atividade_incomum" | "captcha" | "verificacao" | "politica";

export interface Alerta {
  tipo: TipoParada;
  trecho: string;
}

const REGRAS: [TipoParada, RegExp][] = [
  ["atividade_incomum", /unusual (activity|traffic)|atividade incomum|tr[aá]fego incomum|suspicious activity/i],
  ["captcha", /i'?m not a robot|n[aã]o sou um rob[oô]|select all (images|squares)|verify (that )?you are (a )?human|press and hold/i],
  ["verificacao", /verify it'?s you|confirm it'?s you|confirme que [eé] voc[eê]|verifique que [eé] voc[eê]|verify your identity/i],
  ["politica", /violate[sd]? our (policies|policy|guidelines)|against our (policies|policy|guidelines)|policy violation|viola(r|m)? (as )?nossas pol[ií]ticas/i],
];

export function verificarTexto(texto: string): Alerta | null {
  for (const [tipo, re] of REGRAS) {
    const m = texto.match(re);
    if (m) {
      const i = m.index ?? 0;
      return { tipo, trecho: texto.slice(Math.max(0, i - 40), i + m[0].length + 60).replace(/\s+/g, " ").trim() };
    }
  }
  return null;
}

export class ParadaSeguranca extends Error {
  constructor(
    public tipo: TipoParada | "tela_desconhecida",
    public detalhe: string,
  ) {
    super(`Parada de segurança (${tipo}): ${detalhe}`);
  }
}
