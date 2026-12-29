// h-academia — academia de bairro.
//
// O conceito é a MARCAÇÃO DO PISO. Academia é um galpão escuro de borracha
// onde tudo o que orienta está pintado no chão e na parede: a faixa que separa
// a área de peso livre, o letreiro de vinil recortado em letra condensada, a
// grade de aulas no quadro da entrada. Então a cor da marca entra aqui como
// TINTA CHAPADA — a barra que abre cada seção, o cartão do plano em destaque,
// o botão — e nunca como fio de um pixel. Fio fino é papelaria; o que esta
// página imita é piso pintado.
//
// O espaço é o argumento de venda, e por isso as fotos sangram de borda a
// borda, sem moldura: quem escolhe academia quer ver a sala, não um cartão
// com a sala dentro.
//
// Sem néon, sem raio, sem frase motivacional: tudo o que a página afirma veio
// do arquivo de dados. O conceito precisa servir a quem levanta 200 kg e a
// quem vai fazer a primeira aula de pilates, então o tom é de informação —
// nome, horário, preço, endereço — e não de arquibancada.
//
// Nada de academia nenhuma mora neste arquivo: cores, marca, modalidades,
// planos, grade e fotos saem todos do JSON.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { misturar, contraste } from "../../nucleo/cor.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#0d0e0f",      // borracha de piso
  fundoAlt: "#15181b",   // o bloco um passo acima: cartões e faixas
  tinta: "#f2f3f1",      // giz
  corPadrao: "#f5b700",  // amarelo de sinalização — anilha, fita, placa
  tipoSchema: "ExerciseGym",
  limiteNome: 11,
  // Os quatro acima são só o padrão: o JSON troca pelos campos "tons" e "cor".
  naoUsa: [
    "vitrine", "ocasioes", "dataEspecial", "envio", "entrega", "condicoes",
    "diferenciais", "avaliacoes", "atendimento", "unidades",
  ],
  // A página não desenha avaliação nenhuma, então ela também não pode marcar
  // review/aggregateRating no schema: dado estruturado precisa corresponder ao
  // que está à vista.
  semSchemaAvaliacoes: true,
  fontes: ["anton.woff2", "archivo.woff2"],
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

/**
 * Os tons de apoio nascem dos três do JSON, não ficam cravados no CSS: a
 * academia pode trocar o preto por um grafite ou clarear a página inteira que
 * cada tom é conferido, a cada build, contra o fundo em que vai ser usado.
 */
function tonsDerivados(d) {
  const { fundo, alt, tinta } = d.tons;
  return {
    fundo,
    alto: alt,
    tinta,
    // Texto secundário: o mais apagado que ainda passa em AA.
    calma: apagar(tinta, fundo),
    "calma-alta": apagar(tinta, alt),
    // Separadores. Não desenham caixa: só marcam onde uma linha termina.
    fio: misturar(fundo, tinta, 0.14),
    "fio-alto": misturar(alt, tinta, 0.16),
  };
}

/* --- pedaços repetidos -------------------------------------------------- */

// width/height reais do arquivo: a página não pula enquanto as fotos carregam.
const medida = (d, src) => {
  const m = d.medidas?.[src];
  return m ? ` width="${m.largura}" height="${m.altura}"` : "";
};

/**
 * Proporção do quadro das fotos de estrutura, calculada a partir das próprias
 * fotos da academia (a mediana, para uma foto deitada perdida no meio não
 * entortar a grade). Foto de espaço é quase sempre deitada, então a faixa é
 * de 3:2 a 2:1, e cai em 3:2 quando não há dimensão lida.
 *
 * Aqui a foto PREENCHE o quadro, diferente do catálogo de moda: cortar dois
 * dedos de teto de uma sala não tira nada de quem está decidindo onde treinar.
 */
function proporcaoFotos(d) {
  const razoes = (d.galeria ?? [])
    .map((g) => d.medidas?.[g.src])
    .filter((m) => m && m.largura && m.altura)
    .map((m) => m.largura / m.altura)
    .sort((a, b) => a - b);
  if (!razoes.length) return 1.5;
  const meio = razoes.length / 2;
  const mediana = razoes.length % 2
    ? razoes[Math.floor(meio)]
    : (razoes[meio - 1] + razoes[meio]) / 2;
  return Math.round(Math.min(2, Math.max(1.2, mediana)) * 1000) / 1000;
}

/**
 * Preço como a página mostra e como a mensagem do WhatsApp cita. Número puro
 * ganha o "R$"; qualquer coisa que já tenha palavra ou símbolo passa intacta,
 * então nunca sai "R$ R$" nem some o cifrão de "a partir de R$ 99".
 */
const precoDe = (preco) => (/^[\d.,]+$/.test(preco) ? `R$ ${preco}` : preco);

/** Botão. Chapado na cor da marca, ou só o contorno com a tinta por cima. */
function acao(href, rotulo, apoio, classe = " acao--contorno", oculto = "") {
  if (!href) return "";
  const externo = /^https?:/i.test(href) ? ` target="_blank" rel="noopener"` : "";
  return `<a class="acao${classe}" href="${esc(href)}"${externo}>
          <span class="acao__rotulo">${t(rotulo)}${
    oculto ? `<span class="so-leitor"> — ${t(oculto)}</span>` : ""
  }</span>
${apoio ? `          <span class="acao__apoio">${t(apoio)}</span>\n` : ""}        </a>`;
}

/**
 * O botão que a academia quer que seja clicado.
 *
 * Só vira "Agendar aula experimental" quando a academia confirmou que oferece
 * uma — o campo `experimental` no JSON. Sem essa confirmação ele é "Falar no
 * WhatsApp", e está certo assim: aula grátis prometida pela página e negada no
 * balcão custa mais caro que um botão menos animado.
 */
function acaoPrincipal(d, classe = " acao--cheia") {
  if (d.experimental) return acao(d.experimental.link, d.experimental.rotulo, d.whatsFmt, classe);
  return acao(d.whatsLink, "Falar no WhatsApp", d.whatsFmt, classe);
}

const selo = (horarios, recuo) =>
  horarios
    ? `${recuo}<p class="estado" hidden data-horarios='${esc(JSON.stringify(horarios))}'><span data-selo-texto></span></p>\n`
    : "";

/**
 * A abertura de cada seção: a barra pintada e o título condensado colado nela.
 * É a marca do piso — bloco sólido, não fio. A barra tem a altura da caixa-alta
 * do título, então ela cresce e encolhe junto com a tipografia.
 */
function cabecaSecao(id, titulo, nota = "") {
  return `        <h2 class="titulo" id="${esc(id)}"><span class="titulo__barra" aria-hidden="true"></span>${t(titulo)}</h2>
${nota ? `        <p class="nota">${t(nota)}</p>\n` : ""}`;
}

/**
 * "Como chegar". O link que a academia mandou tem prioridade; sem ele, o
 * endereço escrito vira uma busca no Google Maps — que cai no ponto certo sem
 * depender de a academia estar cadastrada lá.
 */
function linkMapa(mapa, endereco) {
  if (mapa) return mapa;
  if (!endereco) return "";
  const alvo = juntar([endereco.rua, endereco.bairro, endereco.cidade, endereco.uf], ", ");
  if (!alvo) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alvo)}`;
}

/* --- seções ------------------------------------------------------------- */

/**
 * A capa: a foto do espaço sangrando, a marca e o botão.
 *
 * A foto fica ACIMA do texto, não atrás dele. Texto sobre foto de cliente é
 * aposta — a academia manda o que tiver, e uma parede clara no lugar errado
 * derruba o contraste do nome inteiro. Aqui a foto termina numa barra pintada
 * e o texto começa no fundo sólido logo abaixo: a legibilidade não depende da
 * foto que chegar.
 */
function capa(d) {
  const local = juntar([d.endereco?.bairro, d.cidadeUf], ", ");
  const linha = d.ramo || (d.desde ? `Desde ${d.desde}` : "");
  const marca = d.logo
    ? (d.logoCompleto
        ? `        <h1 class="capa__marca"><img class="capa__logo capa__logo--marca" src="${esc(d.logo)}"${medida(d, d.logo)} decoding="async" fetchpriority="high" alt="${esc(d.nome)}"></h1>`
        : `        <img class="capa__logo" src="${esc(d.logo)}"${medida(d, d.logo)} decoding="async" fetchpriority="high" alt="">
        <h1 class="capa__nome">${t(d.nome)}</h1>`)
    : `        <h1 class="capa__nome">${t(d.nome)}</h1>`;

  return `  <header class="capa">
${d.foto ? `    <div class="capa__foto">
      <img src="${esc(d.foto)}"${medida(d, d.foto)} decoding="async" fetchpriority="high" alt="${esc(d.fotoAlt || `Interior da ${d.nome}`)}">
    </div>\n` : ""}    <div class="capa__faixa" aria-hidden="true"></div>
    <div class="coluna">
${marca}
${local ? `        <p class="capa__local">${t(local)}</p>\n` : ""}${
    linha ? `        <p class="capa__ramo">${t(linha)}</p>\n` : ""
  }${d.slogan ? `        <p class="capa__slogan">${t(d.slogan)}</p>\n` : ""}${selo(d.horarios, "        ")}${
    d.whatsLink ? `        ${acaoPrincipal(d)}\n` : ""
  }${d.experimental?.nota ? `        <p class="capa__nota">${t(d.experimental.nota)}</p>\n` : ""}    </div>
  </header>`;
}

/**
 * Modalidades. Vêm de `servicos`, que já é o campo de "o que a gente faz" no
 * projeto inteiro — e que já entra no catálogo do JSON-LD sem nenhum caminho
 * novo. Cada grupo do JSON ("Aulas coletivas", "Musculação") vira um bloco.
 */
function modalidades(d) {
  if (!d.servicos.length) return "";
  // Sem nome de grupo não existe h3 no meio, e a modalidade sobe de nível:
  // pular de h2 direto para h4 confunde quem navega por cabeçalhos.
  const grupos = d.servicos.map((g) => {
    const nivel = g.grupo ? "h4" : "h3";
    return `        <div class="modalidades__grupo">
${g.grupo ? `          <h3 class="grupo">${t(g.grupo)}</h3>\n` : ""}${
    g.nota ? `          <p class="nota">${t(g.nota)}</p>\n` : ""
  }          <ul class="modalidades">
${g.itens.map((i) => `            <li class="modalidade">
              <${nivel} class="modalidade__nome">${t(i.nome)}</${nivel}>
${i.detalhe ? `              <p class="modalidade__detalhe">${t(i.detalhe)}</p>\n` : ""}${
    i.preco ? `              <p class="modalidade__preco">${t(precoDe(i.preco))}</p>\n` : ""
  }${i.destaque ? `              <p class="modalidade__selo">${t(i.destaque)}</p>\n` : ""}            </li>`).join("\n")}
          </ul>
        </div>`;
  }).join("\n");

  return `    <section class="secao secao--modalidades" id="modalidades" aria-labelledby="t-modalidades">
      <div class="coluna">
${cabecaSecao("t-modalidades", d.modalidadesTitulo || "O que tem para treinar")}
${grupos}
      </div>
    </section>`;
}

/**
 * Planos.
 *
 * O preço é o dado que a pessoa veio buscar, então ele é a maior tipografia da
 * seção — maior que o nome do plano. Cada cartão leva o próprio botão, e a
 * mensagem já abre citando o plano: a academia recebe "queria saber do plano
 * Trimestral" em vez de "queria saber dos planos", e responde o preço certo de
 * primeira.
 *
 * O plano com `favorito: true` troca de tratamento em vez de ganhar enfeite:
 * ele é o único pintado na cor da marca. Hierarquia por área de tinta, não por
 * borda mais grossa.
 */
function planos(d) {
  if (!d.planos.length) return "";
  return `    <section class="secao secao--planos" id="planos" aria-labelledby="t-planos">
      <div class="coluna">
${cabecaSecao("t-planos", d.planosTitulo || "Planos")}
        <ul class="planos">
${d.planos.map((p) => {
    const preco = precoDe(p.preco);
    const inclui = p.inclui.length
      ? `            <ul class="plano__inclui">
${p.inclui.map((i) => `              <li>${t(i)}</li>`).join("\n")}
            </ul>\n`
      : "";
    return `          <li class="plano${p.favorito ? " plano--favorito" : ""}">
${p.destaque ? `            <p class="plano__selo">${t(p.destaque)}</p>\n` : ""}            <h3 class="plano__nome">${t(p.nome)}</h3>
${preco ? `            <p class="plano__preco"><span class="plano__valor">${t(preco)}</span>${
      p.periodo ? `<span class="plano__periodo">${t(p.periodo)}</span>` : ""
    }</p>\n` : ""}${p.detalhe ? `            <p class="plano__detalhe">${t(p.detalhe)}</p>\n` : ""}${inclui}${
      p.link ? `            ${acao(p.link, p.botao || `Quero o plano ${p.nome}`, "", p.favorito ? " acao--sobre" : " acao--contorno")}\n` : ""
    }          </li>`;
  }).join("\n")}
        </ul>
      </div>
    </section>`;
}

/**
 * Grade de aulas e horário de funcionamento — as duas coisas que a pessoa
 * confere antes de sair de casa, na mesma seção.
 *
 * A grade é um bloco por dia, e no celular ela se lê de cima para baixo como
 * a lista do dia. No desktop os blocos viram colunas lado a lado, que é o
 * quadro da parede. Dia sem aula não entra: coluna vazia é só ruído.
 *
 * Cada bloco leva `data-dias`, o mesmo atributo das linhas de horário — então
 * o aberto.js marca a coluna de hoje de graça, e sem JS a grade continua
 * inteira, só sem o destaque.
 */
function aulas(d) {
  const temGrade = Boolean(d.grade);
  const temHoras = d.horariosGrupos.length > 0;
  if (!temGrade && !temHoras) return "";
  const titulo = d.gradeTitulo || (temGrade ? "Aulas e horários" : "Horários");

  const grade = temGrade
    ? `        <div class="grade">
${d.grade.dias.map((dia) => `          <div class="grade__dia" data-dias="${esc(dia.dia)}">
            <h3 class="grade__rotulo">${esc(dia.rotulo)}</h3>
            <ul>
${dia.aulas.map((a) => `              <li class="aula">
${a.hora ? `                <span class="aula__hora">${esc(a.hora)}</span>\n` : ""}                <span class="aula__nome">${t(a.aula)}</span>
${a.detalhe || a.nivel ? `                <span class="aula__detalhe">${t(juntar([a.detalhe, a.nivel], ", "))}</span>\n` : ""}              </li>`).join("\n")}
            </ul>
          </div>`).join("\n")}
        </div>\n`
    : "";

  const funcionamento = temHoras
    ? `        <div class="funcionamento">
          <h3 class="grupo">Funcionamento</h3>
${selo(d.horarios, "          ")}          <dl class="horas">
${d.horariosGrupos.map((g) => `            <div${g.fechado ? ` class="horas--fechado"` : ""} data-dias="${esc(g.dias.join(" "))}">
              <dt>${esc(g.rotulo)}</dt>
              <dd>${g.textos.map(esc).join("<br>")}</dd>
            </div>`).join("\n")}
          </dl>
${d.aviso ? `          <p class="nota">${t(d.aviso)}</p>\n` : ""}        </div>\n`
    : "";

  return `    <section class="secao secao--aulas" id="horarios" aria-labelledby="t-horarios">
      <div class="coluna">
${cabecaSecao("t-horarios", titulo, d.grade?.nota || "")}
${grade}${funcionamento}      </div>
    </section>`;
}

/**
 * Os três quadros do andaime.
 *
 * Não são fotos nem fingem ser: são o lugar onde a foto vai entrar, desenhados
 * em moldura tracejada e anunciados pela palavra "Exemplo", que está escrita
 * AQUI e nunca vem do JSON. Servem para mostrar a seção à academia antes de as
 * fotos chegarem. Quem apagar esse prefixo transforma o andaime em promessa de
 * um espaço que ninguém fotografou — não mexa nele sem as fotos na mão.
 *
 * A lista padrão é o que toda academia tem; o JSON troca passando um array de
 * nomes em "estrutura_demo".
 */
const ESTRUTURA_PADRAO = ["Sala de musculação", "Sala de aulas coletivas", "Vestiário"];

function estruturaDemo(d, nomes) {
  if (!nomes.length) return "";
  return `    <section class="secao secao--estrutura" id="estrutura" aria-labelledby="t-estrutura">
      <div class="coluna">
${cabecaSecao("t-estrutura", d.estruturaTitulo || d.galeriaTitulo || "A academia por dentro")}
      </div>
      <ul class="quadros quadros--vazios">
${nomes.map((nome) => `        <li class="quadro quadro--vazio">
          <span class="quadro__aviso">Exemplo de layout</span>
          <span class="quadro__rotulo">${t(nome)}</span>
          <span class="quadro__texto">A foto entra aqui</span>
        </li>`).join("\n")}
      </ul>
    </section>`;
}

/**
 * A estrutura, em fotos. É a seção que vende: quem procura academia quer ver
 * a sala, o vestiário e quanto equipamento tem. Por isso as fotos sangram de
 * borda a borda, sem moldura e sem cartão em volta — a primeira ocupa a
 * largura inteira e as outras entram em par.
 */
function estrutura(d) {
  if (!d.galeria.length) return "";
  return `    <section class="secao secao--estrutura" id="estrutura" aria-labelledby="t-estrutura">
      <div class="coluna">
${cabecaSecao("t-estrutura", d.estruturaTitulo || d.galeriaTitulo || "A academia por dentro", d.galeriaNota)}
      </div>
      <ul class="quadros">
${d.galeria.map((g, i) => {
    const legenda = juntar([
      g.nome && `            <span class="quadro__nome">${t(g.nome)}</span>`,
      g.detalhe && `            <span class="quadro__detalhe">${t(g.detalhe)}</span>`,
    ], "\n");
    return `        <li class="quadro">
          <img src="${esc(g.src)}"${medida(d, g.src)} loading="${i < 2 ? "eager" : "lazy"}" decoding="async" alt="${esc(g.alt || g.nome || `Espaço da ${d.nome}`)}">
${legenda ? `          <span class="quadro__texto">\n${legenda}\n          </span>\n` : ""}        </li>`;
  }).join("\n")}
      </ul>
    </section>`;
}

/**
  * Endereço, rota, Instagram e o último botão. O fecho da página.
  *
  * `temMiolo` diz se existe alguma seção entre o botão do topo e este —
  * sem nenhuma, repetir o mesmo WhatsApp dois dedos abaixo dele mesmo não
  * ajuda ninguém, e a seção inteira some se o endereço também não veio.
  */
function onde(d, temMiolo) {
  const mapa = linkMapa(d.mapa, d.endereco);
  const temAlgo = d.endereco || mapa || d.instagramLink || d.facebookLink || d.tiktokLink || d.telefoneLink;
  if (!temAlgo) return "";
  const e = d.endereco;
  const redes = juntar([
    d.instagramLink && `        ${acao(d.instagramLink, "Instagram", d.instagram ? `@${d.instagram}` : "", " acao--contorno")}`,
    d.facebookLink && `        ${acao(d.facebookLink, "Facebook", "", " acao--contorno")}`,
    d.tiktokLink && `        ${acao(d.tiktokLink, "TikTok", d.tiktok ? `@${d.tiktok}` : "", " acao--contorno")}`,
  ], "\n");

  return `    <section class="secao secao--onde" id="onde" aria-labelledby="t-onde">
      <div class="coluna">
${cabecaSecao("t-onde", d.enderecosTitulo || "Onde treinar")}
${e ? `        <address class="onde">
${e.bairro ? `          <span class="onde__bairro">${t(e.bairro)}</span>\n` : ""}${
    e.linha1 ? `          <span class="onde__rua">${t(e.linha1)}</span>\n` : ""
  }${
    e.cidade || e.cep ? `          <span class="onde__cidade">${t(juntar([[e.cidade, e.uf].filter(Boolean).join("/"), e.cep && `CEP ${e.cep}`], ", "))}</span>\n` : ""
  }        </address>\n` : ""}${
    mapa ? `        ${acao(mapa, d.botaoMapa || "Como chegar", "no mapa", " acao--contorno")}\n` : ""
  }${redes ? redes + "\n" : ""}${
    d.telefoneLink ? `        ${acao(d.telefoneLink, "Ligar", d.telefoneFmt, " acao--contorno")}\n` : ""
  }${d.whatsLink && temMiolo ? `        ${acaoPrincipal(d)}\n` : ""}      </div>
    </section>`;
}

/* --- página ------------------------------------------------------------- */

export function render(d) {
  const rodapeDados = juntar([
    d.email && `        <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `        <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
    d.registro && `        <p class="rodape__dado">${t(d.registro)}</p>`,
  ], "\n");
  const creditos = juntar([d.ramo, d.cidadeUf, d.desde && `desde ${d.desde}`], ", ");

  // Com fotos de verdade o andaime some inteiro: os dois na mesma página
  // seriam convite a confundir moldura vazia com sala que não existe.
  const demo = d.galeria.length || !d.estruturaDemo
    ? []
    : (d.estruturaDemo.length ? d.estruturaDemo : ESTRUTURA_PADRAO);

  // Tem seção entre o botão do topo e o fim da página?
  const temMiolo = Boolean(
    d.servicos.length || d.planos.length || d.grade ||
    d.horariosGrupos.length || d.galeria.length || demo.length
  );

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, {
    fontes: base.fontes,
    tema: d.tons.fundo,
    vars: { ...tonsDerivados(d), "foto-proporcao": proporcaoFotos(d) },
  })}
</head>
<body>
${d.whatsLink ? `  <a class="pular" href="#onde">Ir direto para o atendimento</a>\n` : ""}
${capa(d)}

${modalidades(d)}
${planos(d)}
${aulas(d)}
${d.galeria.length ? estrutura(d) : estruturaDemo(d, demo)}
${onde(d, temMiolo)}

  <footer class="rodape">
    <div class="coluna">
      <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco ? `      <address class="rodape__dado">${t(d.endereco.completo)}</address>\n` : ""}${
    rodapeDados ? rodapeDados + "\n" : ""
  }${creditos ? `      <p class="rodape__creditos">${t(creditos)}</p>\n` : ""}    </div>
  </footer>
${d.horarios ? `  <script src="aberto.js" defer></script>\n` : ""}</body>
</html>
`;
}
