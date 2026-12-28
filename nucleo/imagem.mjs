// Lê largura e altura direto do cabeçalho do arquivo, sem dependência nenhuma.
// Serve para a vitrine sair com width/height corretos e não pular na rolagem.

function png(b) {
  if (b.length < 24) return null;
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  return { largura: b.readUInt32BE(16), altura: b.readUInt32BE(20) };
}

function gif(b) {
  if (b.length < 10 || b.toString("ascii", 0, 3) !== "GIF") return null;
  return { largura: b.readUInt16LE(6), altura: b.readUInt16LE(8) };
}

function jpeg(b) {
  if (b.length < 4 || b.readUInt16BE(0) !== 0xffd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marcador = b[i + 1];
    // SOF0–SOF3, SOF5–SOF7, SOF9–SOF11, SOF13–SOF15 trazem as dimensões.
    const ehSOF = marcador >= 0xc0 && marcador <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marcador);
    if (ehSOF) return { altura: b.readUInt16BE(i + 5), largura: b.readUInt16BE(i + 7) };
    if (marcador === 0xd8 || marcador === 0x01 || (marcador >= 0xd0 && marcador <= 0xd7)) {
      i += 2;
      continue;
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

function webp(b) {
  if (b.length < 30) return null;
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") return null;
  const tipo = b.toString("ascii", 12, 16);
  if (tipo === "VP8 ") {
    return { largura: b.readUInt16LE(26) & 0x3fff, altura: b.readUInt16LE(28) & 0x3fff };
  }
  if (tipo === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { largura: (bits & 0x3fff) + 1, altura: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (tipo === "VP8X") {
    const ler24 = (o) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);
    return { largura: ler24(24) + 1, altura: ler24(27) + 1 };
  }
  return null;
}

/** SVG é texto: lê width/height ou, na falta, o viewBox. */
function svg(b) {
  const inicio = b.subarray(0, 2048).toString("utf8");
  if (!/<svg[\s>]/i.test(inicio)) return null;
  const num = (v) => {
    const n = parseFloat(String(v).replace(/[^0-9.+-].*$/, ""));
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  };
  const w = num((inicio.match(/\swidth\s*=\s*["']([^"']+)/i) || [])[1]);
  const h = num((inicio.match(/\sheight\s*=\s*["']([^"']+)/i) || [])[1]);
  if (w && h) return { largura: w, altura: h };
  const vb = (inicio.match(/viewBox\s*=\s*["']([^"']+)/i) || [])[1];
  if (vb) {
    const p = vb.trim().split(/[\s,]+/).map(Number);
    if (p.length === 4 && p[2] > 0 && p[3] > 0) {
      return { largura: Math.round(p[2]), altura: Math.round(p[3]) };
    }
  }
  return null;
}

/** Devolve { largura, altura } ou null se o formato não for reconhecido. */
export function dimensoesDe(buffer) {
  for (const leitor of [png, gif, jpeg, webp, svg]) {
    try {
      const r = leitor(buffer);
      if (r && r.largura > 0 && r.altura > 0) return r;
    } catch { /* arquivo truncado ou formato inesperado: segue para o próximo */ }
  }
  return null;
}
