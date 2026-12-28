// Horários: aceita o objeto por dia do cliente.json, agrupa dias iguais em
// linhas legíveis e produz a versão schema.org.

export const DIAS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

const NOME = {
  seg: "Segunda", ter: "Terça", qua: "Quarta", qui: "Quinta",
  sex: "Sexta", sab: "Sábado", dom: "Domingo",
};
const CURTO = {
  seg: "seg", ter: "ter", qua: "qua", qui: "qui",
  sex: "sex", sab: "sáb", dom: "dom",
};
const SCHEMA = {
  seg: "Monday", ter: "Tuesday", qua: "Wednesday", qui: "Thursday",
  sex: "Friday", sab: "Saturday", dom: "Sunday",
};

const HORA = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function normalizarFaixa(faixa) {
  if (!Array.isArray(faixa) || faixa.length < 2) return null;
  const abre = String(faixa[0]).trim();
  const fecha = String(faixa[1]).trim();
  if (!HORA.test(abre) || !HORA.test(fecha)) return null;
  return [abre.padStart(5, "0"), fecha.padStart(5, "0")];
}

/** Aceita {seg:[["08:00","18:00"]]} e também {seg:["08:00","18:00"]}. */
export function normalizarHorarios(bruto) {
  if (!bruto || typeof bruto !== "object") return null;
  const saida = {};
  let algumDia = false;
  for (const dia of DIAS) {
    let valor = bruto[dia];
    if (valor == null) { saida[dia] = []; continue; }
    if (Array.isArray(valor) && valor.length && !Array.isArray(valor[0])) valor = [valor];
    const faixas = (Array.isArray(valor) ? valor : []).map(normalizarFaixa).filter(Boolean);
    saida[dia] = faixas;
    if (faixas.length) algumDia = true;
  }
  return algumDia ? saida : null;
}

const chave = (faixas) => faixas.map((f) => f.join("-")).join("|");

/** Agrupa dias consecutivos com o mesmo horário: "Segunda a sexta". */
export function agruparHorarios(horarios) {
  if (!horarios) return [];
  const grupos = [];
  for (const dia of DIAS) {
    const k = chave(horarios[dia]);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.chave === k) ultimo.dias.push(dia);
    else grupos.push({ chave: k, dias: [dia], faixas: horarios[dia] });
  }
  return grupos.map((g) => {
    const primeiro = g.dias[0];
    const ultimo = g.dias[g.dias.length - 1];
    let rotulo;
    if (g.dias.length === 1) rotulo = NOME[primeiro];
    else if (g.dias.length === 2) rotulo = `${NOME[primeiro]} e ${NOME[ultimo].toLowerCase()}`;
    else rotulo = `${NOME[primeiro]} a ${NOME[ultimo].toLowerCase()}`;
    const textos = g.faixas.map(([a, b]) => `${a} \u2013 ${b}`);
    return {
      rotulo,
      textos: textos.length ? textos : ["Fechado"],
      dias: g.dias,
      faixas: g.faixas,
      fechado: g.faixas.length === 0,
    };
  });
}

/** openingHoursSpecification para o JSON-LD. */
export function horariosSchema(horarios) {
  if (!horarios) return [];
  const porFaixa = new Map();
  for (const dia of DIAS) {
    for (const [abre, fecha] of horarios[dia]) {
      const k = `${abre}-${fecha}`;
      if (!porFaixa.has(k)) porFaixa.set(k, { abre, fecha, dias: [] });
      porFaixa.get(k).dias.push(SCHEMA[dia]);
    }
  }
  return [...porFaixa.values()].map((f) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: f.dias,
    opens: f.abre,
    closes: f.fecha,
  }));
}

export { NOME, CURTO };
