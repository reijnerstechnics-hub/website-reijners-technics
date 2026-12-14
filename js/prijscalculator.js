// =====================================================================
// KEUZEHULP  (op de pagina Toestellen onder de lijst, #prijs; vroeger "prijsadvies")
// ---------------------------------------------------------------------
// Drie korte vragen, één per scherm: hoeveel kamers, hoe groot is elke
// kamer, en wat vindt de klant het belangrijkst. Daarna ziet hij drie
// toestellen die bij die wens passen, de voordeligste eerst, ZONDER bedrag:
// sinds 6-11-2026 staan er geen prijzen meer op de site (Rims keuze, vraag 99);
// de prijs bespreekt Rim na het gratis plaatsbezoek. Welke toestellen dat zijn
// en in welke volgorde (per combinatie van kamers), staat in js/prijzen.js
// (zie "wensen": kandidaten en volgorde; Rim, 14-12-2026).
//
// Per voorstel zoekt de keuzehulp zelf de eenvoudigste opstelling:
// meerdere kamers op één multi-split buitenunit als het toestel dat kan,
// anders een eigen buitenunit per kamer. Maximaal
// RT_PRIJZEN.maxPerBuitenunit binnenunits per buitenunit.
//
// Foto en uitleg van een toestel komen van de kaart in de lijst met alle
// toestellen (via data-model).
// =====================================================================
(function () {
  var root = document.getElementById("pc");
  if (!root || typeof RT_PRIJZEN === "undefined") return;

  var P = RT_PRIJZEN;
  var KW_PER_M2 = 0.1; // vuistregel: ongeveer 1 kW per 10 m² (zoals in de FAQ en op de toestelpagina)
  var STORE_KEY = "rt-prijsadvies-v3";
  var NIVEAUS = ["voordelig", "kwaliteit", "premium"];

  var SIZES = [
    { v: "s", t: "Klein", s: "tot 15\u00a0m²", m2: 12 },
    // Rim (14-12-2026, vraag 163: "ja voor de zekerheid maar niet overdrijven"): een kamer van 15 tot 25 m² krijgt
    // een toestel dat tot 25 m² aankan (2,5 kW), geen 2,0 kW meer (dat is voor een kamer tot ongeveer 22 m²).
    // De andere groottes blijven zoals ze waren.
    { v: "m", t: "Gemiddeld", s: "15 tot 25\u00a0m²", m2: 25 },
    { v: "l", t: "Groot", s: "25 tot 40\u00a0m²", m2: 32 },
    { v: "xl", t: "Heel groot", s: "meer dan 40\u00a0m²", m2: 48 },
  ];

  function kwTxt(k) {
    return Number(k).toFixed(1).replace(".", ",") + " kW"; // vaste spatie: "5,0 kW" breekt niet af
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function find(list, key, val) {
    for (var i = 0; i < list.length; i++) if (list[i][key] === val) return list[i];
    return null;
  }

  // ---------- toestellen: foto en uitleg uit de lijst met alle toestellen ----------
  var MODELS = P.toestellen.map(function (t) {
    var sizes = Object.keys(t.maten)
      .map(parseFloat)
      .sort(function (a, b) {
        return a - b;
      });
    var cta = document.querySelector('.device-cta[data-model="' + t.model.replace(/"/g, '\\"') + '"]');
    var card = cta ? cta.closest(".device-card") : null;
    var img = card ? card.querySelector(".device-photo img") : null;
    var desc = card ? card.querySelector(".device-desc") : null;
    return {
      cfg: t,
      sizes: sizes,
      img: img ? img.getAttribute("src") || img.getAttribute("data-src") : "",
      desc: desc ? desc.textContent.trim() : "",
      slug: card ? card.dataset.slug || "" : "",
    };
  });
  function modelByName(name) {
    for (var i = 0; i < MODELS.length; i++) if (MODELS[i].cfg.model === name) return MODELS[i];
    return null;
  }
  // bestaat dit vermogen als set (kind 0) of als losse binnenunit (kind 1)? 1 of null
  function price(m, kw, kind) {
    var row = m.cfg.maten[kw.toFixed(1)] || m.cfg.maten[String(kw)];
    return row ? row[kind] : null;
  }
  // Kleinste uitvoering >= gewenst vermogen die als set (0) of losse binnenunit (1) bestaat.
  function sizeFor(m, want, kind) {
    var ok = m.sizes.filter(function (s) {
      return price(m, s, kind) != null;
    });
    if (!ok.length) return null;
    for (var i = 0; i < ok.length; i++) if (ok[i] >= want - 0.001) return ok[i];
    return ok[ok.length - 1];
  }

  // =====================================================================
  // REKENEN
  // =====================================================================
  // Eén kamer met een eigen buitenunit (single-split). Het werk wordt per aanvraag gerekend (calculate).
  function singleUnit(m, item) {
    var kw = sizeFor(m, item.kw, 0);
    if (kw == null) return null;
    return { multi: false, items: [item], kw: [kw] };
  }

  // Meerdere kamers op één multi-split buitenunit
  function multiUnit(m, items) {
    var series = P.multi[m.cfg.multi];
    if (!series || items.length > P.maxPerBuitenunit) return null;
    var kws = [],
      sum = 0;
    for (var i = 0; i < items.length; i++) {
      var kw = sizeFor(m, items[i].kw, 1);
      if (kw == null) return null;
      kws.push(kw);
      sum += kw;
    }
    // de kleinste buitenunit die past (minste poorten, dan het kleinste vermogen)
    var best = null;
    series.units.forEach(function (u) {
      if (u.poorten < items.length) return;
      if (u.kw * P.multiMaxAansluiting < sum) return;
      if (!best || u.poorten < best.poorten || (u.poorten === best.poorten && u.kw < best.kw)) best = u;
    });
    if (!best) return null;
    return {
      multi: true,
      items: items,
      kw: kws,
    };
  }

  // Zo weinig mogelijk buitenunits: kamers samen op multi-split buitenunits als
  // het toestel dat kan, anders een eigen buitenunit per kamer.
  function unitsFor(m, items) {
    var singles = [],
      rest = [],
      out = [];
    items.forEach(function (it) {
      (m.cfg.multi && sizeFor(m, it.kw, 1) != null ? rest : singles).push(it);
    });
    if (rest.length === 1) singles.push(rest.pop());
    if (rest.length) {
      var sorted = rest.slice().sort(function (a, b) {
        return b.kw - a.kw;
      });
      var done = false;
      for (var k = Math.ceil(sorted.length / P.maxPerBuitenunit); k <= sorted.length && !done; k++) {
        var cap = Math.ceil(sorted.length / k);
        var groups = [];
        for (var g = 0; g < k; g++) groups.push({ items: [], sum: 0 });
        sorted.forEach(function (it) {
          var tgt = null;
          groups.forEach(function (gr) {
            if (gr.items.length < cap && (!tgt || gr.sum < tgt.sum)) tgt = gr;
          });
          tgt.items.push(it);
          tgt.sum += it.kw;
        });
        var units = [];
        var ok = groups.every(function (gr) {
          if (!gr.items.length) return true;
          var u = gr.items.length === 1 ? singleUnit(m, gr.items[0]) : multiUnit(m, gr.items);
          if (u) units.push(u);
          return !!u;
        });
        if (ok) {
          out = out.concat(units);
          done = true;
        }
      }
      if (!done) singles = singles.concat(rest);
    }
    singles.forEach(function (it) {
      var u = singleUnit(m, it);
      if (u) out.push(u);
    });
    return out;
  }

  // de opstelling voor de kamers van de klant (zonder bedrag)
  function calculate(m) {
    var items = roomList().map(function (r, i) {
      return { naam: r.naam, kw: r.m2 * KW_PER_M2, i: i };
    });
    return { model: m, units: unitsFor(m, items) };
  }

  // Korte omschrijving van de opstelling, bv. "1 buitenunit met 3 binnenunits"
  function opstelling(res) {
    var n = res.units.length;
    var binnen = res.units.reduce(function (s, u) {
      return s + u.items.length;
    }, 0);
    if (binnen === 1) return "1 toestel binnen en 1 toestel buiten";
    if (n === 1) return "1 buitenunit met " + binnen + " binnenunits (één per kamer)";
    if (n === binnen) return binnen + " kamers, elk met een eigen buitenunit";
    return n + " buitenunits voor " + binnen + " binnenunits";
  }

  // =====================================================================
  // ANTWOORDEN VAN DE KLANT
  // =====================================================================
  function leeg() {
    // doorKlant: heeft de klant zelf een voorstel aangetikt? Zolang niet, heet het "Ons voorstel".
    return { step: "aantal", n: null, sizes: [], wens: null, gekozen: null, doorKlant: false, sent: false };
  }
  var state = leeg();
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && saved.sizes) state = saved;
    state.sent = false;
  } catch (e) {}
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {}
  }
  function setRooms(n) {
    while (state.sizes.length < n) state.sizes.push(null);
    state.sizes.length = n;
  }
  function roomList() {
    return state.sizes.map(function (v, i) {
      var sz = find(SIZES, "v", v) || SIZES[1];
      return { naam: state.n === 1 ? "Uw kamer" : "Kamer " + (i + 1), m2: sz.m2, sizeLbl: sz.s };
    });
  }
  function wens() {
    return find(P.wensen, "id", state.wens) || P.wensen[0];
  }

  var STEPS = ["aantal", "grootte", "wens", "voorstel"];
  function canNext(step) {
    if (step === "aantal") return !!state.n;
    if (step === "grootte")
      return (
        state.sizes.length > 0 &&
        state.sizes.every(function (s) {
          return s;
        })
      );
    if (step === "wens") return !!state.wens;
    return true;
  }
  function go(step) {
    state.step = step;
    save();
    render();
    var top = root.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 90, behavior: "smooth" });
  }
  function next() {
    var i = STEPS.indexOf(state.step);
    if (i < STEPS.length - 1 && canNext(state.step)) go(STEPS[i + 1]);
  }
  function prev() {
    var i = STEPS.indexOf(state.step);
    if (i > 0) go(STEPS[i - 1]);
  }

  // =====================================================================
  // SCHERMEN
  // =====================================================================
  function opt(attrs, selected, title, sub) {
    return (
      '<button type="button" class="pc-opt' +
      (selected ? " selected" : "") +
      '" ' +
      attrs +
      ' aria-pressed="' +
      !!selected +
      '"><b>' +
      title +
      "</b>" +
      (sub ? "<small>" + sub + "</small>" : "") +
      "</button>"
    );
  }
  function q(title, hint) {
    return '<h2 class="pc-q">' + title + "</h2>" + (hint ? '<p class="pc-hint">' + hint + "</p>" : "");
  }

  var SCREENS = {
    aantal: function () {
      var h = q("In hoeveel kamers wilt u een airco?", "Tel elke kamer waar een toestel moet komen.");
      h += '<div class="pc-opts pc-opts-n">';
      for (var n = 1; n <= 6; n++) h += opt('data-n="' + n + '"', state.n === n, n === 6 ? "6+" : String(n), n === 1 ? "kamer" : "kamers");
      h += "</div>";
      return h;
    },
    grootte: function () {
      var h = q(state.n === 1 ? "Hoe groot is de kamer?" : "Hoe groot is elke kamer?", "Een schatting is genoeg. Daarmee kiezen we een toestel dat sterk genoeg is.");
      var list = roomList();
      state.sizes.forEach(function (v, i) {
        h += '<div class="pc-room" data-i="' + i + '">';
        if (state.n > 1) h += '<div class="pc-room-lbl"><span>' + (i + 1) + "</span>" + esc(list[i].naam) + "</div>";
        h += '<div class="pc-opts pc-opts-4">';
        SIZES.forEach(function (s) {
          h += opt('data-size="' + s.v + '"', v === s.v, s.t, s.s);
        });
        h += "</div></div>";
      });
      return h;
    },
    wens: function () {
      var h = q("Wat vindt u het belangrijkst?", "Daarna ziet u drie toestellen die bij uw woning passen.");
      h += '<div class="pc-opts pc-opts-2">';
      P.wensen.forEach(function (w) {
        h += opt('data-wens="' + w.id + '"', state.wens === w.id, esc(w.vraag), esc(w.uitleg));
      });
      return h + "</div>";
    },
  };

  function render() {
    if (STEPS.indexOf(state.step) === -1) state.step = "aantal";
    if (state.step === "voorstel") {
      root.innerHTML = renderVoorstellen();
      return;
    }
    var i = STEPS.indexOf(state.step);
    var total = STEPS.length - 1;
    var h =
      '<div class="pc-top"><div class="pc-prog"><span style="width:' +
      Math.round((i / total) * 100) +
      '%"></span></div><span class="pc-prog-lbl">Vraag ' +
      (i + 1) +
      " van " +
      total +
      "</span></div>";
    h += '<div class="pc-screen">' + SCREENS[state.step]() + "</div>";
    h += '<div class="pc-nav">';
    h += i > 0 ? '<button type="button" class="pc-back" data-act="prev">&larr; Vorige</button>' : "<span></span>";
    h +=
      '<button type="button" class="btn btn-gold" data-act="next"' +
      (canNext(state.step) ? "" : " disabled") +
      ">" +
      (i === total - 1 ? "Toon mijn voorstellen" : "Volgende") +
      ' <span class="ar">&rarr;</span></button>';
    h += "</div>";
    root.innerHTML = h;
  }

  // ---------- de drie voorstellen ----------
  var results = {};
  function renderVoorstellen() {
    var w = wens();
    results = {};
    // Rim (14-12-2026): drie toestellen die bij de wens passen, de voordeligste eerst. Welke drie en in welke
    // volgorde hangt af van de kamers: de tabel "volgorde" in js/prijzen.js, met als sleutel de groottes van
    // klein naar groot ("m-m-l"); "" geldt voor alle andere combinaties.
    var sleutel = state.sizes
      .map(function (v) {
        for (var i = 0; i < SIZES.length; i++) if (SIZES[i].v === v) return i;
        return 1;
      })
      .sort(function (a, b) {
        return a - b;
      })
      .map(function (i) {
        return SIZES[i].v;
      })
      .join("-");
    var rij = String(w.volgorde[sleutel] || w.volgorde[""] || "").split(",");
    NIVEAUS.forEach(function (nv, i) {
      var m = rij[i] != null && rij[i] !== "" ? modelByName(w.kandidaten[+rij[i]]) : null;
      if (m) results[nv] = calculate(m);
    });
    var voorkeur = NIVEAUS[w.voorstel || 0];
    if (!results[state.gekozen]) state.gekozen = results[voorkeur] ? voorkeur : NIVEAUS[0];

    var list = roomList();
    var h = '<div class="pc-top pc-top-done"><span class="pc-prog-lbl">Uw drie voorstellen</span>';
    h += '<button type="button" class="pc-back" data-act="edit">Antwoorden aanpassen</button></div>';
    h +=
      '<p class="pc-vs-intro">Voor ' +
      (list.length === 1 ? "1 kamer (" + esc(list[0].sizeLbl) + ")" : list.length + " kamers") +
      // Rim (14-12-2026): niet zeggen dat de voordeligste eerst staat, wel dat dit ons advies is
      ". Op basis van uw antwoorden denken wij dat deze toestellen het best bij u passen. Het toestel dat wij u aanraden, is al aangeduid. Spreekt een ander u meer aan? Kies dan dat toestel.</p>";

    h += '<div class="pc-vs-grid">';
    NIVEAUS.forEach(function (nv) {
      var res = results[nv];
      if (!res) return;
      var m = res.model;
      var on = state.gekozen === nv;
      var niveau = P.niveaus[nv];
      var kws = [];
      res.units.forEach(function (u) {
        kws = kws.concat(u.kw);
      });
      var kMin = Math.min.apply(null, kws),
        kMax = Math.max.apply(null, kws);
      h += '<div class="pc-vs' + (on ? " on" : "") + " pc-vs-" + nv + '">';
      // Rim (14-12-2026, vraag 171): geen naam boven de toestellen. De voordeligste staat wel nog altijd eerst.
      if (m.img) h += '<div class="pc-vs-ph"><img src="' + esc(m.img) + '" alt="' + esc(m.cfg.model) + '" loading="lazy"></div>';
      h += '<div class="pc-vs-merk">' + esc(m.cfg.merk) + "</div>";
      h += '<h3 class="pc-vs-naam">' + esc(m.cfg.naam) + "</h3>";
      h += '<p class="pc-vs-why">' + esc(m.desc || niveau.uitleg) + "</p>";
      // één kamer en het toestel bestaat niet kleiner: dan staat erbij dat het de kleinste maat is
      var kleinste = "";
      if (list.length === 1 && kws.length === 1) {
        var maten = m.sizes.filter(function (s) {
          return price(m, s, 0) != null;
        });
        if (kMin === maten[0] && kMin > list[0].m2 * KW_PER_M2 + 0.3) kleinste = " (kleinste maat van dit model)";
      }
      h += '<ul class="pc-vs-info"><li>' + esc(opstelling(res)) + "</li>";
      h += "<li>" + (kws.length > 1 ? "Per kamer de maat die past: " : "De maat die bij uw kamer past: ") + kwTxt(kMin) + (kMax > kMin ? " tot " + kwTxt(kMax) : "") + kleinste + "</li></ul>";
      h +=
        '<button type="button" class="btn ' +
        (on ? "btn-gold" : "v3-btn-line") +
        ' pc-vs-btn" data-kies="' +
        nv +
        '" aria-pressed="' +
        on +
        '">' +
        (on ? (state.doorKlant ? "&#10003; Gekozen" : "&#10003; Ons voorstel") : "Kies dit voorstel") +
        "</button>";
      // na het versturen blijft enkel het gekozen toestel aangeduid: een knop die niets meer doet, hoort er niet te staan
      if (state.sent && !on) h = h.slice(0, h.lastIndexOf("<button"));
      // de link opent het toestel met de voorgestelde maat al gekozen (bij één maat voor alle kamers)
      if (m.slug) h += '<a class="pc-vs-meer" href="#toestel-' + esc(m.slug) + '"' + (kMin === kMax ? ' data-kw="' + kMin + '"' : "") + ">Meer over dit toestel</a>";
      h += "</div>";
    });
    h += "</div>";

    h += '<p class="pc-fine">De prijs bespreekt Rim met u na het gratis plaatsbezoek. U beslist pas na de offerte.</p>';

    // aanvraag
    var gk = results[state.gekozen];
    h += '<div class="pc-lead pc-vs-lead">';
    if (state.sent) {
      // met het vinkje van de bevestiging op Home (controle 5-11-2026)
      h +=
        '<div class="pc-bevestigd" role="status"><span class="pc-vink v4-check" aria-hidden="true"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="44"/><path d="M30 50l12 12 24-26"/></svg></span>' +
        '<div><b>Bedankt. Rim belt u op werkdagen binnen 24\u00a0uur terug.</b><span class="pc-muted">Dan plannen we samen het gratis plaatsbezoek.</span></div></div>';
    } else {
      h +=
        "<div><b>" +
        (state.doorKlant ? "Uw keuze: " : "Ons voorstel: ") +
        esc(gk.model.cfg.merk + " " + gk.model.cfg.naam) +
        '</b><span class="pc-muted">Rim belt u op werkdagen binnen 24\u00a0uur terug en komt gratis langs. Daarna krijgt u een vaste offerte.</span></div>' +
        '<div class="pc-vs-form">' +
        '<div class="field"><label for="pc-naam">Naam</label><input id="pc-naam" type="text" autocomplete="name"></div>' +
        '<div class="field"><label for="pc-tel">Telefoon</label><input id="pc-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="04xx xx xx xx"></div>' +
        '<div class="field"><label for="pc-gem">Gemeente</label><input id="pc-gem" type="text" autocomplete="address-level2" placeholder="bv. Bree"></div>' +
        '<button type="button" class="btn btn-gold" data-act="send">Offerte aanvragen <span class="ar">&rarr;</span></button>' +
        "</div>" +
        '<div class="calc-status" id="pc-status" role="alert"></div>';
    }
    h += "</div>";
    h += '<div class="pc-restart"><button type="button" class="pc-back" data-act="restart">Opnieuw beginnen</button></div>';
    return h;
  }

  // =====================================================================
  // KLIKKEN
  // =====================================================================
  root.addEventListener("click", function (e) {
    var meer = e.target.closest("a.pc-vs-meer[data-kw]");
    if (meer && window.rtZetKw) window.rtZetKw(meer.getAttribute("href").replace("#toestel-", ""), parseFloat(meer.getAttribute("data-kw")));
    var t = e.target.closest("button");
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute("data-act");
    var auto = false; // na een keuze meteen door naar de volgende vraag

    if (act === "next") return next();
    if (act === "prev") return prev();
    if (act === "edit") return go("aantal");
    if (act === "restart") {
      state = leeg();
      return go("aantal");
    }
    if (act === "send") return send();

    if (t.hasAttribute("data-n")) {
      state.n = +t.getAttribute("data-n");
      setRooms(state.n);
      // andere kamers kunnen andere toestellen geven: een oude keuze vervalt
      state.gekozen = null;
      state.doorKlant = false;
      auto = true;
    } else if (t.hasAttribute("data-size")) {
      state.sizes[+t.closest("[data-i]").getAttribute("data-i")] = t.getAttribute("data-size");
      state.gekozen = null;
      state.doorKlant = false;
      auto = canNext("grootte");
    } else if (t.hasAttribute("data-wens")) {
      state.wens = t.getAttribute("data-wens");
      state.gekozen = null;
      state.doorKlant = false;
      auto = true;
    } else if (t.hasAttribute("data-kies")) {
      if (state.sent) return; // de aanvraag is al verstuurd: de keuze verandert niet meer
      state.gekozen = t.getAttribute("data-kies");
      state.doorKlant = true;
      save();
      // wat de klant al invulde (naam, telefoon, gemeente) blijft staan als hij een ander toestel kiest
      var ingevuld = {};
      ["pc-naam", "pc-tel", "pc-gem"].forEach(function (id) {
        var veld = document.getElementById(id);
        if (veld) ingevuld[id] = veld.value;
      });
      render();
      Object.keys(ingevuld).forEach(function (id) {
        var veld = document.getElementById(id);
        if (veld) veld.value = ingevuld[id];
      });
      var lead = root.querySelector(".pc-vs-lead");
      if (lead && lead.getBoundingClientRect().top > window.innerHeight - 120)
        window.scrollTo({ top: window.scrollY + lead.getBoundingClientRect().top - 160, behavior: "smooth" });
      return;
    } else return;

    save();
    render();
    if (auto) setTimeout(next, 220);
  });

  // Enter springt naar het volgende veld; op het laatste veld wordt verstuurd (zoals op Home)
  // de rode rand van een leeg veld verdwijnt zodra de bezoeker typt
  root.addEventListener("input", function (e) {
    if (e.target.classList) e.target.classList.remove("is-leeg");
  });
  root.addEventListener("keydown", function (e) {
    var velden = ["pc-naam", "pc-tel", "pc-gem"];
    var i = velden.indexOf(e.target.id);
    if (e.key !== "Enter" || i === -1) return;
    e.preventDefault();
    if (i < velden.length - 1) document.getElementById(velden[i + 1]).focus();
    else send();
  });

  function send() {
    var st = document.getElementById("pc-status");
    var naam = document.getElementById("pc-naam").value.trim(),
      tel = document.getElementById("pc-tel").value.trim(),
      gem = document.getElementById("pc-gem").value.trim();
    // zoals in het formulier op Home: ook de gemeente, zodat Rim weet waar het is
    if (!naam || !tel || !gem) {
      // enkel wat ontbreekt (rtOntbreektZin staat in js/main.js)
      var ontbreekt = [!naam && "naam", !tel && "telefoonnummer", !gem && "gemeente"].filter(Boolean);
      st.textContent =
        typeof rtOntbreektZin === "function" ? rtOntbreektZin(ontbreekt) : "Vul uw naam, telefoonnummer en gemeente in.";
      st.className = "calc-status err";
      // zoals in het formulier op Home: rode rand rond de lege velden, focus op het eerste
      var eerste = null;
      ["pc-naam", "pc-tel", "pc-gem"].forEach(function (id) {
        var veld = document.getElementById(id);
        var leeg = !veld.value.trim();
        veld.classList.toggle("is-leeg", leeg);
        if (leeg && !eerste) eerste = veld;
      });
      if (eerste) eerste.focus();
      return;
    }
    // zelfde controle als in het formulier op Home: minstens 8 cijfers
    if (tel.replace(/\D/g, "").length < 8) {
      st.textContent = "Kijk uw telefoonnummer even na, dan kan Rim u terugbellen.";
      st.className = "calc-status err";
      document.getElementById("pc-tel").classList.add("is-leeg");
      document.getElementById("pc-tel").focus();
      return;
    }
    var res = results[state.gekozen];
    if (!res || typeof sendLead !== "function") return;
    var btn = root.querySelector('[data-act="send"]');
    btn.disabled = true;
    st.textContent = "Bezig met versturen...";
    st.className = "calc-status";
    sendLead({
      naam: naam,
      telefoon: tel,
      gemeente: gem,
      dienst: "nieuw",
      wens: wens().vraag,
      voorstel: P.niveaus[state.gekozen].titel,
      toestel: res.model.cfg.model,
      kamers: roomList()
        .map(function (r) {
          return r.naam + ": " + r.sizeLbl;
        })
        .join(" | "),
      // per buitenunit het vermogen per kamer, in de volgorde van de kamers
      // (de berekening zet ze op vermogen), bv. "(Kamer 1: 2,0 kW + Kamer 2: 3,5 kW)"
      opstelling:
        opstelling(res) +
        " (" +
        res.units
          .map(function (u) {
            return u.items
              .map(function (it, j) {
                return { i: it.i, tekst: it.naam + ": " + kwTxt(u.kw[j]) };
              })
              .sort(function (a, b) {
                return a.i - b.i;
              })
              .map(function (x) {
                return x.tekst;
              })
              .join(" + ");
          })
          .join(" | ") +
        ")",
      source: "prijscalculator",
      submittedAt: new Date().toISOString(),
    })
      .then(function () {
        // het prijsadvies toont zijn eigen bedankt-tekst; het contactformulier blijft vrij
        state.sent = true;
        render();
        // de bevestiging volledig in beeld, onder de vaste menubalk (controle 5-11-2026: ze viel er half achter)
        var bev = root.querySelector(".pc-vs-lead");
        if (bev) {
          var kop = document.querySelector("header.site");
          var onder = kop ? Math.max(0, kop.getBoundingClientRect().bottom) : 0;
          var r = bev.getBoundingClientRect();
          if (r.top < onder + 12 || r.bottom > window.innerHeight)
            window.scrollTo({ top: window.scrollY + r.top - onder - 16, behavior: "smooth" });
        }
      })
      .catch(function () {
        btn.disabled = false;
        // zoals in het formulier op Home: de aanvraag kan ook via WhatsApp, met het voorstel erin
        var wa =
          "Hallo Rim, ik vroeg een offerte via de keuzehulp op de website.\nToestel: " +
          res.model.cfg.model +
          "\nNaam: " + naam + "\nTelefoon: " + tel + "\nGemeente: " + gem;
        st.innerHTML =
          'Versturen lukte niet. <a href="https://wa.me/32491113313?text=' +
          encodeURIComponent(wa) +
          '" target="_blank" rel="noopener">Stuur uw aanvraag via WhatsApp</a> of bel <a href="tel:+32491113313">+32 491 11 33 13</a>.';
        st.className = "calc-status err";
      });
  }

  if (state.n) setRooms(state.n);
  render();
})();
