(function () {
  var MONTHS = {
    june: { id: "june", label: "Июнь", warm: 92, hot: 9, hours: 25.0 },
    july: { id: "july", label: "Июль", warm: 127, hot: 14, hours: 34.9 },
    august: { id: "august", label: "Август", warm: 176, hot: 18, hours: 48.0 }
  };
  var ORDER = ["june", "july", "august"];
  var PREV = { july: "june", august: "july" };
  var TO = { june: "к июню", july: "к июлю", august: "к августу" };
  var WARM = "#e7e2d6";
  var HOT = "#d6f25c";
  var FUNNELS = {
    warm: [
      ["Начали диалог", 64],
      ["Оформили заказ или внесли деньги", 18],
      ["Полностью оплатили за 14 дней", 7]
    ],
    hot: [
      ["Начали диалог", 82],
      ["Оформили заказ или внесли деньги", 61],
      ["Полностью оплатили за 14 дней", 43]
    ]
  };
  var STATUS = { deficit: "дефицит", balance: "баланс", reserve: "резерв" };
  var state = { month: "august", funnel: "warm", shift: 7 };
  var painted = false;
  var lastMonth = state.month;

  function round1(n) {
    return Math.round((n + Number.EPSILON) * 10) / 10;
  }

  function fmt(n) {
    return round1(n).toFixed(1).replace(".", ",");
  }

  function up(n) {
    return Math.ceil(n - 1e-9);
  }

  function roster(hours) {
    return {
      shiftQ: hours / 7,
      shiftPeople: up(hours / 7),
      baseQ: hours / 5,
      basePeople: up(hours / 5),
      sixQ: hours / 6,
      sixPeople: up(hours / 6),
      reserve: up(hours / 5) + 2,
      evening: round1(0.64 * hours / 4)
    };
  }

  function statusOf(load) {
    if (load > 7) return "deficit";
    if (load > 6) return "balance";
    return "reserve";
  }

  function pct(now, then) {
    var value = ((now - then) / then) * 100;
    return (value > 0 ? "+" : "") + fmt(value) + "%";
  }

  function chart() {
    var max = 200;
    var el = document.getElementById("chart");
    var width = Math.max(280, el.clientWidth || 640);
    var height = Math.max(280, el.clientHeight || 340);
    var padT = 22;
    var padB = 32;
    var baseline = height - padB;
    var plot = baseline - padT;
    var group = width / 3;
    var barW = 34;
    var gap = 10;
    var parts = [
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Тёплые контакты костяным цветом, горячие заявки сигнальным. Цвета серий не совпадают.">'
    ];
    ORDER.forEach(function (id, index) {
      var month = MONTHS[id];
      var selected = id === state.month;
      var x = index * group + group / 2;
      var warmH = Math.max(10, (month.warm / max) * plot);
      var hotH = Math.max(10, (month.hot / max) * plot);
      var plateX = index * group + 16;
      if (selected) {
        parts.push(
          '<rect x="' + plateX + '" y="6" width="' + (group - 32) + '" height="' + (height - 12) + '" rx="12" fill="rgba(214,242,92,0.08)" stroke="#d6f25c" stroke-opacity="0.55"></rect>'
        );
      }
      function column(value, heightPx, left, fill) {
        var y = baseline - heightPx;
        return (
          '<rect x="' + left + '" y="' + y + '" width="' + barW + '" height="' + heightPx + '" rx="4" fill="' + fill + '">' +
            "<title>" + month.label + ", " + value + "</title></rect>" +
          '<text x="' + (left + barW / 2) + '" y="' + (y - 6) + '" text-anchor="middle" fill="' + fill + '" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="12">' +
            value + "</text>"
        );
      }
      parts.push(
        '<g opacity="' + (selected ? "1" : "0.72") + '">' +
          column(month.warm, warmH, x - barW - gap / 2, WARM) +
          column(month.hot, hotH, x + gap / 2, HOT) +
          '<text x="' + x + '" y="' + (height - 10) + '" text-anchor="middle" fill="' + (selected ? HOT : "#c2bdb4") + '" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="12">' +
            month.label + "</text>" +
        "</g>"
      );
    });
    parts.push("</svg>");
    document.getElementById("chart").innerHTML = parts.join("");
  }

  function funnel() {
    var rows = FUNNELS[state.funnel];
    var color = state.funnel === "hot" ? HOT : WARM;
    document.getElementById("funnel-bars").innerHTML = rows.map(function (row) {
      return (
        '<div class="funnel-row">' +
          "<p><span>" + row[0] + "</span><span>" + row[1] + " из 100</span></p>" +
          '<div class="track"><i style="width:' + row[1] + "%;background:" + color + '"></i></div>' +
        "</div>"
      );
    }).join("");
  }

  function paintChip(node, key) {
    node.className = "chip " + key;
    node.textContent = STATUS[key].charAt(0).toUpperCase() + STATUS[key].slice(1);
  }

  function flash() {
    var row = document.getElementById("kpi-row");
    var panel = document.getElementById("demand");
    row.classList.remove("flash");
    panel.classList.remove("flash");
    void row.offsetWidth;
    row.classList.add("flash");
    panel.classList.add("flash");
    clearTimeout(flash.timer);
    flash.timer = setTimeout(function () {
      row.classList.remove("flash");
      panel.classList.remove("flash");
    }, 700);
  }

  function render() {
    var month = MONTHS[state.month];
    var head = roster(month.hours);
    var load = month.hours / state.shift;
    var key = statusOf(load);
    var prevId = PREV[state.month];

    document.querySelectorAll("[data-month]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-month") === state.month ? "true" : "false");
    });
    document.querySelectorAll("[data-funnel]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-funnel") === state.funnel ? "true" : "false");
    });

    document.getElementById("kpi-warm").textContent = String(month.warm);
    document.getElementById("kpi-hot").textContent = String(month.hot);
    document.getElementById("plot-warm").textContent = String(month.warm);
    document.getElementById("plot-hot").textContent = String(month.hot);
    document.getElementById("plot-hot").className = "hot";
    document.getElementById("kpi-ratio").textContent = fmt(month.warm / month.hot);
    document.getElementById("kpi-hours").textContent = fmt(month.hours);
    document.getElementById("plot-hours").textContent = fmt(month.hours);
    document.getElementById("evening-presence").textContent = fmt(head.evening);
    document.getElementById("plot-evening").textContent = fmt(head.evening);
    document.getElementById("kpi-staff").textContent =
      "в смене " + head.shiftPeople + " · база " + head.basePeople;
    document.getElementById("period-name").textContent = month.label;

    if (!prevId) {
      document.getElementById("kpi-warm-delta").textContent = "Начало периода";
      document.getElementById("kpi-hot-delta").textContent = "Начало периода";
      document.getElementById("plot-delta").textContent = "Начало периода";
      document.getElementById("period-delta").textContent = month.label + " — старт наблюдения, сравнивать не с чем.";
    } else {
      var prev = MONTHS[prevId];
      var warmDelta = pct(month.warm, prev.warm);
      var hotDelta = pct(month.hot, prev.hot);
      document.getElementById("kpi-warm-delta").textContent = warmDelta + " " + TO[prevId];
      document.getElementById("kpi-hot-delta").textContent = hotDelta + " " + TO[prevId];
      document.getElementById("plot-delta").textContent = warmDelta + " " + TO[prevId];
      document.getElementById("period-delta").textContent =
        TO[prevId].charAt(0).toUpperCase() + TO[prevId].slice(1) + ": тёплые " + warmDelta + ", горячие " + hotDelta + ".";
    }

    var range = document.getElementById("shift-range");
    range.value = String(state.shift);
    range.setAttribute("aria-valuenow", String(state.shift));
    document.getElementById("shift-count").textContent = String(state.shift);
    document.getElementById("load-line").textContent = "Нагрузка " + fmt(load) + " ч на человека";
    paintChip(document.getElementById("status-chip"), key);

    var hours = fmt(month.hours);
    document.getElementById("roster-shift").textContent =
      hours + " ÷ 7 = " + fmt(head.shiftQ) + " → " + head.shiftPeople + " человек";
    document.getElementById("roster-base").textContent =
      hours + " ÷ 5 = " + fmt(head.baseQ) + " → " + head.basePeople + " человек";
    document.getElementById("roster-six").textContent =
      hours + " ÷ 6 = " + fmt(head.sixQ) + " → " + head.sixPeople + " человек";
    document.getElementById("roster-reserve").textContent = head.reserve + " человек";

    paintChip(document.getElementById("rec-status"), key);
    document.getElementById("rec-scenario").textContent = "Сейчас в сценарии " + STATUS[key] + ".";

    funnel();
    chart();
    requestAnimationFrame(chart);
    if (painted && state.month !== lastMonth) flash();
    lastMonth = state.month;
    painted = true;
  }

  document.querySelectorAll("[data-month]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.month = button.getAttribute("data-month");
      render();
    });
  });

  document.querySelectorAll("[data-funnel]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.funnel = button.getAttribute("data-funnel");
      render();
    });
  });

  document.getElementById("shift-range").addEventListener("input", function (event) {
    state.shift = Number(event.target.value);
    render();
  });

  var dialog = document.getElementById("recommendation");
  document.getElementById("open-rec").addEventListener("click", function () {
    render();
    dialog.showModal();
  });
  document.getElementById("close-rec").addEventListener("click", function () {
    dialog.close();
  });

  render();
})();
