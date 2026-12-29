// Fontes do template g-forno.
//   Playfair Display — a serifa de contraste alto dos títulos e endereços
//   Jost             — a geométrica de caixa-alta espaçada dos bairros
// Rode dentro de _fontes/ e copie os .woff2 para templates/g-forno/fontes/.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const familias = [["playfair-display", "Playfair+Display:wght@400;500;700"], ["jost", "Jost:wght@300;400;500"]];
const { writeFile } = await import("node:fs/promises");
for (const [slug, q] of familias) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${q}&display=swap`, { headers: { "User-Agent": UA } })).text();
  const blocos = css.split("/*").map((s) => "/*" + s).filter((s) => s.startsWith("/* latin */"));
  const urls = [...new Set(blocos.map((b) => (b.match(/url\((https:[^)]+)\)/) || [])[1]).filter(Boolean))];
  console.log(slug, "arquivos:", urls.length);
  let i = 0;
  for (const u of urls) {
    const buf = Buffer.from(await (await fetch(u, { headers: { "User-Agent": UA } })).arrayBuffer());
    const nome = urls.length === 1 ? `${slug}.woff2` : `${slug}-${i}.woff2`;
    await writeFile(nome, buf);
    console.log("  ", nome, (buf.length / 1024).toFixed(1) + " KB");
    i++;
  }
}
