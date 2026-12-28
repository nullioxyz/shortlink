// b-vitrine — "o cardápio de parede, à noite"
// Toldo listrado com bainha recortada, tipo gigante e cardápio com fio-guia.

import { esc, t, juntar } from "../../nucleo/html.mjs";
import { cabeca } from "../../nucleo/cabeca.mjs";

export const base = {
  fundo: "#20140f",
  fundoAlt: "#f3e6ce",
  tinta: "#f3e6ce",
  corPadrao: "#e8552b",
  limiteNome: 10,
  tipoSchema: "LocalBusiness",
  fontes: ["anton.woff2", "newsreader.woff2"],
};

function cardapio(d) {
  if (!d.servicos.length) return "";
  const grupos = d.servicos.map((g) => `        <div class="grupo">
${g.grupo ? `          <h3 class="grupo__nome">${t(g.grupo)}</h3>\n` : ""}          <ul>
${g.itens.map((i) => `            <li class="prato">
              <p class="prato__linha">
                <span class="prato__nome">${t(i.nome)}</span>
${i.preco ? `                <span class="prato__guia" aria-hidden="true"></span>
                <span class="prato__preco">${t(i.preco)}</span>\n` : ""}              </p>
${i.detalhe ? `              <span class="prato__detalhe">${t(i.detalhe)}</span>\n` : ""}${
      i.destaque ? `              <span class="prato__destaque">${t(i.destaque)}</span>\n` : ""
    }            </li>`).join("\n")}
          </ul>
        </div>`).join("\n");

  return `      <section class="secao secao--cardapio" id="cardapio">
        <h2 class="secao__titulo">O cardápio</h2>
${grupos}
      </section>`;
}

function porque(d) {
  if (!d.diferenciais.length) return "";
  return `      <section class="secao secao--porque" aria-labelledby="porque">
        <h2 class="secao__titulo" id="porque">Da nossa cozinha</h2>
        <ul>
${d.diferenciais.map((m) => `          <li class="motivo"><b>${t(m.titulo)}</b>${m.texto ? `<span>${t(m.texto)}</span>` : ""}</li>`).join("\n")}
        </ul>
      </section>`;
}

function vozes(d) {
  if (!d.avaliacoes.length) return "";
  return `      <section class="secao secao--vozes" aria-labelledby="vozes">
        <h2 class="secao__titulo" id="vozes">Falaram por aí</h2>
${d.avaliacoes.map((a) => `        <figure class="voz">
          <blockquote>“${t(a.texto)}”</blockquote>
          <figcaption class="voz__assina">
${a.iniciais ? `            <span class="voz__iniciais" aria-hidden="true">${esc(a.iniciais.replace(/[^A-ZÀ-Ü]/g, "").slice(0, 2))}</span>\n` : ""}            <span>${esc(a.iniciais || "Cliente")}${a.quando ? `, ${t(a.quando)}` : ""}</span>
            <span class="nota" role="img" aria-label="${a.nota} de 5">${
              Array.from({ length: 5 }, (_, n) => `<i${n < a.nota ? " data-cheia" : ""}></i>`).join("")
            }</span>
          </figcaption>
        </figure>`).join("\n")}
      </section>`;
}

function horas(d) {
  if (!d.horariosGrupos.length) return "";
  return `      <section class="secao secao--horas" id="horarios">
        <h2 class="secao__titulo">Quando abre</h2>
        <dl>
${d.horariosGrupos.map((g) => `          <div class="hora${g.fechado ? " hora--fechado" : ""}" data-dias="${g.dias.join(" ")}">
            <dt>${esc(g.rotulo)}</dt>
            <span class="hora__guia" aria-hidden="true"></span>
            <dd>${g.textos.map(esc).join(" e ")}</dd>
          </div>`).join("\n")}
        </dl>
${d.aviso ? `        <p class="recado">${t(d.aviso)}</p>\n` : ""}${
    d.foto ? `        <img class="foto" src="${esc(d.foto)}" width="1200" height="800" loading="lazy" decoding="async" alt="${esc(d.fotoAlt || `Balcão do ${d.nome}`)}">\n` : ""
  }      </section>`;
}

export function render(d) {
  const chamada = (classe) => d.whatsLink
    ? `<a class="chamada${classe}" href="${esc(d.whatsLink)}" target="_blank" rel="noopener">
          <b>Pedir pelo WhatsApp</b>
          <span>a gente responde e já anota</span>
        </a>`
    : "";

  const atalhos = juntar([
    d.telefoneLink && `          <a class="atalho" href="${esc(d.telefoneLink)}">Ligar<small>${esc(d.telefoneFmt)}</small></a>`,
    d.mapa && `          <a class="atalho" href="${esc(d.mapa)}" target="_blank" rel="noopener">Como chegar<small>abrir o mapa</small></a>`,
    d.servicos.length && `          <a class="atalho" href="#cardapio">Cardápio<small>com os preços</small></a>`,
    d.horariosGrupos.length && `          <a class="atalho" href="#horarios">Horários<small>de hoje e da semana</small></a>`,
    d.instagramLink && `          <a class="atalho" href="${esc(d.instagramLink)}" target="_blank" rel="noopener">Instagram<small>@${esc(d.instagram)}</small></a>`,
  ], "\n");

  const rodapeDados = juntar([
    d.telefoneLink && `          <p class="rodape__dado">Telefone <a href="${esc(d.telefoneLink)}">${esc(d.telefoneFmt)}</a></p>`,
    d.instagramLink && `          <p class="rodape__dado">Instagram <a href="${esc(d.instagramLink)}" target="_blank" rel="noopener">@${esc(d.instagram)}</a></p>`,
    d.email && `          <p class="rodape__dado">E-mail <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`,
    d.cnpj && `          <p class="rodape__dado">CNPJ ${esc(d.cnpj)}</p>`,
  ], "\n");

  const ramo = juntar([d.ramo, d.cidadeUf && `em ${d.cidadeUf}`], " ");

  return `<!doctype html>
<html lang="pt-BR">
<head>
${cabeca(d, { fontes: base.fontes, tema: base.fundo })}
</head>
<body>
  <a class="pular" href="#acoes">Ir direto para o pedido</a>
  <div class="toldo" role="presentation"></div>

  <div class="vitrine">
${d.desde ? `    <p class="etiqueta"><span>desde</span><b>${esc(d.desde)}</b></p>\n` : ""}    <div class="coluna">
      <header class="marca">
${d.logo ? `        <img class="marca__logo" src="${esc(d.logo)}" width="256" height="256" alt="" decoding="async">\n` : ""}${
    ramo ? `        <p class="marca__ramo">${t(ramo)}</p>\n` : ""
  }        <h1 class="marca__nome">${t(d.nome)}</h1>
${d.slogan ? `        <p class="marca__slogan">${t(d.slogan)}</p>\n` : ""}${
    d.horarios ? `        <p class="selo" hidden data-horarios='${esc(JSON.stringify(d.horarios))}'><span data-selo-texto></span></p>\n` : ""
  }      </header>

      <nav class="acoes" id="acoes" aria-label="Pedidos e contato">
        ${chamada("")}
${atalhos ? `        <div class="atalhos">
${atalhos}
        </div>` : ""}
      </nav>
    </div>

    <main class="conteudo">
${cardapio(d)}
${porque(d)}
${vozes(d)}
${horas(d)}
    </main>
  </div>

  <footer class="rodape">
    <div class="rodape__interno">
      <div>
        <p class="rodape__nome">${t(d.nome)}</p>
${d.endereco ? `        <address>${t(d.endereco.linha1)}<br>${t(d.endereco.linha2)}${d.endereco.cep ? `<br>CEP ${esc(d.endereco.cep)}` : ""}</address>\n` : ""}${rodapeDados ? rodapeDados + "\n" : ""}${d.desde || d.cidadeUf ? `        <p class="rodape__creditos">${t(d.nome)}${d.desde ? `, desde ${esc(d.desde)}` : ""}${d.cidadeUf ? ` — ${t(d.cidadeUf)}` : ""}</p>\n` : ""}
      </div>
      <div>
        ${chamada("")}
      </div>
    </div>
  </footer>
${d.horarios ? `  <script src="aberto.js${d.versao ? `?v=${d.versao}` : ""}" defer></script>\n` : ""}</body>
</html>
`;
}
