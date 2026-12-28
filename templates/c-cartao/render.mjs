// c-cartao — "o cartão gravado"
// Chapa com filete duplo, selo-monograma e rótulos pendurados na margem.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#faf9f7",
  fundoAlt: "#f3f1ec",
  tinta: "#18211f",
  corPadrao: "#0e4c47",
  limiteNome: 14,
  tipoSchema: "ProfessionalService",
  fontes: ["spectral-400.woff2", "spectral-600.woff2", "public-sans.woff2"],
};

/** Iniciais do nome, até duas letras — o monograma do selo. */
function monograma(nome) {
  const ignorar = new Set(["de", "da", "do", "das", "dos", "e"]);
  const palavras = nome.split(/\s+/).filter((p) => p && !ignorar.has(p.toLowerCase()));
  const letras = palavras.map((p) => p[0]).join("").toUpperCase();
  return letras.slice(0, 2) || nome.slice(0, 2).toUpperCase();
}

function selo(d) {
  const letras = monograma(d.nome);
  const legenda = d.desde ? `desde ${d.desde}` : d.cidade;
  return `        <svg class="selo-marca" viewBox="0 0 100 100" role="img" aria-label="Selo ${esc(d.nome)}">
          <circle class="anel" cx="50" cy="50" r="46" pathLength="100"/>
          <circle class="anel anel-fino" cx="50" cy="50" r="40" pathLength="100"/>
          <text x="50" y="${legenda ? 52 : 58}" text-anchor="middle" font-size="27" font-weight="600" letter-spacing="1">${esc(letras)}</text>
${legenda ? `          <text x="50" y="70" text-anchor="middle" font-size="9" letter-spacing=".8" fill="#7d6336">${esc(legenda)}</text>\n` : ""}        </svg>`;
}

function nota(n) {
  return `<span class="voz__nota" role="img" aria-label="${n} de 5">${
    Array.from({ length: 5 }, (_, i) => `<i${i < n ? " data-cheia" : ""}></i>`).join("")
  }</span>`;
}

function servicos(d) {
  if (!d.servicos.length) return "";
  return `      <section class="bloco bloco--servicos" id="servicos" aria-labelledby="r-servicos">
        <h2 class="rotulo" id="r-servicos">Serviços</h2>
${d.servicos.map((g) => `        <div class="grupo">
${g.grupo ? `          <h3 class="grupo__nome">${t(g.grupo)}</h3>\n` : ""}          <ul>
${g.itens.map((i) => `            <li class="servico">
              <span class="servico__nome">${t(i.nome)}</span>
${i.preco ? `              <span class="servico__preco">${t(i.preco)}</span>\n` : ""}${i.detalhe ? `              <span class="servico__detalhe">${t(i.detalhe)}</span>\n` : ""}            </li>`).join("\n")}
          </ul>
        </div>`).join("\n")}
      </section>`;
}

function trabalho(d) {
  if (!d.diferenciais.length) return "";
  return `      <section class="bloco bloco--trabalho" aria-labelledby="r-trabalho">
        <h2 class="rotulo" id="r-trabalho">Como trabalhamos</h2>
        <ul>
${d.diferenciais.map((m) => `          <li class="ponto">
            <h3>${t(m.titulo)}</h3>
${m.texto ? `            <p>${t(m.texto)}</p>\n` : ""}          </li>`).join("\n")}
        </ul>
      </section>`;
}

function vozes(d) {
  if (!d.avaliacoes.length) return "";
  return `      <section class="bloco bloco--vozes" aria-labelledby="r-vozes">
        <h2 class="rotulo" id="r-vozes">Avaliações</h2>
${d.avaliacoes.map((a) => `        <figure class="voz">
          <blockquote>“${t(a.texto)}”</blockquote>
          <figcaption>
            <span>${esc(a.iniciais || "Cliente")}${a.quando ? `, ${t(a.quando)}` : ""}</span>
            ${nota(a.nota)}
          </figcaption>
        </figure>`).join("\n")}
      </section>`;
}

function horas(d) {
  if (!d.horariosGrupos.length) return "";
  return `      <section class="bloco bloco--horas" id="horarios" aria-labelledby="r-horas">
        <h2 class="rotulo" id="r-horas">Horários</h2>
        <dl>
${d.horariosGrupos.map((g) => `          <div class="hora${g.fechado ? " hora--fechado" : ""}" data-dias="${g.dias.join(" ")}">
            <dt>${esc(g.rotulo)}</dt>
            <dd>${g.textos.map(esc).join("<br>")}</dd>
          </div>`).join("\n")}
        </dl>
${d.aviso ? `        <p class="nota-pe">${t(d.aviso)}</p>\n` : ""}${
    d.foto ? `        <img class="foto" src="${esc(d.foto)}" width="1200" height="800" loading="lazy" decoding="async" alt="${esc(d.fotoAlt || `Recepção — ${d.nome}`)}">\n` : ""
  }      </section>`;
}

export function render(d) {
  const principal = d.whatsLink
    ? `          <a class="acao acao--principal" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
            <span>Marcar pelo WhatsApp</span>
            <small>resposta no horário comercial</small>
          </a>`
    : "";

  const acoes = juntar([
    principal,
    d.telefoneLink && `          <a class="acao" href="${esc(d.telefoneLink)}"><span>Ligar</span><small>${esc(d.telefoneFmt)}</small></a>`,
    d.servicos.length && `          <a class="acao" href="#servicos"><span>Serviços</span><small>com os valores</small></a>`,
    d.mapa && `          <a class="acao" href="${esc(d.mapa)}" target="_blank" rel="noopener"><span>Como chegar</span><small>abrir o mapa</small></a>`,
    d.horariosGrupos.length && `          <a class="acao" href="#horarios"><span>Horários</span><small>da semana</small></a>`,
  ], "\n");

  const rodapeDados = juntar([
    d.telefoneLink && `          <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.email && `          <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.instagramLink && `          <p class="rodape__dado">Instagram <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">@${esc(d.instagram)}</a></p>`,
    d.cnpj && `          <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
    d.registro && `          <p class="rodape__dado">${t(d.registro)}</p>`,
  ], "\n");

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: base.fundo })}
</head>
<body>
  <a class="pular" href="#acoes">Ir direto para o contato</a>
  <div class="cartao">
    <div class="registro">
      <header class="bloco bloco--abertura">
${selo(d)}
${d.logo ? `        <img class="abertura__logo" src="${esc(d.logo)}" width="224" height="224" alt="" decoding="async">\n` : ""}${
    d.ramo || d.cidadeUf ? `        <p class="abertura__ramo">${t(juntar([d.ramo, d.cidadeUf && `${d.ramo ? "em" : ""} ${d.cidadeUf}`.trim()], " "))}</p>\n` : ""
  }        <h1 class="abertura__nome">${t(d.nome)}</h1>
${d.slogan ? `        <p class="abertura__slogan">${t(d.slogan)}</p>\n` : ""}${
    d.horarios ? `        <p class="estado" hidden data-horarios='${esc(JSON.stringify(d.horarios))}'><span data-selo-texto></span></p>\n` : ""
  }      </header>

      <nav class="bloco bloco--acoes" id="acoes" aria-labelledby="r-acoes">
        <h2 class="rotulo" id="r-acoes">Contato</h2>
        <div class="acoes">
${acoes}
        </div>
      </nav>

${servicos(d)}
${trabalho(d)}
${vozes(d)}
${horas(d)}
    </div>

    <footer class="rodape">
      <div class="rodape__interno">
        <div>
          <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco ? `          <address>${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}${d.endereco.cep ? `<br>CEP ${esc(d.endereco.cep)}` : ""}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}        </div>
        <div>
${d.whatsLink ? `          <a class="acao acao--principal" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
            <span>Falar no WhatsApp</span>
            <small>${esc(d.whatsFmt)}</small>
          </a>\n` : ""}        </div>
      </div>
${d.desde || d.cidadeUf ? `      <p class="rodape__creditos">${t(d.nome)}${d.desde ? ` — desde ${esc(d.desde)}` : ""}${d.cidadeUf ? `, ${t(d.cidadeUf)}` : ""}</p>\n` : ""}
    </footer>
  </div>
${d.horarios ? `  <script src="aberto.js${d.versao ? `?v=${d.versao}` : ""}" defer></script>\n` : ""}</body>
</html>
`;
}
