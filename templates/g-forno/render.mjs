// g-forno — padaria, doceria, lanche de bairro.
//
// A placa esmaltada da fachada antiga: creme de fundo, marinho na tinta e um
// fio dourado ocre que desenha tudo o que não é texto — a régua sob a marca,
// a borda dos cartões, os divisores de seção. O dourado nunca vira texto
// pequeno: sobre creme ele dá 2,8:1 e some para quem enxerga pouco. É linha
// e ornamento, nada mais.
//
// A página é um endereçário: a marca, o botão de pedir e, logo abaixo, um
// cartão por unidade com o marcador cravado sobre a borda. Cardápio, horário
// e entrega só entram se vierem no JSON.
//
// O ornamento dos divisores vem do campo "ornamento": a espiral grega é da
// Creta, outra loja escolhe o trigo, o losango ou nenhum. Nada da Creta mora
// aqui — cores, marca, textos e fotos saem todos do arquivo de dados.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { linkWhats } from "../../nucleo/dados.mjs";
import { misturar, contraste } from "../../nucleo/cor.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#fcf5e4",       // o creme da placa
  fundoAlt: "#f6ebd4",    // o mesmo creme um tom abaixo, para as faixas
  tinta: "#0a2a5e",       // marinho de tabuleta
  corPadrao: "#c6861f",   // dourado ocre — só fio e ornamento
  tipoSchema: "Bakery",
  limiteNome: 9,
  // Os três tons acima são só o padrão: o JSON troca pelo campo "tons".
  naoUsa: ["diferenciais", "vitrine", "ocasioes", "dataEspecial", "envio", "atendimento"],
  // A página desenha as avaliações, mas elas ficam FORA do JSON-LD de
  // propósito: marcar review/aggregateRating só vale com o conjunto conferido
  // contra os prints, e rich snippet errado sobra para o cliente.
  semSchemaAvaliacoes: true,
  fontes: ["playfair-display.woff2", "jost.woff2"],
};

/* --- tons derivados ----------------------------------------------------- */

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

/** Escurece (ou clareia) a cor até ela alcançar 3:1 — o mínimo de um traço. */
function firmar(cor, fundo) {
  if (contraste(cor, fundo) >= 3) return cor;
  const rumo = contraste(fundo, "#000000") > contraste(fundo, "#ffffff") ? "#000000" : "#ffffff";
  let atual = cor;
  for (let p = 0.04; p <= 1.0001; p += 0.04) {
    atual = misturar(cor, rumo, p);
    if (contraste(atual, fundo) >= 3) return atual;
  }
  return atual;
}

/**
 * Tons que nascem dos três do JSON. Ficam aqui, e não cravados no CSS, porque
 * a loja pode trocar o creme por branco ou o marinho por verde-garrafa sem
 * que nenhuma linha fique invisível: cada tom é conferido contra o fundo em
 * que vai ser usado, a cada build.
 */
function tonsDerivados(d) {
  const { fundo, alt, tinta } = d.tons;
  const ouro = d.paleta.cor;
  // Tinta da faixa: entre o fundo e a tinta da página, a que enxerga melhor
  // sobre o creme mais fundo. Página clara → a própria tinta.
  const tintaClara = contraste(fundo, alt) >= contraste(tinta, alt) ? fundo : tinta;
  return {
    fundo,
    claro: alt,
    tinta,
    "tinta-clara": tintaClara,
    calma: apagar(tinta, fundo),
    "calma-clara": apagar(tintaClara, alt),
    // O dourado como traço, firmado em 3:1 nos dois fundos da página.
    ouro: firmar(ouro, fundo),
    "ouro-claro": firmar(ouro, alt),
    // Fio quase invisível, para separar linha de horário sem fazer grade.
    fio: misturar(fundo, tinta, 0.16),
    "fio-claro": misturar(alt, tintaClara, 0.14),
  };
}

/* --- ornamentos --------------------------------------------------------- */

/**
 * A voluta grega, desenhada ponto a ponto.
 *
 * É uma espiral de Arquimedes (o raio cresce junto com o ângulo) traçada como
 * contorno preenchido, não como linha de espessura fixa: assim o traço pode
 * afinar até virar ponta no centro e, na outra extremidade, chegar à grossura
 * exata do fio da régua. Duas voltas e um quarto fazem a espiral sair pelo
 * alto, já na horizontal — e daí ela simplesmente continua como a régua, que
 * é o que o conceito desenha.
 *
 * @param {number} cauda  até onde o fio reto segue depois da espiral; igual a
 *   `cx` significa sem cauda — a medalha solta dos divisores de seção.
 */
function voluta({ voltas = 2.25, raio = 10, cx = 12, cy = 13, cauda = 12, grossa = 2.7, fina = 1, passos = 108 }) {
  const giro = voltas * Math.PI * 2;
  const fimAng = -Math.PI / 2;          // termina no alto, correndo para a direita
  const iniAng = fimAng - giro;
  const n = (v) => v.toFixed(2);
  const fora = [];
  const dentro = [];
  for (let i = 0; i <= passos; i++) {
    const u = i / passos;
    const ang = iniAng + u * giro;
    const r = raio * u;
    // Espessura: ponta fina no miolo, barriga no meio da volta externa e a
    // medida do fio bem na saída, para emendar sem degrau.
    const w = fina * Math.sqrt(u) + (grossa - fina) * Math.sin(Math.PI * u ** 0.9);
    const co = Math.cos(ang);
    const se = Math.sin(ang);
    fora.push(`${n(cx + (r + w / 2) * co)} ${n(cy + (r + w / 2) * se)}`);
    dentro.push(`${n(cx + (r - w / 2) * co)} ${n(cy + (r - w / 2) * se)}`);
  }
  const alto = cy - raio - fina / 2;
  const baixo = cy - raio + fina / 2;
  const reto = cauda > cx ? `L${n(cauda)} ${n(alto)}L${n(cauda)} ${n(baixo)}` : "";
  return `M${fora[0]}L${fora.slice(1).join("L")}${reto}L${dentro.reverse().join("L")}Z`;
}

/**
 * Cada ornamento é um desenho de traço, nunca de imagem: herda a cor do fio
 * dourado e some junto com ela se a loja trocar a paleta.
 *
 * `selo` é a medalha dos divisores de seção. `regua`, quando existe, é a
 * versão de cauda longa que vira a própria régua do topo — e `fio` diz a que
 * altura do desenho essa cauda corre, para o CSS emendar o resto da linha.
 */
const ORNAMENTOS = {
  espiral: {
    selo: { caixa: "0 0 26 26", largura: 26, altura: 26, d: () => `<path fill="currentColor" d="${voluta({ cx: 13, cy: 14, raio: 10.5 })}"/>` },
    regua: { caixa: "0 0 44 27", largura: 44, altura: 27, fio: 3.75, d: () => `<path fill="currentColor" d="${voluta({ cx: 13, cy: 14.5, raio: 10.75, cauda: 44 })}"/>` },
  },
  trigo: {
    selo: {
      caixa: "0 0 24 24", largura: 22, altura: 22,
      d: () => `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M12 22.5V7.6"/>` +
        [0, 1, 2].map((i) => {
          const y = 8.4 + i * 3.7;
          return `<path d="M12 ${y + 1.7}c-3.3 0-4.9-1.6-4.9-3.4 2.6-.5 4.3.6 4.9 3.4z"/>` +
            `<path d="M12 ${y + 1.7}c3.3 0 4.9-1.6 4.9-3.4-2.6-.5-4.3.6-4.9 3.4z"/>`;
        }).join("") +
        `<path d="M12 7.8c-1.2-1.7-1.2-3.4 0-5.1 1.2 1.7 1.2 3.4 0 5.1z"/></g>`,
    },
  },
  losango: {
    selo: {
      caixa: "0 0 24 24", largura: 20, altura: 20,
      d: () => `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">` +
        `<path d="M12 2.8 21.2 12 12 21.2 2.8 12z"/><path d="M12 8.4 15.6 12 12 15.6 8.4 12z"/></g>`,
    },
  },
};

const desenhoDe = (tipo, papel) => ORNAMENTOS[tipo]?.[papel] || null;

/**
 * Estrela de cinco pontas, também gerada ponto a ponto: pontas no raio maior,
 * vales no menor. Fica em contorno, nunca preenchida — na seção de exemplo não
 * existe nota nenhuma para preencher, e estrela cheia seria inventar avaliação.
 */
function caminhoEstrela(pontas = 5, fora = 8.9, dentro = 3.9, cx = 12, cy = 12) {
  const p = [];
  for (let i = 0; i < pontas * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / pontas;
    const raio = i % 2 ? dentro : fora;
    p.push(`${(cx + raio * Math.cos(a)).toFixed(2)} ${(cy + raio * Math.sin(a)).toFixed(2)}`);
  }
  return `M${p[0]}L${p.slice(1).join("L")}Z`;
}

/** O <defs> da página: o ornamento escolhido e a estrela, uma vez só. */
function defs(d, comEstrela) {
  const tipo = d.ornamento;
  const partes = juntar([
    desenhoDe(tipo, "selo") && `<g id="orn">${desenhoDe(tipo, "selo").d()}</g>`,
    desenhoDe(tipo, "regua") && `<g id="orn-regua">${desenhoDe(tipo, "regua").d()}</g>`,
    comEstrela && `<path id="estrela" d="${caminhoEstrela()}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  ]);
  if (!partes) return "";
  return `  <svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>${partes}</defs>
  </svg>`;
}

function marca(tipo, papel, classe) {
  const o = desenhoDe(tipo, papel);
  if (!o) return "";
  return `<svg class="${classe}" viewBox="${o.caixa}" width="${o.largura}" height="${o.altura}" aria-hidden="true" focusable="false"><use href="#orn${papel === "regua" ? "-regua" : ""}"/></svg>`;
}

/**
 * A assinatura do topo, igual ao conceito: o fio dourado logo abaixo da marca,
 * a frase e o "desde" pendurados nele, e a voluta ancorando cada ponta — a da
 * direita espelhada. Quando o ornamento tem versão de régua, a cauda dele VIRA
 * o fio: o CSS só continua a linha de onde o desenho parou (daí o --orn-fio,
 * que diz a que altura do desenho a cauda corre). Sem ornamento sobra o fio
 * limpo, e está certo assim.
 */
function assinatura(d) {
  const papel = desenhoDe(d.ornamento, "regua") ? "regua" : "selo";
  const o = desenhoDe(d.ornamento, papel);
  const miolo = juntar([
    `          <span class="assinatura__fio" aria-hidden="true"></span>`,
    d.slogan && `          <p class="capa__frase">${t(d.slogan)}</p>`,
    (d.desde || d.tempo) && `          <p class="capa__desde"><span class="capa__losango" aria-hidden="true"></span>${
      t(d.desde ? `Desde ${d.desde}` : d.tempo)
    }<span class="capa__losango" aria-hidden="true"></span></p>`,
  ], "\n");
  const estilo = o?.fio != null ? ` style="--orn-fio:${o.fio}px"` : "";
  const esq = marca(d.ornamento, papel, "assinatura__orn");
  const dir = marca(d.ornamento, papel, "assinatura__orn assinatura__orn--dir");
  return `      <div class="assinatura${papel === "regua" ? " assinatura--emendada" : ""}"${estilo}>
${esq ? `        ${esq}\n` : ""}        <div class="assinatura__miolo">
${miolo}
        </div>
${dir ? `        ${dir}\n` : ""}      </div>`;
}

/** Divisor de seção: o fio partido ao meio pela medalha da casa. */
function divisor(tipo, recuo = "        ") {
  const fio = `<span class="regua__fio"></span>`;
  const orn = marca(tipo, "selo", "orn");
  return `${recuo}<p class="regua" aria-hidden="true">${fio}${orn || `<span class="regua__ponto"></span>`}${fio}</p>`;
}

/* --- pedaços repetidos -------------------------------------------------- */

// width/height reais do arquivo: a página não pula enquanto as fotos carregam.
const medida = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` width="${m.largura}" height="${m.altura}"` : "";
};

/** Botão. Marinho chapado, ou só o contorno dourado com a tinta por cima. */
function acao(href, rotulo, apoio, classe = " acao--tinta", oculto = "") {
  if (!href) return "";
  return `<a class="acao${classe}" href="${esc(href)}" target="_blank" rel="noopener">
          <span class="acao__rotulo">${t(rotulo)}${oculto ? `<span class="so-leitor"> — ${t(oculto)}</span>` : ""}</span>
${apoio ? `          <span class="acao__apoio">${t(apoio)}</span>\n` : ""}        </a>`;
}

const selo = (horarios, recuo) =>
  horarios
    ? `${recuo}<p class="estado" hidden data-horarios='${esc(JSON.stringify(horarios))}'><span data-selo-texto></span></p>\n`
    : "";

const horas = (grupos, recuo) => grupos.length
  ? `${recuo}<dl class="horas">
${grupos.map((g) => `${recuo}  <div data-dias="${esc(g.dias.join(" "))}"><dt>${esc(g.rotulo)}</dt><dd>${g.textos.map(esc).join(", ")}</dd></div>`).join("\n")}
${recuo}</dl>\n`
  : "";

const PIN = `<svg class="ponto__pin" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">` +
  `<path fill="currentColor" fill-rule="evenodd" d="M12 2a6.4 6.4 0 0 0-6.4 6.4C5.6 13.3 12 21.5 12 21.5s6.4-8.2 6.4-13.1A6.4 6.4 0 0 0 12 2zm0 8.7a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6z"/></svg>`;

/**
 * "Como chegar". O link do Google Maps que a loja mandou tem prioridade; sem
 * ele, o endereço escrito vira uma busca no Maps — que cai no ponto certo sem
 * depender de a loja estar cadastrada com esse nome.
 */
function linkMapa(mapa, endereco) {
  if (mapa) return mapa;
  if (!endereco) return "";
  const alvo = juntar([endereco.rua, endereco.bairro, endereco.cidade, endereco.uf], ", ");
  if (!alvo) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alvo)}`;
}

/* --- seções ------------------------------------------------------------- */

function chamada(d) {
  if (!d.whatsLink) return "";
  return `    <section class="chamada" id="pedir" aria-label="Pedir pelo WhatsApp">
      <div class="coluna">
        ${acao(d.whatsLink, "Pedir no WhatsApp", d.whatsFmt || "")}
      </div>
    </section>`;
}

function fotos(d) {
  if (!d.galeria.length) return "";
  return `    <section class="fotos" aria-labelledby="t-fotos">
      <div class="coluna">
        <h2 class="titulo" id="t-fotos">${t(d.galeriaTitulo || "Nossos produtos")}</h2>
${divisor(d.ornamento)}
${d.galeriaNota ? `        <p class="nota">${t(d.galeriaNota)}</p>\n` : ""}      </div>
      <ul class="fotos__grade">
${d.galeria.map((g, i) => {
    const legenda = juntar([
      g.nome && `            <span class="foto__nome">${t(g.nome)}</span>`,
      g.detalhe && `            <span class="foto__detalhe">${t(g.detalhe)}</span>`,
    ], "\n");
    return `        <li class="foto">
          <img src="${esc(g.src)}"${medida(d, g.src)} loading="${i < 2 ? "eager" : "lazy"}" decoding="async" alt="${esc(g.alt || g.nome || `Produto ${i + 1} da ${d.nome}`)}">
${legenda ? `          <span class="foto__texto">\n${legenda}\n          </span>\n` : ""}        </li>`;
  }).join("\n")}
      </ul>
    </section>`;
}

/**
 * Os três cartões do andaime.
 *
 * Não são opinião de ninguém, e nenhum deles tenta soar como uma: cada texto
 * se anuncia como exemplo na primeira palavra. O que eles imitam é a única
 * coisa que interessa a um andaime — o **comprimento**. Avaliação do Google
 * varia de uma linha a um parágrafo, e é isso que decide se o cartão fica
 * bonito ou estoura; por isso um curto, um médio e um longo, e por isso o
 * texto de cada um aproveita para dizer a regra de transcrição que vale
 * quando os prints chegarem.
 *
 * O nome segue o formato combinado para as reais: primeiro nome e inicial do
 * sobrenome, nunca o nome inteiro nem foto de perfil.
 *
 * O JSON troca a lista passando um array de aspectos em "avaliacoes_demo".
 */
const DEMO_PADRAO = [
  {
    texto: "Exemplo de avaliação curta — duas linhas, que é o tamanho mais comum.",
    nome: "Primeiro nome S.",
  },
  {
    texto: "Exemplo de avaliação média. É aqui que entra, palavra por palavra, o que o cliente escreveu: sem correção de ortografia e sem reescrita.",
    nome: "Primeiro nome S.",
  },
  {
    texto: "Exemplo de avaliação longa, para mostrar até onde o cartão estica antes de a transcrição precisar encurtar com reticências — o que encurta o texto, nunca o sentido.",
    nome: "Primeiro nome S.",
  },
];

/** Aspecto solto vindo do JSON vira um cartão com a mesma cara dos padrão. */
const cartaoDemo = (item) =>
  typeof item === "string"
    ? { texto: `Exemplo de avaliação sobre ${item}.`, nome: "Primeiro nome S." }
    : item;

/**
 * Andaime de layout da seção de avaliações.
 *
 * Existe para mostrar à loja onde os comentários do Google vão cair, enquanto
 * os prints não chegam. Nada aqui é avaliação: as estrelas ficam vazias porque
 * não há nota para mostrar, e o texto de cada cartão começa pela palavra
 * "Exemplo" — esse prefixo é escrito AQUI, nunca vem do JSON, e é o que impede
 * a seção de passar por depoimento de cliente. Não mexa nele sem ter o print
 * na mão. Também não entra nota média nem total: somar ou estimar isso seria
 * inventar número.
 *
 * Com avaliação de verdade no JSON o andaime inteiro some, selo junto: o campo
 * "avaliacoes" é desenhado por outro caminho, e o build avisa no terminal
 * enquanto esse caminho não existir.
 */
function avaliacoesDemo(d, aspectos) {
  if (!aspectos.length) return "";
  const estrela = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false"><use href="#estrela"/></svg>`;
  return `    <section class="avaliacoes" aria-labelledby="t-avaliacoes">
      <div class="coluna">
        <h2 class="titulo" id="t-avaliacoes">O que dizem no Google</h2>
${divisor(d.ornamento)}
      </div>
      <ul class="opinioes">
${aspectos.map(cartaoDemo).map((c) => `        <li class="opiniao">
          <span class="estrelas" aria-hidden="true">${estrela.repeat(5)}</span>
          <p class="opiniao__texto">${t(c.texto)}</p>
          <p class="opiniao__nome">${t(c.nome)}</p>
        </li>`).join("\n")}
      </ul>
    </section>`;
}

/**
 * As avaliações de verdade. Mesmo cartão do andaime — borda fina dourada,
 * texto marinho — mas agora com `<figure>`/`<blockquote>`/`<figcaption>`,
 * que é como os outros templates da casa citam cliente.
 *
 * Tudo além do texto é opcional e só aparece se estiver no JSON: estrela só
 * com `nota` escrita à mão (ver `notaInformada` em dados.mjs — 5 por omissão
 * é palpite, não leitura de print), nome só se vier, data só se vier, e o
 * "Ver no Google" só com `link`. Nada é completado por dedução: o que falta
 * fica faltando, à vista, em vez de virar número inventado.
 */
function avaliacoesReais(d) {
  const estrela = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false"><use href="#estrela"/></svg>`;
  return `    <section class="avaliacoes" aria-labelledby="t-avaliacoes">
      <div class="coluna">
        <h2 class="titulo" id="t-avaliacoes">O que dizem no Google</h2>
${divisor(d.ornamento)}
      </div>
      <ul class="opinioes">
${d.avaliacoes.map((a) => {
    const assinatura = juntar([a.nome || a.iniciais, a.unidade, a.quando], " · ");
    return `        <li class="opiniao">
          <figure class="opiniao__bloco">
${a.notaInformada ? `            <span class="estrelas estrelas--cheias" role="img" aria-label="${a.nota} de 5 estrelas">${
      `<span class="estrela estrela--cheia">${estrela}</span>`.repeat(a.nota)
    }${`<span class="estrela">${estrela}</span>`.repeat(5 - a.nota)}</span>\n` : ""
  }            <blockquote class="opiniao__texto"><p>${t(a.texto)}</p></blockquote>
${assinatura ? `            <figcaption class="opiniao__nome">${t(assinatura)}</figcaption>\n` : ""
  }          </figure>
${a.link ? `          <a class="opiniao__link" href="${esc(a.link)}" target="_blank" rel="noopener">Ver no Google<span class="so-leitor"> — avaliação de ${t(a.nome || a.iniciais || "um cliente")}</span></a>\n` : ""
  }        </li>`;
  }).join("\n")}
      </ul>
    </section>`;
}

/** Um cartão por unidade: borda fina dourada e o marcador cravado nela. */
function cartaoPonto(d, u, recuo = "        ") {
  const e = u.endereco;
  const dentro = `${recuo}  `;
  const mapa = linkMapa(u.mapa, e);
  const titulo = e?.linha1 || u.nome;
  // O nome da unidade só aparece quando ele acrescenta alguma coisa ao
  // endereço. "Unidade 2" em cima de "Rua Goiás, 850" é ruído, e repetir o
  // bairro logo acima do bairro é pior ainda.
  const semAcento = (v) => v.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const nomeExtra = Boolean(e?.linha1) && Boolean(u.nome)
    && !/^unidade \d+$/i.test(u.nome)
    && !(e.bairro && semAcento(u.nome) === semAcento(e.bairro));
  // Botão próprio de pedido só quando a loja tem número próprio: dois botões
  // com o mesmo telefone, um embaixo do outro, não ajudam ninguém.
  const pedeAqui = u.link && d.unidades.length > 1 && u.whats && u.whats !== d.whats;
  const cidade = e && (e.cidade || e.cep)
    ? juntar([[e.cidade, e.uf].filter(Boolean).join("/"), e.cep && `CEP ${e.cep}`], ", ")
    : "";
  return `${recuo}<li class="ponto">
${dentro}<span class="ponto__marcador" aria-hidden="true">${PIN}</span>
${nomeExtra ? `${dentro}<p class="ponto__loja">${t(u.nome)}</p>\n` : ""}${dentro}<h3 class="ponto__rua">${t(titulo)}</h3>
${e?.bairro ? `${dentro}<p class="ponto__bairro">${t(e.bairro)}</p>\n` : ""}${
    cidade ? `${dentro}<address class="ponto__cidade">${t(cidade)}</address>\n` : ""
  }${u.nota ? `${dentro}<p class="ponto__nota">${t(u.nota)}</p>\n` : ""}${
    u.telefoneLink ? `${dentro}<p class="ponto__nota">Telefone <a href="${esc(u.telefoneLink)}">${esc(u.telefoneFmt)}</a></p>\n` : ""
  }${selo(u.horarios, dentro)}${horas(u.horariosGrupos, dentro)}${
    u.aviso ? `${dentro}<p class="nota">${t(u.aviso)}</p>\n` : ""
  }${
    // Dois "Como chegar" iguais na mesma página: o leitor de tela precisa
    // saber qual leva a qual endereço.
    mapa ? `${dentro}${acao(mapa, d.botaoMapa || "Como chegar", "", " acao--contorno acao--curta", titulo)}\n` : ""
  }${pedeAqui ? `${dentro}${acao(u.link, "Pedir nesta loja", u.whatsFmt || "", " acao--contorno acao--curta")}\n` : ""}${recuo}</li>`;
}

function enderecos(d) {
  // Sem unidades, o endereço solto da raiz do JSON vira o único cartão.
  const pontos = d.unidades.length
    ? d.unidades.filter((u) => u.endereco || u.horarios || u.mapa)
    : (d.endereco || d.mapa || d.horarios
        ? [{
            nome: "",
            endereco: d.endereco,
            mapa: d.mapa,
            nota: "",
            telefoneLink: d.telefoneLink,
            telefoneFmt: d.telefoneFmt,
            horarios: d.horarios,
            horariosGrupos: d.horariosGrupos,
            aviso: d.aviso,
            link: "",
            whatsFmt: "",
          }]
        : []);
  if (!pontos.length) return "";
  const titulo = d.enderecosTitulo || (pontos.length > 1 ? "Nossos endereços" : "Onde a gente está");
  return `    <section class="enderecos" id="enderecos" aria-labelledby="t-enderecos">
      <div class="coluna">
        <h2 class="titulo" id="t-enderecos">${t(titulo)}</h2>
${divisor(d.ornamento)}
        <ul class="pontos">
${pontos.map((u) => cartaoPonto(d, u)).join("\n")}
        </ul>
${d.aviso && !d.horarios ? `        <p class="nota nota--centro">${t(d.aviso)}</p>\n` : ""}      </div>
    </section>`;
}

/**
 * Preço como a página mostra e como a mensagem do WhatsApp cita.
 *
 * O campo `preco` é texto livre no projeto inteiro — tanto "12,00" quanto
 * "a partir de R$ 120" são válidos. Número puro ganha o "R$"; qualquer coisa
 * que já tenha palavra ou símbolo passa intacta. O mesmo resultado vai para a
 * tela e para a mensagem, então nunca aparece "R$ R$" nem some o cifrão.
 */
const precoDe = (preco) => (/^[\d.,]+$/.test(preco) ? `R$ ${preco}` : preco);

/**
 * O pré-pedido. Abre o WhatsApp da loja com o item já escrito — quantidade,
 * nome e preço — e devolve a pergunta da unidade para a loja, que é quem sabe
 * qual tem o item no balcão agora. Não existe carrinho nem pagamento aqui: a
 * página só redige a primeira mensagem da conversa.
 */
function pedido(d, item) {
  const preco = precoDe(item.preco);
  const mensagem = `Olá! Vi o cardápio no site e quero pedir: 1x ${item.nome}`
    + `${preco ? ` (${preco})` : ""}. Qual unidade pode me atender?`;
  return { preco, link: linkWhats(d.whats, mensagem, d.whatsDireto) };
}

/**
 * Uma linha do cardápio. A linha INTEIRA é o alvo do toque — nome, descrição e
 * preço entram no nome acessível do link, e o "Pedir" é um <span> com cara de
 * botão, não um <button> dentro de <a> (que seria HTML inválido e armadilha de
 * teclado). Sem WhatsApp a linha continua na página, só não vira link.
 */
function linhaItem(d, i, recuo) {
  const { preco, link } = pedido(d, i);
  // Sem invólucro: nome, preço, descrição e "Pedir" são filhos diretos da
  // grade, para o botão subir ao lado da descrição em vez de abrir uma faixa
  // só dele embaixo de tudo.
  const corpo = `${recuo}  <span class="item__nome">${t(i.nome)}</span>
${preco ? `${recuo}  <span class="item__preco">${t(preco)}</span>\n` : ""}${
    i.detalhe ? `${recuo}  <span class="item__detalhe">${t(i.detalhe)}</span>\n` : ""
  }${i.destaque ? `${recuo}  <span class="item__selo">${t(i.destaque)}</span>\n` : ""}`;
  const miolo = link
    ? `${recuo}<a class="item__link" href="${esc(link)}" target="_blank" rel="noopener">
${corpo}${recuo}  <span class="item__pedir">Pedir</span>
${recuo}</a>`
    : `${recuo}<div class="item__link">\n${corpo}${recuo}</div>`;
  return `${recuo.slice(2)}<li class="item${i.favorito ? " item--favorito" : ""}">\n${miolo}\n${recuo.slice(2)}</li>`;
}

/**
 * O cardápio em dois registros, como num balcão de verdade: o quadro atrás da
 * caixa, com meia dúzia de coisas grandes, e o cardápio impresso que você pega
 * com tudo. Os destaques são o quadro; o <details> por categoria é o impresso.
 *
 * O acordeão é <details>/<summary> puro — abre e fecha sem uma linha de
 * JavaScript, e com o JS desligado todas as categorias continuam alcançáveis.
 */
function cardapio(d) {
  if (!d.servicos.length) return "";
  const favoritos = d.servicos.flatMap((g) => g.itens.filter((i) => i.favorito));
  const nota = d.cardapioNota;
  return `    <section class="faixa cardapio" id="cardapio" aria-labelledby="t-cardapio">
      <div class="coluna">
        <h2 class="titulo" id="t-cardapio">${t(d.cardapioTitulo || "Cardápio")}</h2>
${divisor(d.ornamento)}
${nota ? `        <p class="nota nota--centro">${t(nota)}</p>\n` : ""}${
    favoritos.length ? `        <ul class="itens itens--favoritos">
${favoritos.map((i) => linhaItem(d, i, "            ")).join("\n")}
        </ul>\n` : ""
  }        <div class="completo">
${favoritos.length ? `          <h3 class="completo__titulo">Ver cardápio completo</h3>\n` : ""}
${d.servicos.map((g, n) => `          <details class="categoria"${n === 0 ? " open" : ""}>
            <summary class="categoria__cabeca">
              <span class="categoria__nome">${t(g.grupo || "Cardápio")}</span>
              <span class="categoria__conta">${g.itens.length} ${g.itens.length === 1 ? "opção" : "opções"}</span>
            </summary>
${g.nota ? `            <p class="categoria__nota">${t(g.nota)}</p>\n` : ""}            <ul class="itens">
${g.itens.map((i) => linhaItem(d, i, "                ")).join("\n")}
            </ul>
          </details>`).join("\n")}
        </div>
      </div>
    </section>`;
}

/** Horários da marca inteira — quando não estão dentro de cada unidade. */
function horarios(d) {
  if (!d.horariosGrupos.length) return "";
  if (!d.unidades.length && (d.endereco || d.mapa)) return ""; // já saiu no cartão
  return `    <section class="horarios" aria-labelledby="t-horarios">
      <div class="coluna">
        <h2 class="titulo" id="t-horarios">Horários</h2>
${divisor(d.ornamento)}
${selo(d.horarios, "        ")}${horas(d.horariosGrupos, "        ")}${
    d.aviso ? `        <p class="nota">${t(d.aviso)}</p>\n` : ""
  }      </div>
    </section>`;
}

function entrega(d) {
  if (!d.entrega) return "";
  return `    <section class="entrega" aria-labelledby="t-entrega">
      <div class="coluna">
        <h2 class="titulo" id="t-entrega">${t(d.entregaTitulo || "Delivery")}</h2>
${divisor(d.ornamento)}
${d.entrega.resumo ? `        <p class="corpo">${t(d.entrega.resumo)}</p>\n` : ""}${
    d.entrega.itens.length ? `        <ul class="entrega__lista">
${d.entrega.itens.map((i) => `          <li>${t(i)}</li>`).join("\n")}
        </ul>\n` : ""
  }      </div>
    </section>`;
}

/**
 * Instagram e o botão de fechamento. Sem rede nenhuma, o botão só se repete
 * quando há página entre ele e o do topo — numa página de duas linhas, repetir
 * o mesmo WhatsApp logo abaixo dele mesmo não ajuda ninguém.
 */
function redes(d, temMiolo) {
  const links = juntar([
    d.instagramLink && `          <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">Instagram${d.instagram ? ` <span class="redes__arroba">@${esc(d.instagram)}</span>` : ""}</a>`,
    d.tiktokLink && `          <a href="${esc(d.tiktokLink)}" target="_blank" rel="noopener">TikTok <span class="redes__arroba">@${esc(d.tiktok)}</span></a>`,
    d.facebookLink && `          <a href="${esc(d.facebookLink)}" target="_blank" rel="noopener">Facebook</a>`,
  ], "\n");
  if (!links && !(d.whatsLink && temMiolo)) return "";
  return `    <section class="redes" aria-labelledby="t-redes">
      <div class="coluna">
        <h2 class="titulo" id="t-redes">${t(links ? "Siga a gente" : "Falar com a gente")}</h2>
${divisor(d.ornamento)}
${links ? `        <div class="redes__lista">\n${links}\n        </div>\n` : ""}${
    d.whatsLink ? `        ${acao(d.whatsLink, "Pedir no WhatsApp", d.whatsFmt || "")}\n` : ""
  }      </div>
    </section>`;
}

/* --- página ------------------------------------------------------------- */

export function render(d) {
  const linha = juntar([d.ramo, d.cidadeUf], " — ");

  const rodapeDados = juntar([
    d.telefoneLink && !d.unidades.length && `      <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.email && `      <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `      <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
    d.registro && `      <p class="rodape__dado">${t(d.registro)}</p>`,
  ], "\n");

  const temHorario = Boolean(d.horarios) || d.unidades.some((u) => u.horarios);
  // Avaliação de verdade tem precedência sobre o andaime, sempre: os dois
  // juntos na mesma página seriam convite a confundir exemplo com depoimento.
  // `avaliacoesDemo` é null quando desligado e um array quando ligado; vazio
  // quer dizer "use os aspectos padrão do template".
  const demo = d.avaliacoes.length || !d.avaliacoesDemo
    ? []
    : (d.avaliacoesDemo.length ? d.avaliacoesDemo : DEMO_PADRAO);
  // Tem seção entre o botão do topo e o fim da página?
  const temMiolo = Boolean(
    d.galeria.length || d.servicos.length || d.entrega ||
    d.unidades.length || d.endereco || d.mapa || temHorario
  );

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: d.tons.fundo, vars: tonsDerivados(d) })}
</head>
<body>
${d.whatsLink ? `  <a class="pular" href="#pedir">Ir direto para o WhatsApp</a>\n` : ""}${defs(d, demo.length > 0 || d.avaliacoes.length > 0)}

  <header class="capa">
    <div class="coluna">
${d.logo
    ? `      <h1 class="capa__marca"><img class="marca" src="${esc(d.logo)}"${medida(d, d.logo)} decoding="async" fetchpriority="high" alt="${esc(d.nome)}"></h1>\n`
    : `      <h1 class="capa__marca marca marca--texto">${t(d.nome)}</h1>\n`
  }${assinatura(d)}
    </div>
  </header>

${chamada(d)}
${fotos(d)}
${cardapio(d)}
${d.avaliacoes.length ? avaliacoesReais(d) : avaliacoesDemo(d, demo)}
${enderecos(d)}
${horarios(d)}
${entrega(d)}
${redes(d, temMiolo)}

  <footer class="rodape">
    <div class="coluna">
      <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco && !d.unidades.length ? `      <address class="rodape__dado">${t(d.endereco.completo)}</address>\n` : ""}${
    rodapeDados ? rodapeDados + "\n" : ""
  }${linha ? `      <p class="rodape__creditos">${t(linha)}</p>\n` : ""}    </div>
  </footer>
${temHorario ? `  <script src="aberto.js" defer></script>\n` : ""}</body>
</html>
`;
}
