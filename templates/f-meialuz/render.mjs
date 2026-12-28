// f-meialuz — moda feminina, catálogo e WhatsApp.
//
// Editorial de creme morno: a assinatura da loja no alto, e daí para baixo
// tudo alinhado à esquerda. Cada título puxa uma régua fina que corre dele
// até a borda direita da coluna — é a marca da casa, no lugar do rótulo em
// caixa-alta. O catálogo é uma grade regular, e a peça entra INTEIRA no
// quadro (contain): nenhuma roupa é cortada para a grade ficar bonitinha.
//
// Os três tons da página vêm do JSON (campo "tons"), e o template funciona
// tanto escuro (café com dourado) quanto claro (um fundo dourado inteiro):
// os tons de apoio são derivados e conferidos em contraste a cada build.
//
// Nada da loja mora aqui: nome, cores, fotos, peças e links vêm do JSON.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { linkWhats } from "../../nucleo/dados.mjs";
import { misturar, contraste } from "../../nucleo/cor.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#17110d",       // café muito escuro, quase preto
  fundoAlt: "#f0e8dc",    // o creme dos respiros
  tinta: "#ece3d6",       // texto sobre o café
  corPadrao: "#c89a5b",   // dourado mostarda, fosco e chapado
  tipoSchema: "ClothingStore",
  limiteNome: 10,
  // Os três tons acima são só o padrão: o JSON troca pelo campo "tons".
  naoUsa: ["avaliacoes", "diferenciais", "vitrine", "servicos", "dataEspecial", "entrega"],
  fontes: ["cormorant-garamond.woff2", "archivo.woff2"],
};

/** O tom mais apagado que ainda passa em 4.5:1 contra o fundo dado. */
function apagar(tinta, fundo, limite = 0.45) {
  let saida = tinta;
  for (let p = 0.03; p <= limite + 0.0001; p += 0.03) {
    const c = misturar(tinta, fundo, p);
    if (contraste(c, fundo) < 4.5) break;
    saida = c;
  }
  return saida;
}

/**
 * Tons que nascem dos três do JSON. Ficam aqui, e não fixos no CSS, porque o
 * template serve tanto para a página escura (café com dourado) quanto para a
 * clara (um fundo dourado inteiro, por exemplo). Nenhum cinza é cravado: cada
 * tom é derivado e conferido contra o fundo em que vai ser usado.
 */
function tonsDerivados(d) {
  const { fundo, alt, tinta } = d.tons;
  // Tinta das faixas e dos cartões claros: entre o fundo e a tinta da página,
  // a que enxerga melhor sobre o creme. Página escura → o próprio café;
  // página clara → a tinta.
  const tintaClara = contraste(fundo, alt) >= contraste(tinta, alt) ? fundo : tinta;
  return {
    fundo,
    claro: alt,
    tinta,
    "tinta-clara": tintaClara,
    calma: apagar(tinta, fundo),
    "calma-clara": apagar(tintaClara, alt),
    fio: misturar(fundo, tinta, 0.22),
    "fio-claro": misturar(alt, tintaClara, 0.16),
  };
}

/* --- pedaços repetidos -------------------------------------------------- */

// width/height reais do arquivo: a página não pula enquanto carrega e, como
// nenhuma proporção é forçada, nenhuma peça é cortada.
const medida = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` width="${m.largura}" height="${m.altura}"` : "";
};

/** Botão. Dourado chapado com texto escuro, ou só o contorno. */
function acao(href, rotulo, apoio, classe = "") {
  if (!href) return "";
  return `<a class="acao${classe}" href="${esc(href)}" target="_blank" rel="noopener">
          <span class="acao__rotulo">${t(rotulo)}</span>
${apoio ? `          <span class="acao__apoio">${t(apoio)}</span>\n` : ""}        </a>`;
}

const selo = (horarios, recuo) =>
  horarios
    ? `${recuo}<p class="estado" hidden data-horarios='${esc(JSON.stringify(horarios))}'><span data-selo-texto></span></p>\n`
    : "";

const horas = (grupos, recuo) => grupos.length
  ? `${recuo}<dl class="loja__horas">
${grupos.map((g) => `${recuo}  <div data-dias="${esc(g.dias.join(" "))}"><dt>${esc(g.rotulo)}</dt><dd>${g.textos.map(esc).join(", ")}</dd></div>`).join("\n")}
${recuo}</dl>\n`
  : "";

/* --- seções ------------------------------------------------------------- */

function chamada(d) {
  if (!d.whatsLink) return "";
  return `    <section class="chamada" id="falar" aria-label="Falar com a loja">
      <div class="coluna">
        ${acao(d.whatsLink, "Falar no WhatsApp", d.whatsFmt || "", " acao--ouro")}
      </div>
    </section>`;
}

function momentos(d) {
  if (!d.ocasioes.length) return "";
  return `    <section class="faixa-clara momentos" aria-labelledby="t-momentos">
      <div class="coluna">
        <h2 class="titulo" id="t-momentos">${t(d.momentosTitulo)}</h2>
        <ul class="momentos__lista">
${d.ocasioes.map((o) => `          <li class="momento">
            <a class="momento__link" href="${esc(o.link || d.whatsLink)}" target="_blank" rel="noopener">
              <span class="momento__nome">${t(o.rotulo)}</span>
${o.nota ? `              <span class="momento__nota">${t(o.nota)}</span>\n` : ""}              <span class="momento__fio" aria-hidden="true"></span>
            </a>
          </li>`).join("\n")}
        </ul>
      </div>
    </section>`;
}

function catalogo(d) {
  if (!d.galeria.length) return "";
  const botao = d.galeriaBotao || "Quero esta peça";
  const nota = d.galeriaNota;
  return `    <section class="catalogo" aria-labelledby="t-catalogo">
      <div class="coluna">
        <h2 class="titulo" id="t-catalogo">${t(d.galeriaTitulo || "O catálogo")}</h2>
${nota ? `        <p class="nota">${t(nota)}</p>\n` : ""}      </div>
      <ul class="pecas">
${d.galeria.map((p, i) => {
    const alvo = p.link || d.whatsLink;
    const legenda = p.nome || `Peça ${i + 1}`;
    // object-fit: contain dentro de um quadro de proporção fixa — as fotos
    // ficam todas do mesmo tamanho sem que nenhuma peça seja cortada.
    const corpo = `            <span class="peca__quadro">
              <img src="${esc(p.src)}"${medida(d, p.src)} loading="${i < 2 ? "eager" : "lazy"}" decoding="async" alt="${esc(p.alt || legenda)}">
            </span>
            <span class="peca__texto">
              <span class="peca__dados">
                <span class="peca__nome">${t(legenda)}</span>
${p.detalhe ? `                <span class="peca__detalhe">${t(p.detalhe)}</span>\n` : ""}              </span>
`;
    // Sem WhatsApp nenhum o cartão fica na página do mesmo jeito, só não vira link.
    const miolo = alvo
      ? `          <a class="peca__link" href="${esc(alvo)}" target="_blank" rel="noopener">
${corpo}              <span class="peca__acao">${t(botao)}<span class="so-leitor"> — ${t(legenda)}</span></span>
            </span>
          </a>`
      : `          <div class="peca__link">
${corpo}            </span>
          </div>`;
    return `        <li class="peca">\n${miolo}\n        </li>`;
  }).join("\n")}
      </ul>
    </section>`;
}

function envio(d) {
  if (!d.envio) return "";
  const alvo = linkWhats(d.whats, d.envio.mensagem, d.whatsDireto);
  return `    <section class="faixa-clara envio" aria-labelledby="t-envio">
      <div class="coluna">
        <h2 class="titulo" id="t-envio">${t(d.envio.titulo)}</h2>
${d.envio.texto ? `        <p class="corpo">${t(d.envio.texto)}</p>\n` : ""}        ${acao(alvo, d.envio.botao, "WhatsApp", " acao--contorno")}
      </div>
    </section>`;
}

function lojas(d) {
  if (!d.unidades.length) return "";
  return `    <section class="lojas" id="lojas" aria-labelledby="t-lojas">
      <div class="coluna">
        <h2 class="titulo" id="t-lojas">${t(d.unidades.length > 1 ? "As lojas" : "A loja")}</h2>
${d.unidades.map((u) => `        <article class="loja">
          <h3 class="loja__nome">${t(u.nome)}</h3>
${selo(u.horarios, "          ")}${
    u.endereco ? `          <address class="loja__dado">${t(u.endereco.linha1)}${u.endereco.linha2 ? `<br>${t(u.endereco.linha2)}` : ""}${u.endereco.cep ? `<br>CEP ${esc(u.endereco.cep)}` : ""}</address>\n` : ""
  }${u.nota ? `          <p class="loja__dado">${t(u.nota)}</p>\n` : ""}${
    u.telefoneLink ? `          <p class="loja__dado">Telefone <a href="${esc(u.telefoneLink)}">${esc(u.telefoneFmt)}</a></p>\n` : ""
  }${u.mapa ? `          <p class="loja__dado"><a href="${esc(u.mapa)}" target="_blank" rel="noopener">Ver no mapa</a></p>\n` : ""
  }${horas(u.horariosGrupos, "          ")}          ${acao(u.link, "Falar no WhatsApp", u.whatsFmt || "", " acao--ouro")}
        </article>`).join("\n")}
      </div>
    </section>`;
}

/** Marca com uma loja só, que preencheu endereço e horário na raiz do JSON. */
function enderecoSolto(d) {
  if (d.unidades.length) return "";
  if (!d.endereco && !d.horariosGrupos.length && !d.mapa) return "";
  return `    <section class="lojas" id="lojas" aria-labelledby="t-loja">
      <div class="coluna">
        <h2 class="titulo" id="t-loja">A loja</h2>
        <article class="loja">
${selo(d.horarios, "          ")}${
    d.endereco ? `          <address class="loja__dado">${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}${d.endereco.cep ? `<br>CEP ${esc(d.endereco.cep)}` : ""}</address>\n` : ""
  }${d.telefoneLink ? `          <p class="loja__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>\n` : ""
  }${d.mapa ? `          <p class="loja__dado"><a href="${esc(d.mapa)}" target="_blank" rel="noopener">Ver no mapa</a></p>\n` : ""
  }${horas(d.horariosGrupos, "          ")}${d.aviso ? `          <p class="nota">${t(d.aviso)}</p>\n` : ""}        </article>
      </div>
    </section>`;
}

function lojaVirtual(d) {
  if (!d.atendimento) return "";
  return `    <section class="virtual" aria-labelledby="t-virtual">
      <div class="coluna">
        <h2 class="titulo" id="t-virtual">${t(d.atendimento.rotulo)}</h2>
${d.atendimento.nota ? `        <p class="corpo">${t(d.atendimento.nota)}</p>\n` : ""}        ${acao(d.atendimento.link, "Abrir a loja virtual", "", " acao--contorno")}
      </div>
    </section>`;
}

function redes(d) {
  const itens = juntar([
    d.instagramLink && `          <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">Instagram</a>`,
    d.tiktokLink && `          <a href="${esc(d.tiktokLink)}" target="_blank" rel="noopener">TikTok</a>`,
    d.facebookLink && `          <a href="${esc(d.facebookLink)}" target="_blank" rel="noopener">Facebook</a>`,
  ], "\n");
  if (!itens) return "";
  return `    <section class="redes" aria-labelledby="t-redes">
      <div class="coluna">
        <h2 class="titulo" id="t-redes">Onde a gente posta</h2>
        <div class="redes__lista">
${itens}
        </div>
      </div>
    </section>`;
}

/* --- página ------------------------------------------------------------- */

export function render(d) {
  const tituloMomentos = d.momentosTitulo || "Por momento";
  const linha = juntar([d.ramo, d.desde && `desde ${d.desde}`], ", ");

  const rodapeDados = juntar([
    d.telefoneLink && `        <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.email && `        <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `        <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
    d.registro && `        <p class="rodape__dado">${t(d.registro)}</p>`,
  ], "\n");

  const temHorario = Boolean(d.horarios) || d.unidades.some((u) => u.horarios);

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: d.tons.fundo, vars: tonsDerivados(d) })}
</head>
<body>
${d.whatsLink ? `  <a class="pular" href="#falar">Ir direto para o WhatsApp</a>\n` : ""}
  <header class="capa${d.foto ? "" : " capa--so-marca"}">
${d.foto ? `    <img class="capa__foto" src="${esc(d.foto)}"${medida(d, d.foto)} decoding="async" fetchpriority="high" alt="${esc(d.fotoAlt || `Peças à venda na ${d.nome}`)}">\n` : ""}    <div class="coluna capa__texto">
${d.logo
    ? `      <img class="marca" src="${esc(d.logo)}"${medida(d, d.logo)} decoding="async" alt="${esc(d.nome)}">\n`
    : `      <p class="marca marca--texto">${t(d.nome)}</p>\n`
  }${d.slogan ? `      <p class="capa__frase">${t(d.slogan)}</p>\n` : ""
  }${linha ? `      <p class="capa__linha">${t(linha)}</p>\n` : ""}${selo(d.horarios, "      ")}    </div>
  </header>

${chamada(d)}
${momentos({ ...d, momentosTitulo: tituloMomentos })}
${catalogo(d)}
${envio(d)}
${lojas(d)}
${enderecoSolto(d)}
${lojaVirtual(d)}
${redes(d)}

  <footer class="rodape">
    <div class="coluna">
      <div class="rodape__interno">
        <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco && !d.unidades.length ? `        <address class="rodape__dado">${t(d.endereco.completo)}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}${
    linha || d.cidadeUf ? `        <p class="rodape__creditos">${t(juntar([linha, d.cidadeUf], " — "))}</p>\n` : ""
  }      </div>
    </div>
  </footer>
${temHorario ? `  <script src="aberto.js" defer></script>\n` : ""}</body>
</html>
`;
}
