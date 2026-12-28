// Ferramentas de cor: contraste WCAG e derivação de tokens a partir de uma
// única cor de destaque vinda do cliente.json.

const hex3 = /^#([0-9a-f]{3})$/i;
const hex6 = /^#([0-9a-f]{6})$/i;

export function lerHex(valor, padrao) {
  if (typeof valor !== "string") return padrao;
  const v = valor.trim();
  const curto = v.match(hex3);
  if (curto) {
    const [r, g, b] = curto[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const longo = v.match(hex6);
  return longo ? `#${longo[1].toLowerCase()}` : padrao;
}

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function paraHex([r, g, b]) {
  const c = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function luminancia(hex) {
  const canal = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(hex);
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

export function contraste(a, b) {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function misturar(a, b, peso) {
  const ra = rgb(a);
  const rb = rgb(b);
  return paraHex(ra.map((v, i) => v + (rb[i] - v) * peso));
}

// Escurece (ou clareia) a cor em passos de 4% até atingir o contraste pedido
// contra o fundo. Devolve a própria cor se ela já passa.
function ajustarAte(cor, fundo, alvo, rumo) {
  let atual = cor;
  for (let p = 0; p <= 1.0001; p += 0.04) {
    atual = misturar(cor, rumo, p);
    if (contraste(atual, fundo) >= alvo) return atual;
  }
  return atual;
}

/**
 * Deriva os tokens de destaque garantindo AA em todos os usos.
 * @param {string} cor   cor de destaque do cliente
 * @param {string} fundo fundo da página no template
 * @param {string} tinta cor de texto principal do template
 * @param {string} fundoAlt fundo da faixa secundária (cabeçalho/rodapé escuro)
 */
export function tokensDeCor(cor, fundo, tinta, fundoAlt) {
  const claro = "#ffffff";
  const escuro = "#000000";
  const fundoClaro = luminancia(fundo) > 0.4;

  // Texto que fica POR CIMA da cor de destaque (botão preenchido): escolhe o
  // candidato da própria paleta com maior contraste, e só recorre ao preto puro
  // se nenhum deles passar em AA.
  const candidatos = [tinta, fundo, claro, escuro];
  let sobre = candidatos.find((c) => contraste(cor, c) >= 4.5);
  if (!sobre) {
    sobre = candidatos[0];
    for (const c of candidatos) if (contraste(cor, c) > contraste(cor, sobre)) sobre = c;
  }

  // Cor de destaque usada como TEXTO sobre o fundo da página: precisa de 4.5.
  const texto = contraste(cor, fundo) >= 4.5
    ? cor
    : ajustarAte(cor, fundo, 4.5, fundoClaro ? escuro : claro);

  // Variante para bordas e hover: 3:1 basta (elemento gráfico).
  const borda = contraste(cor, fundo) >= 3
    ? cor
    : ajustarAte(cor, fundo, 3, fundoClaro ? escuro : claro);

  // Mesma cor, mas legível sobre a faixa secundária (quase sempre escura).
  const alt = fundoAlt
    ? (contraste(cor, fundoAlt) >= 4.5
        ? cor
        : ajustarAte(cor, fundoAlt, 4.5, luminancia(fundoAlt) > 0.4 ? escuro : claro))
    : texto;

  return {
    cor,
    alt,
    sobre,
    sobreContraste: Number(contraste(cor, sobre).toFixed(2)),
    texto,
    borda,
    forte: misturar(cor, escuro, 0.22),
    veu: misturar(cor, fundo, 0.72),
    fraca: misturar(cor, fundo, 0.86),
  };
}
