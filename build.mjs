#!/usr/bin/env node
// Gera a página estática de um cliente.
//
//   node build.mjs cliente.json a-oficina
//   node build.mjs exemplos/b-hamburgueria.json b-vitrine --saida dist-burger
//
// Node puro, zero dependências. Saída: HTML real, sem renderização por JS.

import { readFile, writeFile, mkdir, rm, cp, stat, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizar } from "./nucleo/dados.mjs";
import { limpar } from "./nucleo/html.mjs";
import { dimensoesDe } from "./nucleo/imagem.mjs";
import { createHash } from "node:crypto";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES = path.join(RAIZ, "templates");

const cores = { erro: "\x1b[31m", aviso: "\x1b[33m", ok: "\x1b[32m", fraco: "\x1b[2m", fim: "\x1b[0m" };
const avisos = [];
// Dimensões reais de cada imagem copiada, para o template não chutar o
// width/height e a página não pular enquanto carrega.
const medidas = {};
const diga = (m) => console.log(m);
const avise = (m) => { avisos.push(m); };

function ajuda(erro) {
  if (erro) console.error(`${cores.erro}✗ ${erro}${cores.fim}\n`);
  console.log(`uso: node build.mjs <cliente.json> <template> [--saida pasta]

templates disponíveis:
  a-oficina    utilitário, de balcão — serviço manual
  b-vitrine    calor e apetite — comida, beleza, comércio de bairro
  c-cartao     sóbrio e confiável — profissionais e clínicas
  d-floricultura  flores e plantas — pedido por ocasião, com vitrine
  e-moda          moda feminina — editorial, com seletor de loja
  f-meialuz       moda feminina — café escuro e dourado, com catálogo de peças
  g-forno         padaria, doceria, lanche — a placa esmaltada e o endereçário
  h-academia      academia — piso escuro, letreiro condensado e grade de aulas

exemplo:
  node build.mjs exemplos/a-alinhamento.json a-oficina`);
  process.exit(erro ? 1 : 0);
}

async function tamanhoDe(dir) {
  let total = 0;
  const itens = await readdir(dir, { withFileTypes: true });
  for (const i of itens) {
    const p = path.join(dir, i.name);
    if (i.isDirectory()) total += await tamanhoDe(p);
    else total += (await stat(p)).size;
  }
  return total;
}

const kb = (b) => `${(b / 1024).toFixed(1)} KB`;

/** Copia uma imagem citada no JSON e devolve o caminho relativo válido. */
async function copiarImagem(ref, baseJson, saida, rotulo) {
  if (!ref) return "";
  if (/^https?:\/\//i.test(ref)) return ref;
  const origem = path.resolve(baseJson, ref);
  if (!existsSync(origem)) {
    avise(`imagem de ${rotulo} não encontrada: ${ref} — a página foi gerada sem ela`);
    return "";
  }
  const destino = path.join(saida, ref);
  await mkdir(path.dirname(destino), { recursive: true });
  await cp(origem, destino);
  const dim = dimensoesDe(await readFile(origem));
  if (dim) medidas[ref] = dim;
  else avise(`não consegui ler as dimensões de ${ref} — confira se é WebP, JPEG ou PNG`);
  return ref;
}

async function main() {
  const argv = process.argv.slice(2);
  if (!argv.length || argv.includes("-h") || argv.includes("--help")) ajuda();

  const posicionais = [];
  let saidaArg = "dist";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--saida") saidaArg = argv[++i] ?? "dist";
    else posicionais.push(argv[i]);
  }
  const [arquivoJson, nomeTemplate] = posicionais;
  if (!arquivoJson) ajuda("informe o arquivo de dados do cliente");
  if (!nomeTemplate) ajuda("informe o template");

  const caminhoJson = path.resolve(process.cwd(), arquivoJson);
  if (!existsSync(caminhoJson)) ajuda(`arquivo não encontrado: ${arquivoJson}`);

  const pastaTemplate = path.join(TEMPLATES, nomeTemplate);
  if (!existsSync(path.join(pastaTemplate, "render.mjs"))) {
    ajuda(`template desconhecido: ${nomeTemplate}`);
  }

  let bruto;
  try {
    bruto = JSON.parse(await readFile(caminhoJson, "utf8"));
  } catch (e) {
    ajuda(`o JSON tem um erro de sintaxe — ${e.message}`);
  }

  const template = await import(path.join(pastaTemplate, "render.mjs"));
  const dados = normalizar(bruto, template.base);

  // Checagens úteis antes de gerar.
  if (!bruto?.nome) avise("sem “nome” no JSON — usei um texto provisório");
  if (!dados.whats && !dados.whatsDireto) {
    avise("sem WhatsApp válido — o botão principal não foi gerado");
  } else if (!dados.mensagemPronta) {
    avise("o WhatsApp veio como link pronto, sem número — a mensagem vai anexada, mas o atalho pode ignorá-la: TESTE no celular antes de entregar, ou peça o número com DDD para a mensagem ser garantida");
  }
  const temHorario = dados.horarios || (dados.unidades ?? []).some((u) => u.horarios);
  if (!temHorario) avise("sem horários — a seção e o selo “Aberto agora” não aparecem");
  if (!bruto?.og) {
    avise("sem imagem de compartilhamento (campo “og”) — o link no WhatsApp e no Instagram sai sem foto");
  }
  if (bruto?.og && !dados.site) {
    avise("tem imagem “og” mas falta o campo “site” — alguns apps só aceitam URL absoluta na prévia do link");
  }
  for (const campo of template.base.naoUsa ?? []) {
    const valor = bruto?.[campo];
    const temAlgo = Array.isArray(valor) ? valor.length > 0 : Boolean(valor);
    if (temAlgo) avise(`o template ${nomeTemplate} não desenha “${campo}” — esse dado não aparece na página`);
  }
  if (dados.paleta.sobreContraste < 4.5) {
    avise(`contraste do texto sobre a cor de destaque ficou em ${dados.paleta.sobreContraste}:1 — use-a só em textos grandes ou escolha outra`);
  }

  const saida = path.resolve(process.cwd(), saidaArg);
  await rm(saida, { recursive: true, force: true });
  await mkdir(saida, { recursive: true });

  // Imagens primeiro: o render precisa saber o que sobrou.
  const baseJson = path.dirname(caminhoJson);
  dados.logo = await copiarImagem(dados.logo, baseJson, saida, "logo");
  dados.foto = await copiarImagem(dados.foto, baseJson, saida, "foto");
  dados.og = await copiarImagem(dados.og, baseJson, saida, "compartilhamento");
  for (const produto of dados.vitrine ?? []) {
    produto.foto = await copiarImagem(produto.foto, baseJson, saida, `produto “${produto.nome}”`);
  }
  for (const unidade of dados.unidades ?? []) {
    for (const v of unidade.vendedoras ?? []) {
      v.foto = await copiarImagem(v.foto, baseJson, saida, `foto de ${v.nome}`);
    }
  }
  for (const [i, item] of (dados.galeria ?? []).entries()) {
    item.src = await copiarImagem(item.src, baseJson, saida, `galeria (foto ${i + 1})`);
  }
  if (dados.galeria) dados.galeria = dados.galeria.filter((g) => g.src);

  dados.medidas = medidas;
  // Marca de versão derivada do próprio CSS: o navegador do cliente não fica
  // servindo a folha antiga depois de um novo deploy.
  dados.versao = createHash("sha1")
    .update(await readFile(path.join(pastaTemplate, "estilo.css")))
    .digest("hex")
    .slice(0, 8);

  const html = limpar(template.render(dados));
  await writeFile(path.join(saida, "index.html"), html, "utf8");

  await cp(path.join(pastaTemplate, "estilo.css"), path.join(saida, "estilo.css"));
  // Só copia o script se a página realmente o chamou (sem horários, não chama).
  if (template.base.usaScript !== false && html.includes('src="aberto.js"')) {
    await cp(path.join(RAIZ, "nucleo", "aberto.js"), path.join(saida, "aberto.js"));
  }
  const fontes = template.base.fontes ?? [];
  if (fontes.length) {
    await mkdir(path.join(saida, "fontes"), { recursive: true });
    for (const f of fontes) {
      await cp(path.join(pastaTemplate, "fontes", f), path.join(saida, "fontes", f));
    }
    // A licença das fontes viaja junto: é o que a OFL exige na redistribuição.
    await cp(path.join(RAIZ, "nucleo", "fontes", "LICENCA.txt"), path.join(saida, "fontes", "LICENCA.txt"));
  }
  if (existsSync(path.join(pastaTemplate, "extras"))) {
    await cp(path.join(pastaTemplate, "extras"), saida, { recursive: true });
  }
  await writeFile(
    path.join(saida, "robots.txt"),
    dados.indexar
      ? `User-agent: *\nAllow: /\n${dados.site ? `Sitemap: ${dados.site}/sitemap.xml\n` : ""}`
      : "User-agent: *\nDisallow: /\n",
    "utf8"
  );

  const total = await tamanhoDe(saida);
  const htmlBytes = (await stat(path.join(saida, "index.html"))).size;
  diga(`${cores.ok}✓${cores.fim} ${dados.nome} · ${nomeTemplate} → ${path.relative(process.cwd(), saida) || "."}/`);
  diga(`${cores.fraco}  index.html ${kb(htmlBytes)} · total ${kb(total)}${cores.fim}`);
  if (!dados.indexar) diga(`${cores.fraco}  indexar: false — a página saiu com noindex${cores.fim}`);
  for (const a of avisos) diga(`${cores.aviso}  ! ${a}${cores.fim}`);
}

main().catch((e) => {
  console.error(`${cores.erro}✗ ${e.stack || e.message}${cores.fim}`);
  process.exit(1);
});
