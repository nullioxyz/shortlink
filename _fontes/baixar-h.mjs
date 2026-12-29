// Fontes do template h-academia.
//   Anton   — a condensada pesada dos títulos e dos preços
//   Archivo — a grotesca do texto, variável em peso (100–900) e largura
// Rode dentro de _fontes/ e copie os .woff2 para templates/h-academia/fontes/.
//
// Tentei antes a Archivo sozinha com o eixo de LARGURA (62–125), que daria
// título condensado e texto na mesma família. O Google serve o arquivo
// inteiro sempre que o eixo wdth é pedido: 88 KB contra 53 KB das duas juntas.
// Numa página que inteira cabe em 140 KB, a economia decide.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const familias = [["anton", "Anton"], ["archivo", "Archivo:wght@400;600"]];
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
