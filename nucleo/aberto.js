/* Selo "Aberto agora / Fechado" calculado no fuso de Campo Grande.
   Progressive enhancement: sem JS o selo simplesmente não aparece. */
(function () {
  var selos = document.querySelectorAll("[data-horarios]");
  if (!selos.length) return;

  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
  var CURTO = { dom: "dom", seg: "seg", ter: "ter", qua: "qua", qui: "qui", sex: "sex", sab: "sáb" };
  var MAPA = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function agora() {
    try {
      var partes = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Campo_Grande",
        weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
      }).formatToParts(new Date());
      var v = {};
      for (var i = 0; i < partes.length; i++) v[partes[i].type] = partes[i].value;
      var dia = MAPA[v.weekday];
      if (dia === undefined) return null;
      var hora = parseInt(v.hour, 10) % 24;
      return { dia: dia, min: hora * 60 + parseInt(v.minute, 10) };
    } catch (e) { return null; }
  }

  var min = function (hhmm) {
    var p = hhmm.split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  };

  function faixasDe(horarios, indice) {
    return horarios[DIAS[((indice % 7) + 7) % 7]] || [];
  }

  function estado(t, horarios) {
    // Faixas do dia, mais as de ontem que atravessam a meia-noite.
    var hoje = faixasDe(horarios, t.dia);
    for (var i = 0; i < hoje.length; i++) {
      var a = min(hoje[i][0]), f = min(hoje[i][1]);
      if (f <= a) f += 1440; // vira o dia
      if (t.min >= a && t.min < f) return { aberto: true, fecha: hoje[i][1] };
    }
    var ontem = faixasDe(horarios, t.dia - 1);
    for (var j = 0; j < ontem.length; j++) {
      var a2 = min(ontem[j][0]), f2 = min(ontem[j][1]);
      if (f2 <= a2 && t.min < f2) return { aberto: true, fecha: ontem[j][1] };
    }
    // Próxima abertura, olhando até 7 dias à frente.
    for (var d = 0; d < 8; d++) {
      var faixas = faixasDe(horarios, t.dia + d);
      for (var k = 0; k < faixas.length; k++) {
        var abre = min(faixas[k][0]);
        if (d > 0 || abre > t.min) {
          return { aberto: false, abre: faixas[k][0], dia: d, nomeDia: CURTO[DIAS[((t.dia + d) % 7 + 7) % 7]] };
        }
      }
    }
    return { aberto: false };
  }

  function pintar(selo, horarios) {
    var t = agora();
    if (!t) return;
    var e = estado(t, horarios);
    var rotulo = selo.querySelector("[data-selo-texto]") || selo;
    if (e.aberto) {
      selo.dataset.estado = "aberto";
      rotulo.textContent = "Aberto agora, fecha às " + e.fecha;
    } else if (e.abre) {
      selo.dataset.estado = "fechado";
      rotulo.textContent = e.dia === 0
        ? "Fechado — abre hoje às " + e.abre
        : e.dia === 1
          ? "Fechado — abre amanhã às " + e.abre
          : "Fechado — abre " + e.nomeDia + " às " + e.abre;
    } else {
      selo.dataset.estado = "fechado";
      rotulo.textContent = "Fechado";
    }
    selo.hidden = false;

    // Destaca a linha de horário do dia corrente.
    var hoje = DIAS[t.dia];
    var linhas = document.querySelectorAll("[data-dias]");
    for (var i = 0; i < linhas.length; i++) {
      if ((" " + linhas[i].getAttribute("data-dias") + " ").indexOf(" " + hoje + " ") > -1) {
        linhas[i].setAttribute("data-hoje", "");
      } else {
        linhas[i].removeAttribute("data-hoje");
      }
    }
  }

  function pintarTodos() {
    for (var i = 0; i < selos.length; i++) {
      var h;
      try { h = JSON.parse(selos[i].getAttribute("data-horarios")); } catch (e) { continue; }
      if (h) pintar(selos[i], h);
    }
  }

  pintarTodos();
  setInterval(pintarTodos, 60000);
})();
