// Regras do aprovador (spec 052, RF-06 e RF-07). Função pura: decide se o driver aprova um cartão.
import type { Cartao } from "./cartao.js";

export interface PedidoCotado {
  id: string;
  custo: number; // custo esperado de UM vídeo do bloco (tabela)
  variacoes: number;
}

export interface Avaliacao {
  aprovar: boolean;
  motivo: string;
  // Quando o cartão traz menos vídeos que o pedido: os conjuntos de blocos cujo custo bate com o total.
  possiveis?: string[][];
}

// Combinações de exatamente n vídeos (cada variação conta como um vídeo) cujo custo soma o total.
function combinacoes(unidades: { id: string; custo: number }[], n: number, total: number): string[][] {
  const achadas = new Set<string>();
  const out: string[][] = [];
  const andar = (inicio: number, escolhidos: number[], soma: number) => {
    if (escolhidos.length === n) {
      if (soma === total) {
        const ids = escolhidos.map((i) => unidades[i].id);
        const chave = ids.join(",");
        if (!achadas.has(chave)) {
          achadas.add(chave);
          out.push(ids);
        }
      }
      return;
    }
    for (let i = inicio; i < unidades.length; i++) andar(i + 1, [...escolhidos, i], soma + unidades[i].custo);
  };
  andar(0, [], 0);
  return out;
}

export function avaliarCotacao(pedidos: PedidoCotado[], cartao: Cartao | null, tetoRestante: number): Avaliacao {
  if (!cartao) return { aprovar: false, motivo: "não entendi o cartão de aprovação; nada aprovado" };
  const unidades = pedidos.flatMap((p) => Array.from({ length: p.variacoes }, () => ({ id: p.id, custo: p.custo })));
  const esperado = unidades.reduce((s, u) => s + u.custo, 0);
  if (cartao.n > unidades.length)
    return { aprovar: false, motivo: `o cartão traz mais vídeos que o pedido (${cartao.n} > ${unidades.length})` };
  if (cartao.n < 1) return { aprovar: false, motivo: "o cartão não traz nenhum vídeo" };
  if (cartao.total > tetoRestante)
    return { aprovar: false, motivo: `o total do cartão (${cartao.total}) passa do teto restante do lote (${tetoRestante})` };
  if (cartao.n === unidades.length) {
    if (cartao.total === esperado) return { aprovar: true, motivo: `${cartao.n} vídeos por ${cartao.total} créditos, como esperado` };
    const dica = cartao.total < esperado ? "menor que o esperado: pode ser 4 s ou resolução errada" : "maior que o esperado: duração ou resolução errada";
    return { aprovar: false, motivo: `custo ${dica} (esperado ${esperado}, cartão ${cartao.total})` };
  }
  const possiveis = combinacoes(unidades, cartao.n, cartao.total);
  if (!possiveis.length)
    return { aprovar: false, motivo: `custo não bate com nenhum conjunto de ${cartao.n} vídeo(s) do pedido (cartão ${cartao.total})` };
  return { aprovar: true, motivo: `${cartao.n} de ${unidades.length} vídeos, custo ${cartao.total} compatível`, possiveis };
}
