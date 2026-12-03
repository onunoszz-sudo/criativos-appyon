// Leitura do cartão de aprovação e da recusa por saldo do Agente do Flow (spec 052, A-10). Funções puras.
// Textos reais em testes/fixtures. O cartão só informa o número de vídeos e o total; a duração é conferida pelo total.

export interface Cartao {
  n: number;
  total: number;
}

// Dois formatos (01/12): no painel lateral "Would you like me to kick off this 1 video generation, costing 5 credits?";
// no cartão compacto, sem o painel, "Generate 1 video, costing 5 credits?".
const CARTAO = /(?:kick off (?:these|this) (\d+) video generations?|Generate (\d+) videos?),? costing (\d+) credits?/gi;

// Usa o ÚLTIMO cartão da página: os anteriores já foram respondidos.
export function lerCartao(texto: string): Cartao | null {
  let ultimo: Cartao | null = null;
  for (const m of texto.matchAll(CARTAO)) ultimo = { n: Number(m[1] ?? m[2]), total: Number(m[3]) };
  return ultimo;
}

export interface OpcaoRecusa {
  bloco: string;
  custo: number;
  texto: string;
}

const OPCAO = /(Gerar apenas o Bloco (\S+) \((\d+) créditos?\)|Generate only Block (\S+) \((\d+) credits?\))/gi;
const RECUSA = /(créditos não são suficientes|créditos insuficientes|not enough credits|insufficient credits)/i;

export function lerRecusaSaldo(texto: string): { opcoes: OpcaoRecusa[] } | null {
  if (!RECUSA.test(texto)) return null;
  const opcoes: OpcaoRecusa[] = [];
  for (const m of texto.matchAll(OPCAO)) opcoes.push({ bloco: m[2] ?? m[4], custo: Number(m[3] ?? m[5]), texto: m[1] });
  return { opcoes };
}
