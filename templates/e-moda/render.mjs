// e-moda — "escolha sua loja"
// Editorial de moda com seletor de unidade em rádio puro de CSS: a cliente
// escolhe a loja e todos os botões abaixo passam a apontar para ela, sem JS.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { linkWhats } from "../../nucleo/dados.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#f3f3f1",
  fundoAlt: "#1a1715",
  tinta: "#1a1715",
  corPadrao: "#6e1e33",
  tipoSchema: "ClothingStore",
  limiteNome: 11,
  // Campos que este template não desenha — o build avisa se vierem no JSON.
  naoUsa: ["avaliacoes", "diferenciais", "vitrine", "servicos", "dataEspecial", "foto"],
  fontes: ["bodoni-moda.woff2", "jost.woff2"],
};

const dim = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` width="${m.largura}" height="${m.altura}"` : "";
};

/**
 * Trava a proporção do quadro na do arquivo. Sem isso o `cover` corta a peça
 * quando a foto do cliente não vem exatamente em 3:4 — e recortar roupa não
 * é opção numa página de moda.
 */
const proporcao = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` style="aspect-ratio: ${m.largura} / ${m.altura}"` : "";
};

/* --- seletor de loja ---------------------------------------------------- */

function seletor(d) {
  if (d.unidades.length < 2) return "";
  return `          <div class="seletor__caixa">
            <fieldset class="seletor">
              <legend class="seletor__titulo">Escolha sua loja</legend>
              <div class="seletor__opcoes">
${d.unidades.map((u, i) => `                <input class="radio-loja" type="radio" name="loja" id="loja-${i}"${i === 0 ? " checked" : ""}>
                <label class="seletor__opcao" for="loja-${i}">${t(u.nome)}</label>`).join("\n")}
              </div>
            </fieldset>
${d.unidades.filter((u) => u.vendedoras.length).map((u, i) => `            <div class="equipe" data-loja="${d.unidades.indexOf(u)}">
              <p class="equipe__titulo">Quem atende</p>
              <ul class="equipe__lista">
${u.vendedoras.map((v) => `                <li>
                  <a class="pessoa" href="${esc(v.link)}" target="_blank" rel="noopener">
${v.foto
    ? `                    <img class="pessoa__foto" src="${esc(v.foto)}"${dim(d, v.foto)} loading="lazy" decoding="async" alt="${esc(v.fotoAlt || v.nome)}">`
    : `                    <span class="pessoa__foto pessoa__foto--marca">${d.logo ? `<img src="${esc(d.logo)}"${dim(d, d.logo)} loading="lazy" decoding="async" alt="">` : ""}</span>`}
                    <span class="pessoa__nome">${t(v.nome)}</span>
${v.funcao ? `                    <span class="pessoa__funcao">${t(v.funcao)}</span>\n` : ""}                  </a>
                </li>`).join("\n")}
              </ul>
            </div>`).join("\n")}
          </div>`;
}

/** Um link por unidade; o seletor esconde os que não são da loja escolhida. */
function porUnidade(d, montar) {
  const lista = d.unidades.length ? d.unidades : [{ nome: "", id: "u0", whats: d.whats }];
  return lista.map((u, i) => montar(u, i, d.unidades.length > 1 ? ` data-loja="${i}"` : "")).join("\n");
}

/* --- seções ------------------------------------------------------------- */

function unidades(d) {
  if (!d.unidades.length) return "";
  return `    <section class="coluna unidades" id="lojas" aria-labelledby="t-lojas">
      <span class="marca-secao" aria-hidden="true"></span>
      <h2 class="titulo" id="t-lojas">${d.unidades.length > 1 ? "Sua loja" : "A loja"}</h2>
      <div class="unidades__lista">
${d.unidades.map((u, i) => `        <article class="unidade"${d.unidades.length > 1 ? ` data-loja="${i}"` : ""}>
          <h3 class="unidade__nome">${t(u.nome)}</h3>
${u.horarios ? `          <p class="estado" hidden data-horarios='${esc(JSON.stringify(u.horarios))}'><span data-selo-texto></span></p>\n` : ""}
${u.endereco ? `          <p class="unidade__dado">${t(u.endereco.linha1)}${u.endereco.linha2 ? `<br>${t(u.endereco.linha2)}` : ""}</p>\n` : ""}${
    u.nota ? `          <p class="unidade__dado">${t(u.nota)}</p>\n` : ""
  }${u.telefoneLink ? `          <p class="unidade__dado">Telefone <a href="${esc(u.telefoneLink)}">${esc(u.telefoneFmt)}</a></p>\n` : ""}${
    u.mapa ? `          <p class="unidade__dado"><a href="${esc(u.mapa)}" target="_blank" rel="noopener">Ver no mapa</a></p>\n` : ""
  }${u.horariosGrupos.length ? `          <dl class="unidade__horas">
${u.horariosGrupos.map((g) => `            <div><dt>${esc(g.rotulo)}</dt><dd>${g.textos.map(esc).join(", ")}</dd></div>`).join("\n")}
          </dl>\n` : ""}          <p class="unidade__acao">
            <a class="acao" href="${esc(u.link)}" target="_blank" rel="noopener">
              <span>Falar no WhatsApp<span class="so-leitor"> — unidade ${t(u.nome)}</span></span>
              <small>${esc(u.whatsFmt)}</small>
            </a>
          </p>
        </article>`).join("\n")}
      </div>
    </section>`;
}

/** Catálogo de peças: a primeira abre a grade; cada uma leva ao WhatsApp. */
function catalogo(d) {
  if (!d.galeria.length) return "";
  const peca = (f, i) => `        <li class="peca">
          <img class="peca__foto" src="${esc(f.src)}"${dim(d, f.src)}${
    i === 0 ? ' decoding="async" fetchpriority="high"' : ' loading="lazy" decoding="async"'
  } alt="${esc(f.alt || f.nome)}">
${f.nome || f.mensagem ? `          <div class="peca__corpo">
${f.nome ? `            <p class="peca__nome">${t(f.nome)}</p>\n` : ""}${
      f.detalhe ? `            <p class="peca__detalhe">${t(f.detalhe)}</p>\n` : ""
    }${f.mensagem ? porUnidade(d, (u, j, attr) => `            <a class="peca__pedir"${attr} href="${esc(linkWhats(u.whats, f.mensagem))}" target="_blank" rel="noopener">
              Perguntar sobre esta peça<span class="acao__loja so-leitor"> — loja ${t(u.nome)}</span>
            </a>`) : ""}
          </div>\n` : ""}        </li>`;

  return `    <section class="catalogo-secao" aria-labelledby="t-catalogo">
      <div class="coluna">
        <span class="marca-secao" aria-hidden="true"></span>
        <h2 class="titulo" id="t-catalogo">Catálogo</h2>
${d.catalogoNota ? `        <p class="extra__nota">${t(d.catalogoNota)}</p>\n` : ""}      </div>
      <ul class="catalogo">
${d.galeria.map(peca).join("\n")}
      </ul>
    </section>`;
}

function envio(d) {
  if (!d.envio) return "";
  return `    <section class="envio" aria-labelledby="t-envio">
      <div class="coluna">
        <span class="marca-secao" aria-hidden="true"></span>
        <h2 class="envio__titulo" id="t-envio">${t(d.envio.titulo)}</h2>
${d.envio.texto ? `        <p class="envio__texto">${t(d.envio.texto)}</p>\n` : ""}${
    porUnidade(d, (u, i, attr) => `        <a class="acao"${attr} href="${esc(linkWhats(u.whats, d.envio.mensagem))}" target="_blank" rel="noopener">
          <span>${t(d.envio.botao)}<span class="acao__loja so-leitor"> — loja ${t(u.nome)}</span></span>
          <small>WhatsApp</small>
        </a>`)
  }
      </div>
    </section>`;
}

function ocasioes(d) {
  if (!d.ocasioes.length) return "";
  return `    <section class="coluna ocasioes" aria-labelledby="t-ocasioes">
      <span class="marca-secao" aria-hidden="true"></span>
      <h2 class="titulo" id="t-ocasioes">O que você procura</h2>
${d.unidades.length > 1 ? `      <p class="extra__nota">Vai direto para o WhatsApp da loja que você escolheu no topo.</p>\n` : ""}      <ul>
${d.ocasioes.map((o) => `        <li class="ocasiao">
${porUnidade(d, (u, i, attr) => `          <a class="ocasiao__link"${attr} href="${esc(linkWhats(u.whats, o.mensagem))}" target="_blank" rel="noopener">
            <span class="ocasiao__nome">${t(o.rotulo)}</span>
${o.nota ? `            <span class="ocasiao__nota">${t(o.nota)}</span>\n` : ""}            <span class="acao__loja so-leitor">loja ${t(u.nome)}</span>
            <span class="ocasiao__seta" aria-hidden="true"></span>
          </a>`)}
        </li>`).join("\n")}
      </ul>
    </section>`;
}

function atendimento(d) {
  if (!d.atendimento) return "";
  return `    <section class="coluna extra" aria-labelledby="t-atendimento">
      <span class="marca-secao" aria-hidden="true"></span>
      <h2 class="titulo" id="t-atendimento">${t(d.atendimento.rotulo)}</h2>
${d.atendimento.nota ? `      <p class="extra__nota">${t(d.atendimento.nota)}</p>\n` : ""}      <a class="acao acao--vazada" href="${esc(d.atendimento.link)}" target="_blank" rel="noopener">
        <span>Abrir atendimento</span>
        <small>sem fila</small>
      </a>
    </section>`;
}

function redes(d) {
  const itens = juntar([
    d.instagramLink && `        <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">Instagram</a>`,
    d.tiktokLink && `        <a href="${esc(d.tiktokLink)}" target="_blank" rel="noopener">TikTok</a>`,
    d.facebookLink && `        <a href="${esc(d.facebookLink)}" target="_blank" rel="noopener">Facebook</a>`,
  ], "\n");
  if (!itens) return "";
  return `    <section class="coluna redes" aria-labelledby="t-redes">
      <span class="marca-secao" aria-hidden="true"></span>
      <h2 class="titulo" id="t-redes">Onde a gente posta</h2>
      <div class="redes__lista">
${itens}
      </div>
    </section>`;
}

/* --- página ------------------------------------------------------------- */

export function render(d) {
  // No topo vale o subtítulo da marca; no rodapé fica a ficha completa, para
  // o "desde" não se perder.
  const ficha = juntar([d.ramo, d.desde && `desde ${d.desde}`], ", ");
  const linha = d.subtitulo || ficha;

  const rodapeDados = juntar([
    d.telefoneLink && `        <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.email && `        <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `        <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
  ], "\n");

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: base.fundo })}
</head>
<body>
  <a class="pular" href="#lojas">Ir direto para as lojas</a>

  <div class="lojas">
    <header class="abertura">
      <div class="coluna">
        <div class="marca">
${d.logo && d.logoCompleto
    ? `          <h1 class="marca__logotipo"><img src="${esc(d.logo)}"${dim(d, d.logo)} decoding="async" fetchpriority="high" alt="${esc(d.nome)}"></h1>`
    : `${d.logo ? `          <img class="marca__monograma" src="${esc(d.logo)}"${dim(d, d.logo)} decoding="async" alt="">\n` : ""}          <h1 class="marca__nome${d.estiloNome === "sans" ? " marca__nome--sans" : ""}">${t(d.nome)}</h1>`}
${linha ? `          <p class="marca__linha">${t(linha)}</p>\n` : ""}${
    d.slogan ? `          <p class="marca__slogan">${t(d.slogan)}</p>\n` : ""
  }        </div>
${seletor(d)}
      </div>
    </header>

${catalogo(d)}
${unidades(d)}
${!d.unidades.length && !d.ocasioes.length && d.whatsLink ? `    <section class="coluna unidades" id="lojas">
      <a class="acao" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
        <span>Falar no WhatsApp</span>
        <small>${esc(d.whatsFmt)}</small>
      </a>
    </section>` : ""}
${envio(d)}
${ocasioes(d)}
${atendimento(d)}
${redes(d)}
  </div>

  <footer class="rodape">
    <div class="coluna">
      <div class="rodape__interno">
        <p class="rodape__nome${d.estiloNome === "sans" ? " rodape__nome--sans" : ""}">${t(d.nome)}</p>
${d.endereco ? `        <address>${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}${
    ficha || d.cidadeUf ? `        <p class="rodape__creditos">${t(juntar([d.nome, ficha, d.cidadeUf], " — "))}</p>\n` : ""
  }      </div>
    </div>
  </footer>
${d.horarios || d.unidades.some((u) => u.horarios) ? `  <script src="aberto.js${d.versao ? `?v=${d.versao}` : ""}" defer></script>\n` : ""}</body>
</html>
`;
}
