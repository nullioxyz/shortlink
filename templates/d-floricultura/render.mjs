// d-floricultura — "o buquê com a etiqueta de barbante"
// Pedido por ocasião no topo, vitrine de alturas irregulares no meio.
// A ocasião marcada como `tom: "sobrio"` (coroa de flores) sai sem cor de
// destaque, sem animação e sem linguagem de promoção.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#e9eee4",
  fundoAlt: "#1c2a22",
  tinta: "#1c2a22",
  corPadrao: "#c8456f",
  tipoSchema: "Florist",
  limiteNome: 11,
  // Campos que este template não desenha — o build avisa se vierem no JSON.
  naoUsa: ["avaliacoes", "diferenciais"],
  fontes: ["young-serif.woff2", "karla.woff2"],
};

/* --- marcas desenhadas à mão, nada de ícone de biblioteca --------------- */

const ramoPequeno = (cor) => `<svg class="ocasiao__marca" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 25C9 17.5 13.5 11.5 22.5 4.5" stroke="${cor}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M11.5 17.2C7.2 15.4 6 11.2 8.2 8.8c3 1.4 4.3 5.2 3.3 8.4Z" fill="${cor}"/>
          <path d="M15.4 12.1c.9-4 4-6.3 7.3-6.4.3 4.1-2.6 7.2-7.3 6.4Z" fill="${cor}"/>
        </svg>`;

const folhinha = `<svg class="servico__marca" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M2.5 15.5C2.5 8.3 7.8 2.8 15.5 2.5c.4 7.4-4.9 13-13 13Z" fill="var(--folha)"/>
              <path d="M3 15 12.8 5.2" stroke="var(--folha-clara)" stroke-width="1.2" stroke-linecap="round"/>
            </svg>`;

const BOTANICAS = [
  // tulipa
  `<path d="M50 113C50 88 50 64 50 45"/><path d="M50 45c-10 0-18-8-19.5-21C38 27 44.5 31 50 40c5.5-9 12-13 19.5-16C68 37 60 45 50 45Z"/><path d="M50 79c-12.5 0-22-8.5-24-21 12.5 0 22 8.5 24 21Z"/><path d="M50 95c12.5 0 22-8.5 24-21-12.5 0-22 8.5-24 21Z"/>`,
  // ramo
  `<path d="M49 114c0-26 2-54 9-84"/><path d="M52 93c-11.5 0-19.5-8-20.5-19.5C42.5 75 51 83 52 93Z"/><path d="M55 74c11.5-2 18.5-11 18.5-22C62 54 55 63 55 74Z"/><path d="M56.5 56C46 54 39 44.5 40 34c10 3 17 12.5 16.5 22Z"/><path d="M59 37c10-4 15-13 13-23-9 4-15 13.5-13 23Z"/>`,
  // vaso com planta
  `<path d="M30 77 36 113h28l6-36Z"/><path d="M25.5 69.5h49l-3.5 8h-42Z"/><path d="M50 69.5c0-15 0-25 0-33"/><path d="M50 53c-12 0-20-8.5-20-20 11.5 2 19.5 9.5 20 20Z"/><path d="M50 45c12.5-2 20.5-11 19.5-22.5C58 26 49.5 34.5 50 45Z"/>`,
];

const papelBotanico = (n) => `<svg viewBox="0 0 100 120" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BOTANICAS[n % BOTANICAS.length]}</svg>`;

/**
 * Semente por produto. Um ciclo simples por índice alinharia com as colunas
 * (a vitrine vira 2 e depois 3 colunas) e a primeira linha sairia toda igual.
 * O nome do produto quebra esse alinhamento sem virar aleatoriedade.
 */
function semente(nome, i) {
  let n = i * 13 + 7;
  for (const c of nome) n = (n * 31 + c.codePointAt(0)) % 100003;
  return n;
}

/**
 * Distribui tinta, formato e marca pelos produtos sem foto. Rodízio puro
 * garante equilíbrio; a ordem do rodízio vem da semente do nome, para o
 * resultado não cair alinhado com as colunas da vitrine.
 */
function sorteioDosPaineis(produtos) {
  const ordem = produtos
    .map((p, i) => ({ i, s: semente(p.nome, i) }))
    .sort((a, b) => a.s - b.s || a.i - b.i);
  const painel = [];
  ordem.forEach((o, k) => {
    painel[o.i] = { papel: k % 3, forma: k % 4, marca: (k + 1) % 3 };
  });
  return painel;
}

/* --- seções ------------------------------------------------------------ */

function ocasioes(d) {
  // Sem lista de ocasiões no JSON, a página ainda precisa de uma ação no
  // corpo: entra uma faixa única com a mensagem padrão do cliente.
  const lista = d.ocasioes.length
    ? d.ocasioes
    : d.whatsLink
      ? [{ rotulo: "Falar no WhatsApp", nota: "", tom: "", destaque: true, link: d.whatsLink }]
      : [];
  if (!lista.length) return "";
  return `    <nav class="faixa ocasioes" id="pedir" aria-label="Pedidos por ocasião">
${lista.map((o) => {
    const classe = o.tom === "sobrio" ? " ocasiao--sobrio" : o.destaque ? " ocasiao--destaque" : "";
    const corMarca = o.destaque ? "var(--cor-sobre)" : "var(--cor-borda)";
    return `      <a class="ocasiao${classe}" href="${esc(o.link)}" target="_blank" rel="noopener">
        <span class="ocasiao__rotulo">${t(o.rotulo)}</span>
${o.tom === "sobrio" ? "" : `        ${ramoPequeno(corMarca)}\n`}${
      o.nota ? `        <span class="ocasiao__nota">${t(o.nota)}</span>\n` : ""
    }      </a>`;
  }).join("\n")}
    </nav>`;
}

function dataEspecial(d) {
  const e = d.dataEspecial;
  if (!e) return "";
  return `    <aside class="data-especial" aria-labelledby="data-especial">
      <div class="faixa">
        <h2 class="data-especial__titulo" id="data-especial">${t(e.titulo)}</h2>
${e.texto ? `        <p class="data-especial__texto">${t(e.texto)}</p>\n` : ""}${
    e.prazo ? `        <p class="data-especial__prazo">${t(e.prazo)}</p>\n` : ""
  }${e.link ? `        <a class="data-especial__botao" href="${esc(e.link)}" target="_blank" rel="noopener">${t(e.botao)}</a>\n` : ""}      </div>
    </aside>`;
}

function vitrine(d) {
  if (!d.vitrine.length) return "";
  const paineis = sorteioDosPaineis(d.vitrine);
  const cartao = (p, i) => {
    const medida = d.medidas?.[p.foto];
    const painel = paineis[i];
    const quadro = p.foto
      ? `          <span class="produto__quadro">
            <img src="${esc(p.foto)}"${medida ? ` width="${medida.largura}" height="${medida.altura}"` : ""} loading="lazy" decoding="async" alt="${esc(p.fotoAlt || p.nome)}">
${p.etiqueta ? `            <span class="produto__exemplo">${t(p.etiqueta)}</span>\n` : ""}          </span>`
      : `          <span class="produto__quadro">
            <span class="produto__papel" data-papel="${painel.papel}" data-forma="${painel.forma}">${papelBotanico(painel.marca)}</span>
${p.etiqueta ? `            <span class="produto__exemplo">${t(p.etiqueta)}</span>\n` : ""}          </span>`;

    return `        <li class="produto">
          <a class="produto__link" href="${esc(p.link)}" target="_blank" rel="noopener">
${quadro}
            <span class="produto__corpo">
              <span class="produto__nome">${t(p.nome)}</span>
${p.detalhe ? `              <span class="produto__detalhe">${t(p.detalhe)}</span>\n` : ""}${
      p.preco ? `              <span class="produto__preco">${t(p.preco)}</span>\n` : ""
    }              <span class="produto__pedir">Pedir este</span>
            </span>
          </a>
        </li>`;
  };

  return `      <section class="faixa secao secao--vitrine" id="vitrine" aria-labelledby="t-vitrine">
        <div class="secao__linha"><h2 class="secao__titulo" id="t-vitrine">A vitrine</h2></div>
${d.vitrineNota ? `        <p class="secao__apoio">${t(d.vitrineNota)}</p>\n` : ""}        <ul class="vitrine">
${d.vitrine.map(cartao).join("\n")}
        </ul>
      </section>`;
}

function servicos(d) {
  if (!d.servicos.length) return "";
  return `      <section class="faixa secao secao--servicos" id="servicos" aria-labelledby="t-servicos">
        <div class="secao__linha"><h2 class="secao__titulo" id="t-servicos">Também fazemos</h2></div>
${d.servicos.map((g) => `        <div class="grupo">
${g.grupo ? `          <h3 class="grupo__nome">${t(g.grupo)}</h3>\n` : ""}          <ul>
${g.itens.map((i) => `            <li class="servico">
              ${folhinha}
              <span class="servico__nome">${t(i.nome)}</span>
${i.preco ? `              <span class="servico__preco">${t(i.preco)}</span>\n` : ""}${
      i.detalhe ? `              <span class="servico__detalhe">${t(i.detalhe)}</span>\n` : ""
    }            </li>`).join("\n")}
          </ul>
        </div>`).join("\n")}
      </section>`;
}

function entrega(d) {
  if (!d.entrega) return "";
  return `      <section class="faixa secao secao--entrega" aria-labelledby="t-entrega">
        <div class="secao__linha"><h2 class="secao__titulo" id="t-entrega">Entrega</h2></div>
        <div class="entrega">
${d.entrega.resumo ? `          <p class="entrega__resumo">${t(d.entrega.resumo)}</p>\n` : ""}${
    d.entrega.itens.length ? `          <ul class="entrega__itens">
${d.entrega.itens.map((i) => `            <li>${t(i)}</li>`).join("\n")}
          </ul>\n` : ""
  }        </div>
      </section>`;
}

function horas(d) {
  if (!d.horariosGrupos.length && !d.aviso && !d.foto) return "";
  const foto = d.foto
    ? `        <img class="foto-casa" src="${esc(d.foto)}"${
        d.medidas?.[d.foto] ? ` width="${d.medidas[d.foto].largura}" height="${d.medidas[d.foto].altura}"` : ""
      } loading="lazy" decoding="async" alt="${esc(d.fotoAlt || `Loja da ${d.nome}`)}">\n`
    : "";
  const recado = d.aviso ? `        <p class="recado">${t(d.aviso)}</p>\n` : "";

  // Sem horário no JSON não existe seção de horário: o recado e a foto da loja
  // saem num bloco sem título, em vez de ficarem sob um "Horário da loja" vazio.
  if (!d.horariosGrupos.length) {
    return `      <section class="faixa secao secao--horas">
${recado}${foto}      </section>`;
  }

  return `      <section class="faixa secao secao--horas" id="horarios" aria-labelledby="t-horas">
        <div class="secao__linha"><h2 class="secao__titulo" id="t-horas">Horário da loja</h2></div>
${`        <dl>
${d.horariosGrupos.map((g) => `          <div class="hora${g.fechado ? " hora--fechado" : ""}" data-dias="${g.dias.join(" ")}">
            <dt>${esc(g.rotulo)}</dt>
            <dd>${g.textos.map(esc).join("<br>")}</dd>
          </div>`).join("\n")}
        </dl>\n`}${recado}${foto}      </section>`;
}

/* --- página ------------------------------------------------------------ */

export function render(d) {
  const temTempo = Boolean(d.tempo);
  const etiqueta = (temTempo || d.desde)
    ? `      <div class="etiqueta${temTempo ? " etiqueta--texto" : ""}">
        <svg class="etiqueta__barbante" viewBox="0 0 84 36" fill="none" aria-hidden="true">
          <path d="M42 36C42 24 30 22 34 12c2-5 8-8 13-9" stroke="var(--barbante)" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
        <p class="etiqueta__cartao">${
          temTempo ? `<b>${t(d.tempo)}</b>` : `<span>desde</span><b>${esc(d.desde)}</b>`
        }</p>
      </div>`
    : "";

  const rodapeDados = juntar([
    d.telefoneLink && `          <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.instagramLink && `          <p class="rodape__dado">Instagram <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">@${esc(d.instagram)}</a></p>`,
    d.mapa && `          <p class="rodape__dado">Como chegar <a href="${esc(d.mapa)}" target="_blank" rel="noopener">abrir no mapa</a></p>`,
    d.email && `          <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `          <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
  ], "\n");

  const ramo = juntar([d.ramo, d.cidadeUf && `${d.ramo ? "em" : ""} ${d.cidadeUf}`.trim()], " ");

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: base.fundo })}
</head>
<body>
  <a class="pular" href="${d.ocasioes.length || d.whatsLink ? "#pedir" : "#rodape"}">Ir direto para o pedido</a>

  <div class="faixa">
    <header class="topo">
${d.logo && d.logoCompleto
    ? `      <h1 class="topo__logotipo"><img src="${esc(d.logo)}"${
        d.medidas?.[d.logo] ? ` width="${d.medidas[d.logo].largura}" height="${d.medidas[d.logo].altura}"` : ""
      } alt="${esc(d.nome)}" decoding="async" fetchpriority="high"></h1>${
        ramo ? `\n      <p class="topo__ramo topo__ramo--sob-logo">${t(ramo)}</p>` : ""}`
    : `${d.logo ? `      <img class="topo__logo" src="${esc(d.logo)}"${
        d.medidas?.[d.logo] ? ` width="${d.medidas[d.logo].largura}" height="${d.medidas[d.logo].altura}"` : ""
      } alt="" decoding="async">\n` : ""}${ramo ? `      <p class="topo__ramo">${t(ramo)}</p>\n` : ""}      <h1 class="topo__nome">${t(d.nome)}</h1>`}
${d.slogan ? `      <p class="topo__slogan">${t(d.slogan)}</p>\n` : ""}${
    d.horarios ? `      <p class="selo" hidden data-horarios='${esc(JSON.stringify(d.horarios))}'><span data-selo-texto></span></p>\n` : ""
  }${etiqueta}
    </header>
  </div>

${ocasioes(d)}
${dataEspecial(d)}

  <main>
${vitrine(d)}
${servicos(d)}
${entrega(d)}
${horas(d)}
  </main>

  <footer class="rodape" id="rodape">
    <div class="faixa">
      <div class="rodape__interno">
        <div>
          <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco ? `          <address>${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}${d.endereco.cep ? `<br>CEP ${esc(d.endereco.cep)}` : ""}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}        </div>
        <div>
${d.whatsLink ? `          <a class="rodape__botao" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
            <b>Falar no WhatsApp</b>
            <span>${esc(d.whatsFmt)}</span>
          </a>\n` : ""}        </div>
      </div>
${d.tempo || d.desde || d.cidadeUf ? `      <p class="rodape__creditos">${t(d.nome)}${
    d.tempo ? ` — ${t(d.tempo)}` : d.desde ? ` — desde ${esc(d.desde)}` : ""
  }${d.cidadeUf ? `, ${t(d.cidadeUf)}` : ""}</p>\n` : ""}    </div>
  </footer>
${d.horarios ? `  <script src="aberto.js${d.versao ? `?v=${d.versao}` : ""}" defer></script>\n` : ""}</body>
</html>
`;
}
