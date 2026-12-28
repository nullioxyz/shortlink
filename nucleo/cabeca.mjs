// <head> comum aos três templates: SEO, Open Graph, JSON-LD e pré-carga das
// fontes auto-hospedadas.

import { esc, escJson } from "./html.mjs";

/** Favicon em SVG embutido: iniciais sobre a cor de destaque, zero arquivos. */
function favicon(d) {
  const ignorar = new Set(["de", "da", "do", "das", "dos", "e"]);
  const iniciais = d.nome.split(/\s+/)
    .filter((p) => p && !ignorar.has(p.toLowerCase()))
    .map((p) => p[0]).join("").toUpperCase().slice(0, 2) || "•";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect width="64" height="64" fill="${d.paleta.cor}"/>` +
    `<text x="32" y="44" font-family="Helvetica,Arial,sans-serif" font-size="34" font-weight="700" ` +
    `text-anchor="middle" fill="${d.paleta.sobre}">${iniciais}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * @param {object} opcoes
 * @param {string[]} opcoes.fontes  woff2 a pré-carregar
 * @param {string}   opcoes.tema    cor da barra do navegador
 * @param {object}   opcoes.vars    variáveis CSS extras do template, já
 *   calculadas pelo render (tons derivados, por exemplo). Template que não
 *   passa nada continua recebendo exatamente o mesmo <style> de antes.
 */
export function cabeca(d, { fontes = [], tema, vars = {} }) {
  const url = d.site || "";
  const ogImg = d.og ? (url ? `${url}/${d.og.replace(/^\//, "")}` : d.og) : "";
  const p = d.paleta;

  const preload = fontes
    .map((f) => `  <link rel="preload" href="fontes/${esc(f)}" as="font" type="font/woff2" crossorigin>`)
    .join("\n");

  return `  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(d.titulo)}</title>
${d.descricao ? `  <meta name="description" content="${esc(d.descricao)}">\n` : ""}${
    d.indexar ? "" : `  <meta name="robots" content="noindex, nofollow">\n`
  }  <meta name="theme-color" content="${esc(tema)}">
${url ? `  <link rel="canonical" href="${esc(url)}/">\n` : ""}  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(d.nome)}">
  <meta property="og:title" content="${esc(d.titulo)}">
${d.descricao ? `  <meta property="og:description" content="${esc(d.descricao)}">\n` : ""}${
    url ? `  <meta property="og:url" content="${esc(url)}/">\n` : ""
  }${ogImg ? `  <meta property="og:image" content="${esc(ogImg)}">\n  <meta property="og:image:alt" content="${esc(d.nome)}">\n` : ""}  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="${ogImg ? "summary_large_image" : "summary"}">
${preload ? preload + "\n" : ""}  <link rel="icon" href="${favicon(d)}">
  <link rel="stylesheet" href="estilo.css${d.versao ? `?v=${d.versao}` : ""}">
  <style>
    :root {
      --nome-ajuste: ${d.ajusteNome};
      --cor: ${p.cor};
      --cor-alt: ${p.alt};
      --cor-sobre: ${p.sobre};
      --cor-texto: ${p.texto};
      --cor-borda: ${p.borda};
      --cor-forte: ${p.forte};
      --cor-veu: ${p.veu};
      --cor-fraca: ${p.fraca};
${Object.entries(vars).map(([k, v]) => `      --${k}: ${v};`).join("\n")}${Object.keys(vars).length ? "\n" : ""}    }
  </style>
  <script type="application/ld+json">${escJson(d.jsonLd)}</script>`;
}
