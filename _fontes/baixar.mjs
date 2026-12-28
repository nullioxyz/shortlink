const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const familias = [
  ["archivo",      "Archivo:wght@400;600"],
  ["archivo-black","Archivo+Black"],
  ["anton",        "Anton"],
  ["newsreader",   "Newsreader:wght@400;600"],
  ["spectral",     "Spectral:wght@400;600"],
  ["public-sans",  "Public+Sans:wght@400;600"],
];
const { writeFile } = await import("node:fs/promises");
for (const [slug, q] of familias) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${q}&display=swap`, { headers: { "User-Agent": UA } })).text();
  // pega apenas os blocos do subset "latin"
  const blocos = css.split("/*").map(s => "/*" + s).filter(s => s.startsWith("/* latin */"));
  const urls = [...new Set(blocos.map(b => (b.match(/url\((https:[^)]+)\)/) || [])[1]).filter(Boolean))];
  const pesos = blocos.map(b => (b.match(/font-weight:\s*([^;]+);/) || [])[1]);
  console.log(slug, "urls:", urls.length, "pesos:", pesos.join(","));
  let i = 0;
  for (const u of urls) {
    const buf = Buffer.from(await (await fetch(u, { headers: { "User-Agent": UA } })).arrayBuffer());
    const nome = urls.length === 1 ? `${slug}.woff2` : `${slug}-${i}.woff2`;
    await writeFile(nome, buf);
    console.log("  ", nome, (buf.length / 1024).toFixed(1) + " KB");
    i++;
  }
}
