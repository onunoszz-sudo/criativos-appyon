// Lote de exemplo para os testes (spec 052). Os textos vêm do pedido real da Mary de 30/11 (fixtures/pedido_3_falas.txt).
import { dirname, join, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const FIXTURES = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "testes", "fixtures");
export const fixture = (nome: string) => readFileSync(join(FIXTURES, nome), "utf8");

export const PROMPT_COMUM =
  "The attached image is the first frame. Same woman, same clothes (navy blue t-shirt with the big USA print, seatbelt), same long straight black hair and small gold hoop earrings, exactly as in the first frame; she drives the car while talking with the car always moving. She says the SPOKEN DIALOGUE EXACTLY ONCE with perfect lip sync.";

export function loteExemplo(): any {
  return {
    lote: "M224",
    conta: "conta1",
    projeto: "https://flow.google.com/project/abc123",
    pasta: "C:/videos/lote_M224/takes",
    teto_creditos: 60,
    prompt_comum: PROMPT_COMUM,
    padrao: { modelo: "Omni 1.1 Flash", resolucao: "360p", duracao_s: 8, variacoes: 1, upscale: true },
    blocos: [
      { id: "b01", tipo: "fala", frame: "asset:mary_carro", descricao_frame: "a Mary no banco do motorista", duracao_s: 6, fala: "Keep your mouth shut after watching this. Don't tell anyone." },
      { id: "b02", tipo: "fala", frame: "asset:mary_carro", descricao_frame: "a Mary no banco do motorista", duracao_s: 10, fala: "Not every woman is going to see this on December first, second, or third. I don't know your name, but don't scroll." },
      { id: "b03", tipo: "fala", frame: "asset:mary_carro", descricao_frame: "a Mary no banco do motorista", duracao_s: 6, fala: "Because if this reached you today, it reached you as a final warning." },
      { id: "hA", tipo: "hook", frame: "C:/imgs/pote.jpg", descricao_frame: "a mulher segurando o pote no carro", duracao_s: 6, par: "hB", prompt: "The woman holds the airtight glass jar of ground cinnamon toward the camera, flips open the metal wire clasp." },
      { id: "hB", tipo: "hook", frame: "C:/imgs/portaluvas.jpg", descricao_frame: "a mao despejando canela no porta-luvas com dinheiro", duracao_s: 6, par: "hA", prompt: "Close-up inside the car: the woman's hand tilts the open jar and pours ground cinnamon onto the dollar bills in the glovebox." },
    ],
  };
}
