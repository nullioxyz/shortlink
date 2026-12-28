// Escape e pequenos utilitários de texto usados pelos templates.

export function esc(valor) {
  if (valor == null) return "";
  return String(valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escape para conteúdo dentro de <script type="application/ld+json">. */
export function escJson(objeto) {
  return JSON.stringify(objeto)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/** Aspas retas -> curvas, hífen entre palavras -> travessão, reticências. */
export function tipografar(texto) {
  if (!texto) return "";
  return String(texto)
    .replace(/\.\.\./g, "…")
    .replace(/(\s)-(\s)/g, "$1—$2")
    .replace(/"([^"]*)"/g, "“$1”")
    .replace(/(\w)'(\w)/g, "$1’$2");
}

/** Texto já tipografado e escapado, pronto para o HTML. */
export const t = (valor) => esc(tipografar(valor));

/** Junta pedaços ignorando vazios. */
export const juntar = (partes, sep = "") => partes.filter(Boolean).join(sep);

/** Remove a indentação deixada pelos template literals. */
export function limpar(html) {
  return html
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
}
