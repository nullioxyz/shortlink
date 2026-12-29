// f-meialuz — moda feminina, catálogo e WhatsApp.
//
// Papel morno e bronze. A página é composta no eixo: a assinatura da loja no
// alto, e daí para baixo tudo centrado. Cada seção é aberta por uma régua
// fina PARTIDA AO MEIO por um pequeno medalhão — é a marca da casa, no lugar
// do rótulo em caixa-alta. O mesmo sinal fecha a página no rodapé, e o par
// abre-e-fecha é o que dá começo e fim ao papel.
//
// Onde há lista (condições, momentos, horários), a linha é desenhada como
// calha de ícone + fio vertical + texto: os fios de todas as linhas somam
// uma coluna contínua, e é ela que organiza a leitura — não um marcador.
//
// O catálogo é fluxo em colunas, não grade: cada foto guarda a proporção do
// próprio arquivo e encosta direto no papel, sem moldura e sem corte. As
// alturas desiguais escalonam as colunas sozinhas.
//
// Os três tons da página vêm do JSON (campo "tons"), e o template funciona
// tanto escuro (café com dourado) quanto claro (papel morno e bronze): os
// tons de apoio são derivados e conferidos em contraste a cada build.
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
 * clara (papel morno e bronze). Nenhum cinza é cravado: cada tom é derivado e
 * conferido contra o fundo em que vai ser usado.
 */
function tonsDerivados(d) {
  const { fundo, alt, tinta } = d.tons;
  // Tinta das faixas e dos cartões claros: entre o fundo e a tinta da página,
  // a que enxerga melhor sobre o creme. Página escura → o próprio café;
  // página clara → a tinta.
  const tintaClara = contraste(fundo, alt) >= contraste(tinta, alt) ? fundo : tinta;

  // Botão cheio. NÃO usa a cor de destaque: dourado chapado em área grande
  // fica pesado e meio sujo contra o papel, e na arte da própria loja o
  // bronze só aparece como fio, ícone e letra pequena — nunca como chapado.
  //
  // O cheio aqui é a tinta da página AQUECIDA na direção do bronze: na
  // página clara dá um chocolate quente, na escura um creme amanteigado.
  // Fica marrom de verdade em vez de um preto, e amarra o botão à marca sem
  // virar mancha amarela. A base é o tom que mais se afasta do fundo, então
  // a conta funciona nos dois sentidos sem nenhum valor cravado.
  const maiorContraste = (lista, contra) =>
    lista.reduce((a, b) => (contraste(b, contra) > contraste(a, contra) ? b : a));
  const baseAcao = maiorContraste([tinta, alt], fundo);
  let acaoFundo = misturar(baseAcao, d.paleta.cor, 0.28);
  let acaoTinta = maiorContraste([alt, fundo, tinta], acaoFundo);
  // Se o aquecimento tiver comido o contraste do texto, volta à base crua.
  if (contraste(acaoFundo, acaoTinta) < 4.5) {
    acaoFundo = baseAcao;
    acaoTinta = maiorContraste([alt, fundo, tinta], acaoFundo);
  }

  return {
    fundo,
    claro: alt,
    tinta,
    "tinta-clara": tintaClara,
    calma: apagar(tinta, fundo),
    "calma-clara": apagar(tintaClara, alt),
    fio: misturar(fundo, tinta, 0.22),
    "fio-claro": misturar(alt, tintaClara, 0.16),
    "acao-fundo": acaoFundo,
    "acao-tinta": acaoTinta,
  };
}

/**
 * A proporção do quadro do catálogo, lida das fotos da PRÓPRIA loja.
 *
 * O quadro precisa ser fixo para a grade alinhar — legenda e botão de todas
 * as peças na mesma linha. Mas um quadro cravado (4:5, por exemplo) sobra
 * creme vazio em tudo que não for exatamente 4:5, e sobra em quantidade
 * diferente em cada peça: foi isso que deixou a lista com cara de quebrada.
 *
 * Então a proporção é a MEDIANA das fotos que a loja mandou — o quadro se
 * molda ao acervo dela, e a sobra cai para perto de zero sozinha. A mediana,
 * e não a média, para uma foto deitada perdida no meio não entortar tudo; o
 * limite ainda segura o caso de o acervo inteiro ser extremo.
 */
function proporcaoPecas(d) {
  const razoes = (d.galeria ?? [])
    .map((p) => d.medidas?.[p.src])
    .filter((m) => m && m.largura && m.altura)
    .map((m) => m.largura / m.altura)
    .sort((a, b) => a - b);
  if (!razoes.length) return 0.8;
  const meio = razoes.length / 2;
  const mediana = razoes.length % 2
    ? razoes[Math.floor(meio)]
    : (razoes[meio - 1] + razoes[meio]) / 2;
  return Math.round(Math.min(1.15, Math.max(0.68, mediana)) * 1000) / 1000;
}

/* --- ornamento e ícones -------------------------------------------------- */

// O desenho do medalhão que parte a régua. Marca cheia e pequena: ela é
// pontuação, não ilustração. "nenhum" deixa a régua inteira.
const ORNAMENTOS = {
  coracao: `<path d="M12 20.6S4 15.4 2.3 11.3C.9 7.9 3 4.4 6.6 4.4c2 0 3.6 1 5.4 3 1.8-2 3.4-3 5.4-3 3.6 0 5.7 3.5 4.3 6.9C20 15.4 12 20.6 12 20.6z"/>`,
  losango: `<path d="M12 2.2 18.2 12 12 21.8 5.8 12z"/>`,
  flor: `<circle cx="12" cy="7.1" r="4.3"/><circle cx="12" cy="16.9" r="4.3"/><circle cx="7.1" cy="12" r="4.3"/><circle cx="16.9" cy="12" r="4.3"/>`,
};

/** Ícones de contorno da calha das listas. Traço só, mesma grade de 24. */
const ICONES = {
  etiqueta: `<path d="M20.5 3.5h-7.1a2 2 0 0 0-1.4.6l-8 8a2 2 0 0 0 0 2.8l5.1 5.1a2 2 0 0 0 2.8 0l8-8a2 2 0 0 0 .6-1.4z"/><circle cx="16.6" cy="7.4" r="1.3"/>`,
  calendario: `<rect x="3.4" y="5" width="17.2" height="15.6" rx="2.2"/><path d="M3.4 10.2h17.2M8.2 2.6v4.4M15.8 2.6v4.4"/>`,
  relogio: `<circle cx="12" cy="12" r="8.9"/><path d="M12 6.6V12l3.6 2.2"/>`,
  loja: `<path d="M4.6 10.4v9.1a1.2 1.2 0 0 0 1.2 1.2h12.4a1.2 1.2 0 0 0 1.2-1.2v-9.1"/><path d="m2.6 9.6 1.9-5.6a1.2 1.2 0 0 1 1.1-.8h12.8a1.2 1.2 0 0 1 1.1.8l1.9 5.6"/><path d="M2.6 9.6a2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0"/>`,
  recibo: `<path d="M5.6 2.6v18.8l2.1-1.5 2.1 1.5 2.2-1.5 2.1 1.5 2.1-1.5 2.2 1.5V2.6z"/><path d="M9 7.8h6M9 11.8h6M9 15.8h3.4"/>`,
  cartao: `<rect x="2.6" y="5.2" width="18.8" height="13.6" rx="2.2"/><path d="M2.6 9.8h18.8M6.4 14.8h4.2"/>`,
  sacola: `<path d="M4.6 7.6h14.8l1 12.8H3.6z"/><path d="M8.6 10.2V6.4a3.4 3.4 0 0 1 6.8 0v3.8"/>`,
  cabide: `<path d="M9.6 5.2A2.4 2.4 0 1 1 12 7.6v2.2"/><path d="m12 9.8-8.4 6.1a1.4 1.4 0 0 0 .8 2.5h15.2a1.4 1.4 0 0 0 .8-2.5z"/>`,
  entrega: `<path d="M2.6 6.4h11v11h-11z"/><path d="M13.6 10.2h3.8l3 3v4.2h-6.8"/><circle cx="7" cy="18.4" r="2"/><circle cx="17.2" cy="18.4" r="2"/>`,
  proibido: `<circle cx="12" cy="12" r="8.9"/><path d="m5.7 5.7 12.6 12.6"/>`,
  coracao: `<path d="M12 20.6S4 15.4 2.3 11.3C.9 7.9 3 4.4 6.6 4.4c2 0 3.6 1 5.4 3 1.8-2 3.4-3 5.4-3 3.6 0 5.7 3.5 4.3 6.9C20 15.4 12 20.6 12 20.6z"/>`,
};

const svg = (miolo, classe, traco) =>
  `<svg class="${classe}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"` +
  (traco
    ? ` fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">`
    : ` fill="currentColor">`) +
  `${miolo}</svg>`;

/** O desenho escolhido no JSON. "nenhum" (ou desconhecido) → régua lisa. */
const marcaDe = (d) => {
  const pedido = d.ornamento || "coracao";
  return ORNAMENTOS[pedido] ? svg(ORNAMENTOS[pedido], "sinal") : "";
};

/** A régua partida: fio, medalhão, fio. Sem ornamento, fio inteiro. */
function regua(d, recuo) {
  const figura = marcaDe(d);
  return `${recuo}<p class="marco" aria-hidden="true"><span class="marco__fio"></span>${
    figura ? `<span class="marco__selo">${figura}</span><span class="marco__fio"></span>` : ""
  }</p>\n`;
}

/** Régua partida mais o título centrado embaixo dela. */
const tituloSecao = (d, id, texto, recuo) =>
  `${regua(d, recuo)}${recuo}<h2 class="titulo" id="${esc(id)}">${t(texto)}</h2>\n`;

/* --- pedaços repetidos -------------------------------------------------- */

// width/height reais do arquivo: a página não pula enquanto carrega e, como
// nenhuma proporção é forçada, nenhuma peça é cortada.
const medida = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` width="${m.largura}" height="${m.altura}"` : "";
};

/** Botão. Pílula bronze com texto escuro, ou só o contorno. */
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

/** Horários na mesma calha de fio das outras listas: dia | fio | faixas. */
const horas = (grupos, recuo) => grupos.length
  ? `${recuo}<dl class="horas">
${grupos.map((g) => `${recuo}  <div class="horas__linha" data-dias="${esc(g.dias.join(" "))}"><dt class="horas__dia">${esc(g.rotulo)}</dt><dd class="horas__faixa">${g.textos.map(esc).join(", ")}</dd></div>`).join("\n")}
${recuo}</dl>\n`
  : "";

/* --- seções ------------------------------------------------------------- */

function chamada(d) {
  if (!d.whatsLink) return "";
  return `    <section class="chamada" id="falar" aria-label="Falar com a loja">
      <div class="coluna">
        ${acao(d.whatsLink, "Falar no WhatsApp", d.whatsFmt || "", " acao--cheia")}
      </div>
    </section>`;
}

/**
 * Condições: troca, pagamento, reserva. Cada linha é rótulo neutro mais o
 * dado que importa, e o dado é que ganha peso. Nada aqui é escrito pelo
 * template — sem o campo no JSON a seção não existe.
 */
function condicoes(d) {
  if (!d.condicoes) return "";
  const c = d.condicoes;
  return `    <section class="faixa-clara condicoes" aria-labelledby="t-condicoes">
      <div class="coluna">
${tituloSecao(d, "t-condicoes", c.titulo || "Como funciona", "        ")}${
    c.nota ? `        <p class="nota">${t(c.nota)}</p>\n` : ""
  }        <ul class="regras">
${c.itens.map((i) => {
    const desenho = ICONES[i.icone] ? svg(ICONES[i.icone], "regra__fig", true) : marcaDe(d);
    return `          <li class="regra calha">
            <span class="calha__marca">${desenho}</span>
            <span class="calha__texto">
${i.rotulo ? `              <span class="regra__rotulo">${t(i.rotulo)}</span>\n` : ""}${
      i.destaque ? `              <strong class="regra__dado">${t(i.destaque)}</strong>\n` : ""
    }            </span>
          </li>`;
  }).join("\n")}
        </ul>
      </div>
    </section>`;
}

function momentos(d) {
  if (!d.ocasioes.length) return "";
  return `    <section class="momentos" aria-labelledby="t-momentos">
      <div class="coluna">
${tituloSecao(d, "t-momentos", d.momentosTitulo, "        ")}        <ul class="momentos__lista">
${d.ocasioes.map((o) => `          <li class="momento">
            <a class="momento__link calha" href="${esc(o.link || d.whatsLink)}" target="_blank" rel="noopener">
              <span class="calha__marca">${marcaDe(d)}</span>
              <span class="momento__texto calha__texto">
                <span class="momento__nome">${t(o.rotulo)}</span>
${o.nota ? `                <span class="momento__nota">${t(o.nota)}</span>\n` : ""}              </span>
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
${tituloSecao(d, "t-catalogo", d.galeriaTitulo || "O catálogo", "        ")}${
    nota ? `        <p class="nota">${t(nota)}</p>\n` : ""}      </div>
      <ul class="pecas">
${d.galeria.map((p, i) => {
    const alvo = p.link || d.whatsLink;
    const legenda = p.nome || `Peça ${i + 1}`;
    // A foto entra na largura da coluna e guarda a altura natural dela: o
    // width/height do arquivo já reserva o espaço, então nada pula ao carregar.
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
${tituloSecao(d, "t-envio", d.envio.titulo, "        ")}${
    d.envio.texto ? `        <p class="corpo">${t(d.envio.texto)}</p>\n` : ""}        ${acao(alvo, d.envio.botao, "WhatsApp", " acao--contorno")}
      </div>
    </section>`;
}

function lojas(d) {
  if (!d.unidades.length) return "";
  return `    <section class="lojas" id="lojas" aria-labelledby="t-lojas">
      <div class="coluna">
${tituloSecao(d, "t-lojas", d.unidades.length > 1 ? "As lojas" : "A loja", "        ")}${
    d.unidades.map((u) => `        <article class="loja">
          <h3 class="loja__nome">${t(u.nome)}</h3>
${selo(u.horarios, "          ")}${
      u.endereco ? `          <address class="loja__dado">${t(u.endereco.linha1)}${u.endereco.linha2 ? `<br>${t(u.endereco.linha2)}` : ""}${u.endereco.cep ? `<br>CEP ${esc(u.endereco.cep)}` : ""}</address>\n` : ""
    }${u.nota ? `          <p class="loja__dado">${t(u.nota)}</p>\n` : ""}${
      u.telefoneLink ? `          <p class="loja__dado">Telefone <a href="${esc(u.telefoneLink)}">${esc(u.telefoneFmt)}</a></p>\n` : ""
    }${u.mapa ? `          <p class="loja__dado"><a href="${esc(u.mapa)}" target="_blank" rel="noopener">Ver no mapa</a></p>\n` : ""
    }${horas(u.horariosGrupos, "          ")}          ${acao(u.link, "Falar no WhatsApp", u.whatsFmt || "", " acao--cheia")}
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
${tituloSecao(d, "t-loja", "A loja", "        ")}        <article class="loja">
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
${tituloSecao(d, "t-virtual", d.atendimento.rotulo, "        ")}${
    d.atendimento.nota ? `        <p class="corpo">${t(d.atendimento.nota)}</p>\n` : ""}        ${acao(d.atendimento.link, "Abrir a loja virtual", "", " acao--contorno")}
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
${tituloSecao(d, "t-redes", "Onde a gente posta", "        ")}        <div class="redes__lista">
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
${cabeca(d, { fontes: base.fontes, tema: d.tons.fundo, vars: { ...tonsDerivados(d), "peca-proporcao": proporcaoPecas(d) } })}
</head>
<body>
${d.whatsLink ? `  <a class="pular" href="#falar">Ir direto para o WhatsApp</a>\n` : ""}
  <header class="capa${d.foto ? "" : " capa--so-marca"}">
${d.foto ? `    <img class="capa__foto" src="${esc(d.foto)}"${medida(d, d.foto)} decoding="async" fetchpriority="high" alt="${esc(d.fotoAlt || `Peças à venda na ${d.nome}`)}">\n` : ""}    <div class="coluna capa__texto">
${d.logo
    // A assinatura É o nome da loja — o alt já diz isso — então ela é o h1.
    // Sem arquivo, o nome entra como texto no mesmo lugar, também em h1:
    // a página não pode ficar sem título de primeiro nível.
    ? `      <h1 class="capa__titulo"><img class="marca" src="${esc(d.logo)}"${medida(d, d.logo)} decoding="async" fetchpriority="high" alt="${esc(d.nome)}"></h1>\n`
    : `      <h1 class="marca marca--texto">${t(d.nome)}</h1>\n`
  }${marcaDe(d) ? `      <p class="capa__selo" aria-hidden="true">${marcaDe(d)}</p>\n` : ""
  }${d.slogan ? `      <p class="capa__frase">${t(d.slogan)}</p>\n` : ""
  }${linha ? `      <p class="capa__linha">${t(linha)}</p>\n` : ""}${selo(d.horarios, "      ")}    </div>
  </header>

${chamada(d)}
${momentos({ ...d, momentosTitulo: tituloMomentos })}
${catalogo(d)}
${condicoes(d)}
${envio(d)}
${lojas(d)}
${enderecoSolto(d)}
${lojaVirtual(d)}
${redes(d)}

  <footer class="rodape">
    <div class="coluna">
${regua(d, "      ")}      <div class="rodape__interno">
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
