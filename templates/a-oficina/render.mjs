// a-oficina — "a ordem de serviço"
// Folha de papel sobre o balcão: calha de rótulos, fios de 1px e carimbo.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#e4e3dd",
  fundoAlt: "#0e1013",
  tinta: "#17191c",
  corPadrao: "#f2c200",
  limiteNome: 9,
  tipoSchema: "AutoRepair",
  fontes: ["archivo.woff2", "archivo-black.woff2"],
};

// Tique de marcador, desenhado à mão — nada de ícone de biblioteca.
const tique = (cor) => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 13.5 L8.5 19.5 L21 4.5" stroke="${cor}" stroke-width="4.5" stroke-linecap="square"/>
      </svg>`;

const estrela = `<svg viewBox="0 0 20 19" aria-hidden="true"><path fill="var(--cor-borda)" d="M10 0l2.7 6.1 6.6.6-5 4.4 1.5 6.5L10 14.2 4.2 17.6l1.5-6.5-5-4.4 6.6-.6z"/></svg>`;

function linhaFicha(rotulo, valor) {
  if (!valor) return "";
  return `      <div class="ficha__linha">
        <dt>${esc(rotulo)}</dt>
        <dd>${valor}</dd>
      </div>`;
}

function secaoServicos(d) {
  if (!d.servicos.length) return "";
  const grupos = d.servicos.map((g) => `      <div class="grupo">
${g.grupo ? `        <h3 class="grupo__nome">${t(g.grupo)}</h3>\n` : ""}        <ul>
${g.itens.map((i) => `          <li class="item">
            <span class="item__nome">${t(i.nome)}</span>
${i.preco ? `            <span class="item__preco">${t(i.preco)}</span>\n` : ""}${i.detalhe ? `            <span class="item__detalhe">${t(i.detalhe)}</span>\n` : ""}          </li>`).join("\n")}
        </ul>
      </div>`).join("\n");

  return `    <section class="bloco bloco--servicos" id="servicos">
      <h2 class="titulo">O que a gente faz</h2>
${grupos}
    </section>`;
}

function secaoPorque(d) {
  if (!d.diferenciais.length) return "";
  return `    <section class="bloco bloco--porque" aria-labelledby="porque">
      <h2 class="titulo" id="porque">Por que trazer aqui</h2>
      <ul>
${d.diferenciais.map((m) => `        <li class="motivo">
          ${tique("var(--cor-borda)")}
          <div>
            <h3>${t(m.titulo)}</h3>
${m.texto ? `            <p>${t(m.texto)}</p>\n` : ""}          </div>
        </li>`).join("\n")}
      </ul>
    </section>`;
}

function secaoAvaliacoes(d) {
  if (!d.avaliacoes.length) return "";
  return `    <section class="bloco bloco--avaliacoes" aria-labelledby="avaliacoes">
      <h2 class="titulo" id="avaliacoes">Quem já passou por aqui</h2>
${d.avaliacoes.map((a) => `      <figure class="avaliacao">
        <div class="avaliacao__topo">
${a.iniciais ? `          <span class="avaliacao__iniciais">${esc(a.iniciais)}</span>\n` : ""}          <span class="estrelas" role="img" aria-label="${a.nota} de 5">${estrela.repeat(a.nota)}</span>
        </div>
        <blockquote>“${t(a.texto)}”</blockquote>
${a.quando ? `        <figcaption class="avaliacao__quando">${t(a.quando)}</figcaption>\n` : ""}      </figure>`).join("\n")}
    </section>`;
}

function secaoHorarios(d) {
  if (!d.horariosGrupos.length) return "";
  return `    <section class="bloco bloco--horarios" id="horarios">
      <h2 class="titulo">Horário de atendimento</h2>
      <dl>
${d.horariosGrupos.map((g) => `        <div class="hora${g.fechado ? " hora--fechado" : ""}" data-dias="${g.dias.join(" ")}">
          <dt>${esc(g.rotulo)}</dt>
          <dd>${g.textos.map(esc).join("<br>")}</dd>
        </div>`).join("\n")}
      </dl>
${d.aviso ? `      <p class="aviso">${t(d.aviso)}</p>\n` : ""}${
    d.foto ? `      <img class="foto" src="${esc(d.foto)}" width="1200" height="800" loading="lazy" decoding="async" alt="${esc(d.fotoAlt || `Fachada do ${d.nome}`)}">\n` : ""
  }    </section>`;
}

export function render(d) {
  const p = d.paleta;

  const botoes = juntar([
    d.whatsLink && `      <a class="botao botao--principal" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
        <span>Pedir orçamento</span>
        <span class="botao__nota">pelo WhatsApp</span>
      </a>`,
    d.telefoneLink && `      <a class="botao" href="${esc(d.telefoneLink)}">
        <span>Ligar</span>
        <span class="botao__nota">${esc(d.telefoneFmt)}</span>
      </a>`,
    d.servicos.length && `      <a class="botao" href="#servicos"><span>Serviços</span></a>`,
    d.mapa && `      <a class="botao" href="${esc(d.mapa)}" target="_blank" rel="noopener">
        <span>Como chegar</span>
        <span class="botao__nota">no mapa</span>
      </a>`,
    d.horariosGrupos.length && `      <a class="botao" href="#horarios"><span>Horários</span></a>`,
  ], "\n");

  const ficha = juntar([
    d.endereco && linhaFicha("onde", `${t(d.endereco.linha1)}${d.endereco.linha2 ? `<span class="fraco">${t(d.endereco.linha2)}</span>` : ""}`),
    d.telefoneLink && linhaFicha("telefone", `<a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a>`),
    d.whatsLink && linhaFicha("whatsapp", `<a href="${esc(d.whatsLink)}" target="_blank" rel="noopener">${esc(d.whatsFmt)}</a>`),
    d.email && linhaFicha("e-mail", `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`),
  ], "\n");

  const rodapeDados = juntar([
    d.cnpj && `      <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
    d.instagramLink && `      <p class="rodape__dado">Instagram <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">@${esc(d.instagram)}</a></p>`,
    d.mapa && `      <p class="rodape__dado">Localização <a href="${esc(d.mapa)}" target="_blank" rel="noopener">abrir no mapa</a></p>`,
  ], "\n");

  const rotuloTopo = juntar([
    d.ramo,
    d.cidadeUf && `${d.ramo ? "em" : "Oficina em"} ${d.cidadeUf}`,
  ], " ") || d.nome;

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: base.fundoAlt })}
</head>
<body>
  <a class="pular" href="#acoes">Ir direto para o atendimento</a>
  <div class="folha">
    <header class="topo">
      <div>
${d.logo ? `        <img class="topo__logo" src="${esc(d.logo)}" width="288" height="288" alt="" decoding="async">\n` : ""}        <p class="topo__rotulo">${t(rotuloTopo)}</p>
        <h1 class="topo__nome">${t(d.nome)}</h1>
${d.slogan ? `        <p class="topo__slogan">${t(d.slogan)}</p>\n` : ""}${
    d.horarios ? `        <p class="selo" hidden data-horarios='${esc(JSON.stringify(d.horarios))}'><span data-selo-texto></span></p>\n` : ""
  }      </div>
${d.desde ? `      <p class="carimbo"><span>desde</span><b>${esc(d.desde)}</b></p>\n` : ""}    </header>
    <div class="zebra" role="presentation"></div>

    <nav class="acoes" id="acoes" aria-label="Atendimento">
${botoes}
    </nav>

${ficha ? `    <section class="ficha" aria-label="Contato e endereço">
      <dl>
${ficha}
      </dl>
    </section>\n` : ""}
${secaoServicos(d)}
${secaoPorque(d)}
${secaoAvaliacoes(d)}
${secaoHorarios(d)}

    <footer class="rodape">
      <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco ? `      <address>${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}${d.endereco.cep ? `<br>CEP ${esc(d.endereco.cep)}` : ""}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}${
    d.whatsLink ? `      <a class="botao botao--principal" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
        <span>Chamar no WhatsApp</span>
        <span class="botao__nota">${esc(d.whatsFmt)}</span>
      </a>\n` : ""
  }${d.desde || d.cidadeUf ? `      <p class="rodape__creditos">${t(d.nome)}${d.desde ? ` — desde ${esc(d.desde)}` : ""}${d.cidadeUf ? `, ${t(d.cidadeUf)}` : ""}</p>\n` : ""}
    </footer>
  </div>
${d.horarios ? `  <script src="aberto.js${d.versao ? `?v=${d.versao}` : ""}" defer></script>\n` : ""}</body>
</html>
`;
}
