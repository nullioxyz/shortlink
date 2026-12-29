// Normaliza o cliente.json num modelo completo, com tudo que os templates
// precisam já derivado (links, endereço montado, SEO, JSON-LD).

import { lerHex, tokensDeCor } from "./cor.mjs";
import { normalizarHorarios, agruparHorarios, horariosSchema, DIAS, NOME, CURTO } from "./horarios.mjs";

const texto = (v) => (typeof v === "string" && v.trim() ? v.trim() : "");
const lista = (v) => (Array.isArray(v) ? v : []);

/** Mantém só os dígitos e devolve o número internacional do WhatsApp. */
function numeroWhatsapp(bruto) {
  let d = String(bruto ?? "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("55") && d.length >= 12) d = d.slice(2);
  if (d.length < 10 || d.length > 11) return "";
  return `55${d}`;
}

function formatarTelefone(bruto) {
  const d = String(bruto ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return texto(bruto);
}

function normalizarServicos(bruto) {
  const grupos = [];
  for (const g of lista(bruto)) {
    if (typeof g === "string") {
      grupos.push({ grupo: "", nota: "", itens: [{ nome: g.trim(), detalhe: "", preco: "", destaque: "", favorito: false }] });
      continue;
    }
    if (!g || typeof g !== "object") continue;
    const itens = lista(g.itens).map((i) =>
      typeof i === "string"
        ? { nome: i.trim(), detalhe: "", preco: "", destaque: "", favorito: false }
        : {
            nome: texto(i?.nome),
            detalhe: texto(i?.detalhe),
            preco: texto(i?.preco),
            destaque: texto(i?.destaque),
            // Puxa o item para a fileira de destaques do cardápio. É flag,
            // não rótulo: quem quer rótulo visível usa "destaque", que é texto.
            favorito: i?.favorito === true,
          }
    ).filter((i) => i.nome);
    // "nota" é a frase de abertura da categoria ("Feitas de modo artesanal…").
    if (itens.length) grupos.push({ grupo: texto(g.grupo), nota: texto(g.nota ?? g.texto), itens });
  }
  // Grupos soltos sem nome viram um só, para não criar seções órfãs.
  const semNome = grupos.filter((g) => !g.grupo);
  if (semNome.length > 1) {
    const unido = { grupo: "", nota: "", itens: semNome.flatMap((g) => g.itens) };
    return [...grupos.filter((g) => g.grupo), unido];
  }
  return grupos;
}

function normalizarDiferenciais(bruto) {
  return lista(bruto).map((d) =>
    typeof d === "string"
      ? { titulo: d.trim(), texto: "" }
      : { titulo: texto(d?.titulo), texto: texto(d?.texto) }
  ).filter((d) => d.titulo);
}

function normalizarAvaliacoes(bruto) {
  return lista(bruto).map((a) => ({
    iniciais: texto(a?.iniciais).slice(0, 6).toUpperCase(),
    // Nome como o Google mostra: primeiro nome e inicial do sobrenome.
    nome: texto(a?.nome),
    texto: texto(a?.texto),
    nota: Number.isFinite(+a?.nota) ? Math.max(1, Math.min(5, Math.round(+a.nota))) : 5,
    // `nota` cai em 5 quando não vem no JSON, que é o padrão histórico dos
    // outros templates. Mas 5 por omissão é um palpite, não um dado: quem
    // desenha estrela precisa saber se a nota foi mesmo informada, senão
    // acaba afirmando uma avaliação que ninguém leu no print.
    notaInformada: Number.isFinite(+a?.nota),
    quando: texto(a?.quando),
    unidade: texto(a?.unidade),
    link: texto(a?.link),
  })).filter((a) => a.texto);
}

/**
 * Monta um link de WhatsApp com a mensagem já escrita.
 *
 * `direto` é um link pronto que o cliente mandou no lugar do número — o
 * atalho `wa.me/message/XXXX` do WhatsApp Business.
 *
 * Testado contra o servidor: `wa.me/message/XXXX?text=…` **descarta a
 * mensagem** — o 302 do wa.me redireciona para
 * `api.whatsapp.com/message/XXXX?autoload=1&app_absent=0` e o `text=` não vai
 * junto. Já o `api.whatsapp.com/message/XXXX?text=…` carrega o parâmetro até
 * o fim. Por isso o atalho é reescrito para essa forma antes de levar o texto.
 *
 * Mesmo assim o atalho é um quebra-galho: só o número em `whatsapp` garante a
 * mensagem em todo aparelho. Com o atalho, teste no celular antes de entregar.
 */
export function linkWhats(whats, mensagem, direto = "") {
  if (whats && mensagem) return `https://wa.me/${whats}?text=${encodeURIComponent(mensagem)}`;
  if (!direto) return "";
  if (!mensagem) return direto;
  const curto = direto.match(/^https:\/\/wa\.me\/message\/([A-Za-z0-9]+)\/?$/i);
  const base = curto ? `https://api.whatsapp.com/message/${curto[1]}` : direto;
  return `${base}${base.includes("?") ? "&" : "?"}text=${encodeURIComponent(mensagem)}`;
}

/** Aceita só links de WhatsApp, para não virar porta de saída para qualquer URL. */
function linkDeWhatsapp(bruto) {
  const v = texto(bruto);
  return /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(v) ? v : "";
}

/**
 * Unidades da mesma marca (duas lojas, dois WhatsApp). Cada uma carrega o
 * próprio número, endereço e horário — tudo opcional menos o nome.
 */
function normalizarVendedoras(bruto, nome, unidade, whatsUnidade) {
  return lista(bruto).map((v) => {
    if (typeof v === "string") v = { nome: v };
    const pessoa = texto(v?.nome);
    if (!pessoa) return null;
    const whats = numeroWhatsapp(v?.whatsapp) || whatsUnidade;
    const mensagem = texto(v?.mensagem)
      || `Olá, ${pessoa}! Vim pela página da ${nome}${unidade ? ` e queria falar com a loja ${unidade}` : ""}.`;
    return {
      nome: pessoa,
      foto: texto(v?.foto),
      fotoAlt: texto(v?.fotoAlt),
      funcao: texto(v?.funcao),
      whats,
      mensagem,
      link: linkWhats(whats, mensagem),
    };
  }).filter((v) => v && v.link);
}

function normalizarUnidades(bruto, nome) {
  return lista(bruto).map((u, i) => {
    if (!u || typeof u !== "object") return null;
    const rotulo = texto(u.nome) || `Unidade ${i + 1}`;
    const whats = numeroWhatsapp(u.whatsapp);
    const direto = linkDeWhatsapp(u.whatsappLink);
    const telefone = texto(u.telefone);
    const horarios = normalizarHorarios(u.horarios);
    const mensagem = texto(u.mensagem) || `Olá! Vim pela página da ${nome} e queria falar com a loja ${rotulo}.`;
    return {
      nome: rotulo,
      id: `u${i}`,
      whats,
      whatsFmt: whats ? formatarTelefone(whats) : "",
      mensagem,
      direto,
      mensagemPronta: Boolean(whats),
      link: linkWhats(whats, mensagem, direto),
      telefone,
      telefoneFmt: formatarTelefone(telefone),
      telefoneLink: telefone ? `tel:+55${telefone.replace(/\D/g, "").replace(/^55/, "")}` : "",
      endereco: montarEndereco(u.endereco),
      mapa: texto(u.mapa),
      horarios,
      horariosGrupos: agruparHorarios(horarios),
      nota: texto(u.nota),
      vendedoras: normalizarVendedoras(u.vendedoras, nome, rotulo, whats),
    };
  }).filter((u) => u && (u.whats || u.direto));
}

/**
 * Fotos editoriais que o template distribui entre as seções.
 *
 * Cada foto também pode ser um item de catálogo: com `nome` ("Saia tricô
 * evasê") e `detalhe` ("Rosa, branca, vermelha e marinho") ela ganha legenda
 * e botão próprio de WhatsApp. Sem `nome`, continua sendo só uma foto — é
 * assim que o e-moda usa.
 */
function normalizarGaleria(bruto, nome, whats, direto) {
  return lista(bruto).map((g, i) => {
    if (typeof g === "string") g = { src: g };
    const src = texto(g?.src) || texto(g?.foto);
    if (!src) return null;
    const titulo = texto(g?.nome);
    // A mensagem leva as duas coisas que a loja precisa saber de cara: de
    // onde a pessoa veio e qual peça ela estava olhando.
    const mensagem = texto(g?.mensagem) || (titulo
      ? `Olá! Vim pelo site da ${nome} e me interessei por: ${titulo}.`
      : `Olá! Vim pelo site da ${nome} e me interessei pela foto ${i + 1} do catálogo.`);
    return {
      src,
      alt: texto(g?.alt),
      nome: titulo,
      detalhe: texto(g?.detalhe),
      mensagem,
      link: linkWhats(whats, mensagem, direto),
    };
  }).filter(Boolean);
}

/** Bloco de "compro de outra cidade": envio para fora. */
function normalizarEnvio(bruto, nome) {
  if (!bruto || typeof bruto !== "object") return null;
  const titulo = texto(bruto.titulo);
  if (!titulo) return null;
  return {
    titulo,
    texto: texto(bruto.texto),
    botao: texto(bruto.botao) || "Falar no WhatsApp",
    mensagem: texto(bruto.mensagem) || `Olá! Vim pela página da ${nome} e compro de outra cidade. Queria saber sobre envio.`,
  };
}

/**
 * Lista de condições: troca, pagamento, reserva, o que a loja repete todo dia
 * no WhatsApp. Cada linha é um rótulo neutro mais o dado que importa —
 * "Prazo de troca:" / "7 dias corridos" — e o template desenha o dado com
 * mais peso. Só isso: nada aqui é inventado quando o JSON vem vazio.
 */
function normalizarCondicoes(bruto) {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
    const itens = normalizarCondicaoItens(bruto);
    return itens.length ? { titulo: "", nota: "", itens } : null;
  }
  const itens = normalizarCondicaoItens(bruto.itens);
  if (!itens.length) return null;
  return { titulo: texto(bruto.titulo), nota: texto(bruto.nota), itens };
}

function normalizarCondicaoItens(bruto) {
  return lista(bruto).map((i) => {
    if (typeof i === "string") i = { rotulo: i };
    // "Prazo de troca: 7 dias corridos" numa string só também funciona: o
    // que vem depois dos dois-pontos é o dado.
    let rotulo = texto(i?.rotulo);
    let destaque = texto(i?.destaque);
    if (!destaque && rotulo.includes(":")) {
      const corte = rotulo.indexOf(":");
      destaque = rotulo.slice(corte + 1).trim();
      rotulo = rotulo.slice(0, corte + 1).trim();
    }
    if (!rotulo && !destaque) return null;
    return { rotulo, destaque, icone: texto(i?.icone).toLowerCase() };
  }).filter(Boolean);
}

/** Botão opcional de atendimento automático (catálogo, bot, loja virtual). */
function normalizarAtendimento(bruto) {
  if (!bruto || typeof bruto !== "object") return null;
  const link = texto(bruto.link);
  if (!link) return null;
  return { rotulo: texto(bruto.rotulo) || "Atendimento automático", link, nota: texto(bruto.nota) };
}

/**
 * Botões por ocasião (floricultura e afins). Cada um leva a sua própria
 * mensagem pronta. `tom: "sobrio"` tira a cor de destaque e qualquer
 * animação — é o caso da coroa de flores.
 */
function normalizarOcasioes(bruto, nome, whats) {
  return lista(bruto).map((o) => {
    if (typeof o === "string") o = { rotulo: o };
    const rotulo = texto(o?.rotulo);
    if (!rotulo) return null;
    const mensagem = texto(o?.mensagem) || `Olá! Vim pela página do ${nome}. ${rotulo}.`;
    return {
      rotulo,
      nota: texto(o?.nota),
      tom: texto(o?.tom) === "sobrio" ? "sobrio" : "",
      destaque: o?.destaque === true,
      mensagem,
      link: linkWhats(whats, mensagem),
    };
  }).filter(Boolean);
}

/** Vitrine de produtos: foto opcional, preço opcional, pedido pelo WhatsApp. */
function normalizarVitrine(bruto, nome, whats) {
  return lista(bruto).map((p) => {
    if (typeof p === "string") p = { nome: p };
    const titulo = texto(p?.nome);
    if (!titulo) return null;
    const mensagem = texto(p?.mensagem) || `Olá! Vim pela página do ${nome} e queria pedir: ${titulo}.`;
    return {
      nome: titulo,
      preco: texto(p?.preco),
      detalhe: texto(p?.detalhe),
      foto: texto(p?.foto),
      fotoAlt: texto(p?.fotoAlt),
      etiqueta: texto(p?.etiqueta),
      mensagem,
      link: linkWhats(whats, mensagem),
    };
  }).filter(Boolean);
}

/**
 * Planos de mensalidade. Cada um abre o WhatsApp citando o próprio nome —
 * é a diferença entre "quero saber dos planos" e uma conversa que já começa
 * sabendo qual.
 *
 * `preco` e `periodo` são texto livre: "149,90" e "por mês", ou
 * "a partir de R$ 99" sozinho. `inclui` é a lista do que entra no plano.
 * `destaque` é rótulo visível ("Mais procurado"); `favorito` é só a flag que
 * puxa o cartão para a frente — a mesma divisão do cardápio do g-forno.
 */
function normalizarPlanos(bruto, nome, whats, direto) {
  return lista(bruto).map((p) => {
    if (typeof p === "string") p = { nome: p };
    const titulo = texto(p?.nome);
    if (!titulo) return null;
    const mensagem = texto(p?.mensagem)
      || `Olá! Vim pela página da ${nome} e queria saber do plano ${titulo}.`;
    return {
      nome: titulo,
      preco: texto(p?.preco),
      periodo: texto(p?.periodo),
      detalhe: texto(p?.detalhe),
      destaque: texto(p?.destaque),
      favorito: p?.favorito === true,
      inclui: lista(p?.inclui).map((i) => texto(i)).filter(Boolean),
      botao: texto(p?.botao),
      mensagem,
      link: linkWhats(whats, mensagem, direto),
    };
  }).filter(Boolean);
}

/**
 * Grade de aulas: as mesmas chaves de dia dos horários (`seg`…`dom`), cada uma
 * com a lista de aulas daquele dia. Aceita o objeto solto ou embrulhado em
 * `dias`, e cada aula como string ("19:00 Funcional" não — a hora é campo) ou
 * como `{ hora, aula, detalhe, nivel }`.
 *
 * Dia sem aula some da grade: uma coluna vazia na parede é só ruído. A ordem
 * dentro do dia é a do relógio, não a do arquivo — o cliente manda a grade na
 * ordem que lembrar.
 */
function normalizarGrade(bruto) {
  if (!bruto || typeof bruto !== "object") return null;
  const fonte = bruto.dias && typeof bruto.dias === "object" ? bruto.dias : bruto;
  const dias = [];
  for (const dia of DIAS) {
    const aulas = lista(fonte[dia]).map((a) => {
      if (typeof a === "string") a = { aula: a };
      const aula = texto(a?.aula) || texto(a?.nome);
      if (!aula) return null;
      return {
        hora: texto(a?.hora),
        aula,
        detalhe: texto(a?.detalhe),
        nivel: texto(a?.nivel),
      };
    }).filter(Boolean);
    aulas.sort((x, y) => x.hora.localeCompare(y.hora));
    if (aulas.length) dias.push({ dia, rotulo: NOME[dia], curto: CURTO[dia], aulas });
  }
  if (!dias.length) return null;
  return { titulo: texto(bruto.titulo), nota: texto(bruto.nota), dias };
}

/**
 * Aula experimental. Existe só quando a academia disse que oferece: sem este
 * campo o botão principal da página volta a ser "Falar no WhatsApp", porque
 * prometer aula grátis que ninguém confirmou é problema no balcão.
 *
 * `true` basta; objeto troca o rótulo, a nota e a mensagem.
 */
function normalizarExperimental(bruto, nome, whats, direto) {
  if (!bruto) return null;
  if (bruto === true) bruto = {};
  if (typeof bruto === "string") bruto = { nota: bruto };
  if (typeof bruto !== "object" || Array.isArray(bruto)) return null;
  const mensagem = texto(bruto.mensagem)
    || `Olá! Vim pela página da ${nome} e queria agendar uma aula experimental.`;
  const link = linkWhats(whats, mensagem, direto);
  if (!link) return null;
  return {
    rotulo: texto(bruto.rotulo) || "Agendar aula experimental",
    nota: texto(bruto.nota),
    mensagem,
    link,
  };
}

/** Faixa de data comemorativa: liga e desliga pelo JSON. */
function normalizarDataEspecial(bruto, nome, whats) {
  if (!bruto || typeof bruto !== "object") return null;
  if (bruto.ativa === false) return null;
  const titulo = texto(bruto.titulo);
  if (!titulo) return null;
  const mensagem = texto(bruto.mensagem) || `Olá! Vim pela página do ${nome} e queria encomendar para o ${titulo}.`;
  return {
    titulo,
    texto: texto(bruto.texto),
    prazo: texto(bruto.prazo),
    botao: texto(bruto.botao) || `Encomendar para o ${titulo}`,
    mensagem,
    link: linkWhats(whats, mensagem),
  };
}

/**
 * Andaime de layout: a marcação de onde um conteúdo que ainda não chegou vai
 * cair. Usado pelo g-forno nas avaliações e pelo h-academia nas fotos da
 * estrutura.
 *
 * `true` liga a seção com a lista padrão do template; um array de strings
 * troca essa lista. Devolve `null` (desligado) ou um array — vazio quer dizer
 * "o template escolhe".
 *
 * Isto **não é o conteúdo**: é o lugar dele. Quem desenha o andaime é
 * obrigado a anunciá-lo como exemplo na própria página, com a palavra escrita
 * no render e nunca vinda do JSON.
 */
function normalizarAndaime(bruto) {
  if (bruto === true) return [];
  if (!Array.isArray(bruto)) return null;
  const itens = bruto.map((i) => texto(i)).filter(Boolean);
  return itens.length ? itens : null;
}

/** Entrega: aceita uma frase solta ou { resumo, itens: [] }. */
function normalizarEntrega(bruto) {
  if (typeof bruto === "string") {
    const r = bruto.trim();
    return r ? { resumo: r, itens: [] } : null;
  }
  if (!bruto || typeof bruto !== "object") return null;
  const resumo = texto(bruto.resumo);
  const itens = lista(bruto.itens).map((i) => texto(i)).filter(Boolean);
  return resumo || itens.length ? { resumo, itens } : null;
}

function montarEndereco(e) {
  if (!e || typeof e !== "object") return null;
  const rua = texto(e.rua) || texto(e.logradouro);
  const bairro = texto(e.bairro);
  const cidade = texto(e.cidade);
  const uf = texto(e.uf);
  const cep = texto(e.cep);
  const complemento = texto(e.complemento);
  if (!rua && !bairro && !cidade) return null;
  const linha1 = [rua, complemento].filter(Boolean).join(" — ");
  const linha2 = [bairro, [cidade, uf].filter(Boolean).join("/")].filter(Boolean).join(", ");
  return {
    rua, bairro, cidade, uf, cep, complemento,
    linha1, linha2,
    completo: [linha1, linha2, cep && `CEP ${cep}`].filter(Boolean).join(" · "),
  };
}

export function normalizar(bruto, baseTemplate) {
  const nome = texto(bruto?.nome) || "Sem nome";
  const unidades = normalizarUnidades(bruto?.unidades, nome);
  // Sem WhatsApp no topo, o da primeira unidade vira o padrão da página.
  const whats = numeroWhatsapp(bruto?.whatsapp) || unidades[0]?.whats || "";
  // Link pronto do WhatsApp, para quem mandou o atalho em vez do número.
  const whatsDireto = linkDeWhatsapp(bruto?.whatsappLink) || unidades[0]?.direto || "";
  const mensagem = texto(bruto?.mensagem) || `Olá! Vim pela página do ${nome} e queria um orçamento.`;
  const horarios = normalizarHorarios(bruto?.horarios);
  const endereco = montarEndereco(bruto?.endereco);
  const cidade = texto(bruto?.cidade) || endereco?.cidade || "";
  const uf = texto(bruto?.uf) || endereco?.uf || "";
  const instagram = texto(bruto?.instagram).replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
  const telefone = texto(bruto?.telefone);
  const desde = Number.isFinite(+bruto?.desde) && +bruto.desde > 1900 ? String(Math.trunc(+bruto.desde)) : "";

  // Nomes longos não podem quebrar no meio da palavra no display: o build
  // calcula um fator de redução a partir da maior palavra do nome.
  const maiorPalavra = nome.split(/\s+/).reduce((m, p) => Math.max(m, p.length), 0);
  const limite = baseTemplate.limiteNome || 10;
  const ajusteNome = Math.min(1, Math.round((limite / Math.max(maiorPalavra, 1)) * 1000) / 1000);

  // Tons da página: o template traz os padrões e o JSON pode trocar os três
  // (campo "tons"). A derivação de contraste usa os valores já trocados —
  // senão a garantia de AA valeria para um fundo que não está mais lá.
  const tons = {
    fundo: lerHex(bruto?.tons?.fundo, baseTemplate.fundo),
    alt: lerHex(bruto?.tons?.alt, baseTemplate.fundoAlt),
    tinta: lerHex(bruto?.tons?.tinta, baseTemplate.tinta),
  };
  const cor = lerHex(bruto?.cor, baseTemplate.corPadrao);
  const paleta = tokensDeCor(cor, tons.fundo, tons.tinta, tons.alt);

  const site = texto(bruto?.site).replace(/\/$/, "");
  const slogan = texto(bruto?.slogan);
  const descricao = texto(bruto?.descricao) || [
    slogan,
    cidade && `${nome} em ${[cidade, uf].filter(Boolean).join("/")}.`,
    whats && "Peça seu orçamento pelo WhatsApp.",
  ].filter(Boolean).join(" ").slice(0, 300);

  const dados = {
    nome,
    ramo: texto(bruto?.ramo),
    // Linha de apresentação da marca. Sem ela, o template compõe a partir de
    // "ramo" e "desde".
    subtitulo: texto(bruto?.subtitulo),
    // "sans" quando o letreiro da marca do cliente é uma sem-serifa e o nome
    // precisa ser composto como logotipo, não como título editorial.
    estiloNome: texto(bruto?.estiloNome) === "sans" ? "sans" : "serifa",
    // true quando o arquivo da logo já contém o nome escrito: aí a imagem vira
    // o cabeçalho e o nome em texto fica só para leitor de tela, sem repetir.
    logoCompleto: bruto?.logoCompleto === true,
    tempo: texto(bruto?.tempo),
    slogan,
    descricao,
    desde,
    cidade,
    uf,
    cidadeUf: [cidade, uf].filter(Boolean).join("/"),
    endereco,
    cnpj: texto(bruto?.cnpj),
    telefone,
    telefoneFmt: formatarTelefone(telefone),
    telefoneLink: telefone ? `tel:+55${telefone.replace(/\D/g, "").replace(/^55/, "")}` : "",
    whats,
    whatsFmt: whats ? formatarTelefone(whats) : "",
    whatsLink: linkWhats(whats, mensagem, whatsDireto),
    whatsDireto,
    // Só dá para entregar a conversa já escrita quando existe um número de
    // verdade. Com o atalho wa.me/message o WhatsApp ignora o ?text=.
    mensagemPronta: Boolean(whats),
    mensagem,
    instagram,
    instagramLink: instagram ? `https://instagram.com/${instagram}` : "",
    email: texto(bruto?.email),
    mapa: texto(bruto?.mapa),
    aviso: texto(bruto?.aviso),
    registro: texto(bruto?.registro),
    horarios,
    horariosGrupos: agruparHorarios(horarios),
    servicos: normalizarServicos(bruto?.servicos),
    diferenciais: normalizarDiferenciais(bruto?.diferenciais),
    avaliacoes: normalizarAvaliacoes(bruto?.avaliacoes),
    avaliacoesDemo: normalizarAndaime(bruto?.avaliacoes_demo ?? bruto?.avaliacoesDemo),
    ocasioes: normalizarOcasioes(bruto?.ocasioes, nome, whats),
    vitrine: normalizarVitrine(bruto?.vitrine, nome, whats),
    vitrineNota: texto(bruto?.vitrineNota),
    catalogoNota: texto(bruto?.catalogoNota),
    dataEspecial: normalizarDataEspecial(bruto?.dataEspecial, nome, whats),
    // Academia: planos, grade de aulas e aula experimental. Template que não
    // conhece os campos ignora, como todo o resto desta lista.
    planos: normalizarPlanos(bruto?.planos, nome, whats, whatsDireto),
    grade: normalizarGrade(bruto?.grade),
    experimental: normalizarExperimental(bruto?.experimental, nome, whats, whatsDireto),
    estruturaDemo: normalizarAndaime(bruto?.estrutura_demo ?? bruto?.estruturaDemo),
    modalidadesTitulo: texto(bruto?.modalidadesTitulo),
    planosTitulo: texto(bruto?.planosTitulo),
    gradeTitulo: texto(bruto?.gradeTitulo),
    estruturaTitulo: texto(bruto?.estruturaTitulo),
    entrega: normalizarEntrega(bruto?.entrega),
    // Troca, pagamento, reserva: o que a loja repete todo dia no WhatsApp.
    // Template que não conhece o campo ignora.
    condicoes: normalizarCondicoes(bruto?.condicoes),
    unidades,
    galeria: normalizarGaleria(bruto?.galeria, nome, whats, whatsDireto),
    galeriaTitulo: texto(bruto?.galeriaTitulo),
    galeriaNota: texto(bruto?.galeriaNota),
    galeriaBotao: texto(bruto?.galeriaBotao),
    momentosTitulo: texto(bruto?.momentosTitulo),
    // Títulos e rótulos que o g-forno deixa a loja trocar. Texto solto: quem
    // não usa continua recebendo string vazia e nem repara.
    enderecosTitulo: texto(bruto?.enderecosTitulo),
    cardapioTitulo: texto(bruto?.cardapioTitulo),
    cardapioNota: texto(bruto?.cardapioNota),
    entregaTitulo: texto(bruto?.entregaTitulo),
    botaoMapa: texto(bruto?.botaoMapa),
    // O desenho que marca os divisores: "espiral", "trigo", "losango" — ou
    // nada, que é o padrão. Template que não conhece o campo ignora.
    ornamento: texto(bruto?.ornamento).toLowerCase(),
    envio: normalizarEnvio(bruto?.envio, nome),
    atendimento: normalizarAtendimento(bruto?.atendimento),
    tiktok: texto(bruto?.tiktok).replace(/^@/, "").replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/, "").replace(/\/$/, ""),
    facebook: texto(bruto?.facebook).replace(/^https?:\/\/(www\.)?facebook\.com\//, "").replace(/\/$/, ""),
    logo: texto(bruto?.logo),
    foto: texto(bruto?.foto),
    fotoAlt: texto(bruto?.fotoAlt),
    og: texto(bruto?.og),
    site,
    indexar: bruto?.indexar !== false,
    paleta,
    tons,
    ajusteNome,
    base: baseTemplate,
  };

  dados.tiktokLink = dados.tiktok ? `https://www.tiktok.com/@${dados.tiktok}` : "";
  dados.facebookLink = dados.facebook ? `https://www.facebook.com/${dados.facebook}` : "";

  dados.titulo = [nome, slogan || dados.ramo || (cidade && `${cidade}${uf ? "/" + uf : ""}`)]
    .filter(Boolean).join(" — ").slice(0, 70);

  dados.jsonLd = montarJsonLd(dados);
  return dados;
}

function montarJsonLd(d) {
  const ld = {
    "@context": "https://schema.org",
    "@type": d.base.tipoSchema || "LocalBusiness",
    name: d.nome,
    description: d.descricao || undefined,
    telephone: d.telefoneFmt || d.whatsFmt || undefined,
    url: d.site || undefined,
    image: d.og && d.site ? `${d.site}/${d.og.replace(/^\//, "")}` : undefined,
    foundingDate: d.desde || undefined,
    sameAs: [d.instagramLink, d.tiktokLink, d.facebookLink].filter(Boolean).length
      ? [d.instagramLink, d.tiktokLink, d.facebookLink].filter(Boolean)
      : undefined,
    hasMap: d.mapa || undefined,
    email: d.email || undefined,
  };
  // Sem endereço no topo, vale o da primeira unidade: um LocalBusiness sem
  // address nenhum é um sinal fraco para busca.
  const enderecoPrincipal = d.endereco || d.unidades?.[0]?.endereco || null;
  if (!d.hasMap && d.unidades?.[0]?.mapa) ld.hasMap = d.unidades[0].mapa;
  if (enderecoPrincipal) {
    const e = enderecoPrincipal;
    ld.address = {
      "@type": "PostalAddress",
      streetAddress: e.rua || undefined,
      addressLocality: e.cidade || d.cidade || undefined,
      addressRegion: e.uf || d.uf || undefined,
      postalCode: e.cep || undefined,
      addressCountry: "BR",
    };
  }
  // Duas lojas ou mais: cada uma vira uma filial com endereço e horário próprios.
  if ((d.unidades?.length ?? 0) > 1) {
    ld.department = d.unidades.map((u) => {
      const filial = {
        "@type": d.base.tipoSchema || "LocalBusiness",
        name: `${d.nome} — ${u.nome}`,
        telephone: u.telefoneFmt || u.whatsFmt || undefined,
        hasMap: u.mapa || undefined,
      };
      if (u.endereco) {
        filial.address = {
          "@type": "PostalAddress",
          streetAddress: u.endereco.rua || undefined,
          addressLocality: u.endereco.cidade || d.cidade || undefined,
          addressRegion: u.endereco.uf || d.uf || undefined,
          postalCode: u.endereco.cep || undefined,
          addressCountry: "BR",
        };
      }
      const horas = horariosSchema(u.horarios);
      if (horas.length) filial.openingHoursSpecification = horas;
      return filial;
    });
  }
  const horas = horariosSchema(d.horarios);
  if (horas.length) ld.openingHoursSpecification = horas;
  // Alguns templates desenham avaliação na página mas ficam de fora do
  // schema de propósito: marcar `review`/`aggregateRating` só vale quando o
  // conjunto está conferido e completo, e um rich snippet errado é problema
  // do cliente, não nosso. O template pede isso com `semSchemaAvaliacoes`.
  if (d.avaliacoes.length && !d.base.semSchemaAvaliacoes) {
    ld.review = d.avaliacoes.map((a) => ({
      "@type": "Review",
      reviewRating: { "@type": "Rating", ratingValue: a.nota, bestRating: 5 },
      author: { "@type": "Person", name: a.iniciais || "Cliente" },
      reviewBody: a.texto,
    }));
    const media = d.avaliacoes.reduce((s, a) => s + a.nota, 0) / d.avaliacoes.length;
    ld.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: media.toFixed(1),
      reviewCount: d.avaliacoes.length,
      bestRating: 5,
    };
  }
  const ofertas = [
    ...d.servicos.flatMap((g) =>
      g.itens.map((i) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: i.nome, description: i.detalhe || undefined },
      }))
    ),
    // Preço é texto livre no JSON ("a partir de R$ 120"), então não entra
    // como valor numérico: só o produto.
    ...(d.vitrine ?? []).map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Product", name: p.nome, description: p.detalhe || undefined },
    })),
    ...(d.planos ?? []).map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.nome, description: p.detalhe || undefined },
    })),
  ];
  if (ofertas.length) {
    ld.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: d.vitrine?.length && !d.servicos.length ? "Produtos" : "Serviços e produtos",
      itemListElement: ofertas,
    };
  }
  return JSON.parse(JSON.stringify(ld));
}
