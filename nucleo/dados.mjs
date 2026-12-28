// Normaliza o cliente.json num modelo completo, com tudo que os templates
// precisam já derivado (links, endereço montado, SEO, JSON-LD).

import { lerHex, tokensDeCor } from "./cor.mjs";
import { normalizarHorarios, agruparHorarios, horariosSchema } from "./horarios.mjs";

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
      grupos.push({ grupo: "", itens: [{ nome: g.trim(), detalhe: "", preco: "", destaque: "" }] });
      continue;
    }
    if (!g || typeof g !== "object") continue;
    const itens = lista(g.itens).map((i) =>
      typeof i === "string"
        ? { nome: i.trim(), detalhe: "", preco: "", destaque: "" }
        : { nome: texto(i?.nome), detalhe: texto(i?.detalhe), preco: texto(i?.preco), destaque: texto(i?.destaque) }
    ).filter((i) => i.nome);
    if (itens.length) grupos.push({ grupo: texto(g.grupo), itens });
  }
  // Grupos soltos sem nome viram um só, para não criar seções órfãs.
  const semNome = grupos.filter((g) => !g.grupo);
  if (semNome.length > 1) {
    const unido = { grupo: "", itens: semNome.flatMap((g) => g.itens) };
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
    texto: texto(a?.texto),
    nota: Number.isFinite(+a?.nota) ? Math.max(1, Math.min(5, Math.round(+a.nota))) : 5,
    quando: texto(a?.quando),
  })).filter((a) => a.texto);
}

/** Monta um link de WhatsApp com a mensagem já escrita. */
function linkWhats(whats, mensagem) {
  return whats && mensagem ? `https://wa.me/${whats}?text=${encodeURIComponent(mensagem)}` : "";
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
  const whats = numeroWhatsapp(bruto?.whatsapp);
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

  const cor = lerHex(bruto?.cor, baseTemplate.corPadrao);
  const paleta = tokensDeCor(cor, baseTemplate.fundo, baseTemplate.tinta, baseTemplate.fundoAlt);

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
    whatsLink: whats ? `https://wa.me/${whats}?text=${encodeURIComponent(mensagem)}` : "",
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
    ocasioes: normalizarOcasioes(bruto?.ocasioes, nome, whats),
    vitrine: normalizarVitrine(bruto?.vitrine, nome, whats),
    vitrineNota: texto(bruto?.vitrineNota),
    dataEspecial: normalizarDataEspecial(bruto?.dataEspecial, nome, whats),
    entrega: normalizarEntrega(bruto?.entrega),
    logo: texto(bruto?.logo),
    foto: texto(bruto?.foto),
    fotoAlt: texto(bruto?.fotoAlt),
    og: texto(bruto?.og),
    site,
    indexar: bruto?.indexar !== false,
    paleta,
    ajusteNome,
    base: baseTemplate,
  };

  dados.titulo = [nome, slogan || (cidade && `${cidade}${uf ? "/" + uf : ""}`)]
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
    sameAs: d.instagramLink ? [d.instagramLink] : undefined,
    hasMap: d.mapa || undefined,
    email: d.email || undefined,
  };
  if (d.endereco) {
    ld.address = {
      "@type": "PostalAddress",
      streetAddress: d.endereco.rua || undefined,
      addressLocality: d.endereco.cidade || d.cidade || undefined,
      addressRegion: d.endereco.uf || d.uf || undefined,
      postalCode: d.endereco.cep || undefined,
      addressCountry: "BR",
    };
  }
  const horas = horariosSchema(d.horarios);
  if (horas.length) ld.openingHoursSpecification = horas;
  if (d.avaliacoes.length) {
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
