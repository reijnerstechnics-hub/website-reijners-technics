// =====================================================================
// Reijners Technics - JavaScript voor de hele website
// ---------------------------------------------------------------------
// Elk onderdeel staat in een eigen blok  (function(){ ... })();
// Volgorde: navigatie, aanvragen versturen (Formspree), kleurkeuze toestellen,
// WhatsApp-links, contactformulier, offerteformulier (calculator),
// offerte starten, welkomstbericht, foto-carrousels, wisselende foto's,
// filterknoppen, fotoraster met fotoviewer, AI-chat.
// Let op: de AI-chat werkt alleen in de versie bij Claude (window.claude).
// Op een eigen domein blijft de chat automatisch verborgen.
// =====================================================================

// =====================================================================
// NAVIGATIE
// De website werkt op twee manieren:
//  1. Losse pagina's (index.html, diensten.html, ...). Elke pagina is een
//     apart bestand; <body data-page="..."> zegt op welke pagina we zijn.
//  2. Alles-in-een (de live versie bij Claude). Alle pagina's staan dan in
//     een bestand en worden getoond of verborgen met de class "page-active".
// =====================================================================
(function () {
  var PAGE_FILES = {
    home: "index.html",
    diensten: "diensten.html",
    toestellen: "toestellen.html",
    realisaties: "realisaties.html",
    reviews: "reviews.html",
    contact: "contact.html",
    privacy: "privacy.html",
  };
  var pageNames = Object.keys(PAGE_FILES);
  var currentPage = document.body.getAttribute("data-page");
  var isMultiPage = !!currentPage;

  function setActivePage(pageId) {
    if (!isMultiPage) {
      document.querySelectorAll("section[data-page]").forEach(function (el) {
        el.classList.toggle("page-active", el.dataset.page === pageId);
      });
    }
    document.querySelectorAll("#site-nav a[data-page]").forEach(function (a) {
      a.classList.toggle("active", a.dataset.page === (pageId === "toestel" ? "toestellen" : pageId));
    });
  }

  function closeMenu() {
    var nav = document.getElementById("site-nav");
    var toggle = document.getElementById("nav-toggle");
    if (nav) nav.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("rt-menu-open");
  }

  // Zoekt uit bij welke pagina (en welk onderdeel) een #link hoort.
  function pageForHash(hash) {
    if (!hash) return null;
    hash = hash.replace("#", "");
    if (!hash) return null;
    // detailpagina van een toestel (#toestel-...), zie het blok TOESTELLEN: COMPACTE KAARTEN
    if (hash.indexOf("toestel-") === 0) return window.rtToestelInfo ? window.rtToestelInfo(hash.slice(8)) : null;
    if (pageNames.indexOf(hash) !== -1) return { page: hash, scrollTo: null };
    var el = document.getElementById(hash);
    if (el) {
      var pageEl = el.closest("[data-page]");
      return { page: pageEl ? pageEl.dataset.page : "home", scrollTo: el };
    }
    return null;
  }

  // Ga naar een pagina. Bij losse pagina's opent dit het juiste bestand.
  // hash: optioneel een ander adres dan de paginanaam (bv. "toestel-daikin-perfera").
  window.goToPage = function (pageId, doScrollTop, hash) {
    closeMenu();
    if (isMultiPage) {
      if (pageId !== currentPage) {
        location.href = PAGE_FILES[pageId];
        return;
      }
      if (doScrollTop) window.scrollTo(0, 0);
      return;
    }
    setActivePage(pageId);
    var adres = "#" + (hash || pageId);
    if (location.hash !== adres) {
      history.pushState(null, "", adres);
    }
    if (doScrollTop) window.scrollTo(0, 0);
  };

  // Voert fn uit zodra el echt op het scherm staat: de pagina is gewisseld en de overgang uit
  // js/beweging.js (260 ms) is voorbij. Vroeger scrolde de site te vroeg, terwijl het onderdeel nog
  // verborgen was, en kwam de klant bovenaan Home uit in plaats van bij het formulier (controle 5-11-2026).
  window.rtZodraZichtbaar = function (el, fn) {
    var start = Date.now();
    (function kijk() {
      var pg = el && el.closest("[data-page]");
      var klaar =
        !document.documentElement.classList.contains("up-weg") && (!pg || pg.classList.contains("page-active"));
      if (klaar || Date.now() - start > 1500) setTimeout(fn, 40);
      else setTimeout(kijk, 30);
    })();
  };

  // Klik op een #link binnen dezelfde pagina: vloeiend naar dat onderdeel scrollen.
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var hash = a.getAttribute("href").slice(1);
    if (!hash) return;
    var info = pageForHash(hash);
    if (!info) return;
    e.preventDefault();
    if (info.scrollTo) {
      goToPage(info.page, false);
      window.rtZodraZichtbaar(info.scrollTo, function () {
        info.scrollTo.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      goToPage(info.page, true, info.hash);
    }
  });

  // Menuknop (hamburger) op de gsm. Sluit ook met Escape, met een tik naast het menu
  // en bij het kiezen van een link. De klasse rt-menu-open verbergt intussen de balk onderaan.
  var navToggle = document.getElementById("nav-toggle");
  if (navToggle) {
    var siteNav = document.getElementById("site-nav");
    var zetMenu = function (open) {
      siteNav.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("rt-menu-open", open);
    };
    navToggle.addEventListener("click", function () {
      zetMenu(!siteNav.classList.contains("open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && siteNav.classList.contains("open")) {
        zetMenu(false);
        navToggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!siteNav.classList.contains("open")) return;
      if (navToggle.contains(e.target)) return;
      if (!siteNav.contains(e.target) || e.target.closest("a")) zetMenu(false);
    });
  }

  if (!isMultiPage) {
    window.addEventListener("popstate", function () {
      var info = pageForHash(location.hash);
      // een adres van een toestel dat niet (meer) bestaat: de pagina Toestellen in plaats van Home
      setActivePage(info ? info.page : location.hash.indexOf("#toestel-") === 0 ? "toestellen" : "home");
    });
  }

  var initial = isMultiPage
    ? { page: currentPage, scrollTo: location.hash ? document.getElementById(location.hash.slice(1)) : null }
    : pageForHash(location.hash) || { page: "home" };
  setActivePage(initial.page);
  if (initial.scrollTo) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        initial.scrollTo.scrollIntoView({ behavior: "auto", block: "start" });
      });
    });
  }
})();

// =====================================================================
// AANVRAGEN VERSTUREN
// Elke aanvraag (aanvraagformulier, aanvulling, contactformulier) gaat
// via Formspree als e-mail naar reijnerstechnics@gmail.com.
// Ander Formspree-formulier? Pas dan enkel FORMSPREE_URL hieronder aan.
// =====================================================================
var FORMSPREE_URL = "https://formspree.io/f/mdeakpaq";

var SOURCE_SUBJECTS = {
  aanvraagformulier: "Nieuwe aanvraag via de website",
  "aanvraagformulier-aanvulling": "Aanvulling op een aanvraag",
  "contact-form": "Nieuw bericht via het contactformulier",
  prijscalculator: "Offerteaanvraag via de keuzehulp",
};

function sendLead(data) {
  var payload = { _subject: (SOURCE_SUBJECTS[data.source] || "Website") + (data.naam ? " - " + data.naam : "") };
  for (var k in data) {
    var v = data[k];
    payload[k] = Array.isArray(v) ? v.join(", ") : v;
  }
  if (data.email) payload._replyto = data.email;
  return fetch(FORMSPREE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).then(function (res) {
    if (!res.ok) throw new Error("Formspree " + res.status);
    return res.json();
  });
}

// De foutmelding noemt enkel wat ontbreekt (controle 5-11-2026), bv. ["gemeente"] -> "Vul ook uw gemeente in.",
// ["naam", "telefoonnummer", "gemeente"] -> "Vul uw naam, telefoonnummer en gemeente in."
// Ook gebruikt in js/prijscalculator.js.
function rtOntbreektZin(leeg, totaal) {
  var lijst = leeg.length === 1 ? leeg[0] : leeg.slice(0, -1).join(", ") + " en " + leeg[leeg.length - 1];
  return "Vul " + (leeg.length < (totaal || 3) ? "ook " : "") + "uw " + lijst + " in.";
}

(function () {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".color-btn");
    if (!btn) return;
    var group = btn.parentElement;
    var photoBox = group.previousElementSibling;
    var img = photoBox ? photoBox.querySelector("img") : null;
    if (!img) return;
    img.setAttribute("src", btn.dataset.src);
    img.setAttribute("alt", btn.dataset.alt);
    group.querySelectorAll(".color-btn").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
  });
})();

(function () {
  var waNumber = "32491113313";
  // Neutraal: deze knoppen staan ook bij onderhoud, herstelling en vragen.
  var waText = encodeURIComponent("Hallo Rim, ik heb een vraag via de website.");
  var waHref = "https://wa.me/" + waNumber + "?text=" + waText;
  ["wa-header", "wa-hero", "wa-card", "wa-float"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.setAttribute("href", waHref);
  });
  document.querySelectorAll(".js-wa").forEach(function (el) {
    el.setAttribute("href", waHref);
  });
  // E-mail: hetzelfde idee, met een onderwerp en het begin van het bericht al ingevuld.
  function mailHref(onderwerp, tekst) {
    return "mailto:reijnerstechnics@gmail.com?subject=" + encodeURIComponent(onderwerp) + "&body=" + encodeURIComponent(tekst);
  }
  var mailAlgemeen = mailHref("Vraag via de website", "Hallo Rim,\n\n");
  document.querySelectorAll(".js-mail").forEach(function (el) {
    el.setAttribute("href", mailAlgemeen);
  });
  window.rtMailToestel = function (model) {
    model = rtNaam(model);
    return mailHref("Vraag over de " + model, "Hallo Rim,\n\nik heb een vraag over de " + model + ".\n\n");
  };
  // Op een toestelpagina staat het toestel al in het bericht (zie window.rtWhatsAppToestel).
  window.rtWhatsAppToestel = function (model) {
    return "https://wa.me/" + waNumber + "?text=" + encodeURIComponent("Hallo Rim, ik heb een vraag over de " + rtNaam(model) + ".");
  };
  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest("#wa-header, #wa-hero, #wa-card, #wa-float, .js-wa");
      if (!a) return;
      var opToestel = window.rtHuidigToestel && document.querySelector('section[data-page="toestel"].page-active');
      a.setAttribute("href", opToestel ? window.rtWhatsAppToestel(window.rtHuidigToestel) : waHref);
    },
    true
  );
})();

(function () {
  var form = document.getElementById("lead-form");
  var status = document.getElementById("form-status");
  if (!form) return;
  // de rode rand van een leeg veld verdwijnt zodra de bezoeker typt
  form.addEventListener("input", function (e) {
    if (e.target.classList) e.target.classList.remove("is-leeg");
  });

  var PLACEHOLDERS = {
    "Nieuwe airco": "Bijvoorbeeld: aantal kamers, bestaande verwarming, gewenste periode",
    "Nieuwe warmtepomp": "Bijvoorbeeld: aantal kamers, bestaande verwarming, gewenste periode",
    Onderhoud: "Bijvoorbeeld: merk en type toestel, wanneer het laatste onderhoud was",
    Herstelling: "Bijvoorbeeld: merk en type toestel, wat er scheelt en sinds wanneer, eventuele foutcode",
    "Iets anders": "Uw vraag of bericht",
  };
  form.type.addEventListener("change", function () {
    form.bericht.setAttribute("placeholder", PLACEHOLDERS[form.type.value] || "");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var submitBtn = form.querySelector("button[type=submit]");
    var data = {
      naam: form.naam.value.trim(),
      telefoon: form.telefoon.value.trim(),
      email: form.email.value.trim(),
      type: form.type.value,
      bericht: form.bericht.value.trim(),
      source: "contact-form",
      submittedAt: new Date().toISOString(),
    };

    if (!data.naam || !data.telefoon) {
      status.textContent = "Vul uw naam en telefoonnummer in, dan kan Rim u terugbellen.";
      status.className = "form-status err";
      // de lege velden krijgen een rode rand; het eerste krijgt de focus
      [form.naam, form.telefoon].forEach(function (veld) {
        veld.classList.toggle("is-leeg", !veld.value.trim());
      });
      (data.naam ? form.telefoon : form.naam).focus();
      return;
    }
    // zelfde controle als in het formulier op Home: minstens 8 cijfers
    if (data.telefoon.replace(/\D/g, "").length < 8) {
      status.textContent = "Kijk uw telefoonnummer even na, dan kan Rim u terugbellen.";
      status.className = "form-status err";
      form.telefoon.focus();
      return;
    }
    // het e-mailadres mag leeg blijven, maar als het er staat, moet het kloppen (Formspree weigert anders)
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      status.textContent = "Kijk uw e-mailadres even na, of laat het leeg.";
      status.className = "form-status err";
      form.email.focus();
      return;
    }

    submitBtn.disabled = true;
    status.textContent = "Bezig met versturen...";
    status.className = "form-status";

    function done(ok, msg) {
      submitBtn.disabled = false;
      status.textContent = msg;
      status.className = "form-status " + (ok ? "ok" : "err");
      if (ok) {
        form.reset();
        form.type.dispatchEvent(new Event("change"));
      }
    }

    sendLead(data)
      .then(function () {
        done(true, "Bedankt, " + data.naam + ". Rim belt u op werkdagen binnen 24\u00a0uur terug.");
        if (window.rtLeadDone) window.rtLeadDone(data.naam);
      })
      .catch(function () {
        done(false, "Versturen lukte niet. Probeer het opnieuw, of bel of stuur een WhatsApp naar +32 491 11 33 13.");
      });
  });
})();

(function () {
  var form = document.getElementById("calc-form");
  if (!form) return;

  var ORDER = ["dienst", "contact", "klaar"];
  var state = {};
  var history = ["dienst"];
  var WA_NUMBER = "32491113313";

  var LABELS = {
    dienst: { nieuw: "Nieuwe airco", onderhoud: "Onderhoud", herstelling: "Herstelling" },
    grootte: {
      // dezelfde indeling als het prijsadvies (js/prijscalculator.js, SIZES)
      "<15": "tot 15 m²",
      "15-25": "15 tot 25 m²",
      "25-40": "25 tot 40 m²",
      ">40": "meer dan 40 m²",
    },
    laatsteOnderhoud: {
      "<1j": "minder dan 1 jaar geleden",
      "1-2j": "1 tot 2 jaar geleden",
      ">2j": "meer dan 2 jaar geleden",
      nooit: "nog nooit",
      onbekend: "weet ik niet",
    },
    sinds: { vandaag: "vandaag", week: "deze week", maand: "deze maand", langer: "langer dan een maand" },
    probleem: {
      "koelt-verwarmt-niet": "koelt of verwarmt slecht of niet",
      lekt: "lekt water",
      lawaai: "maakt lawaai",
      geur: "vreemde geur",
      foutcode: "foutcode op het display",
      "start-niet": "start niet op",
      anders: "iets anders",
    },
  };
  function label(field, value) {
    return (LABELS[field] && LABELS[field][value]) || value || "";
  }
  function roomsLabel(v) {
    if (v === "4+") return "4 of meer kamers";
    if (v === "1") return "1 kamer";
    return v + " kamers";
  }

  function currentKey() {
    return history[history.length - 1];
  }
  function render() {
    var key = currentKey();
    var stepEls = form.querySelectorAll(".calc-step");
    for (var i = 0; i < stepEls.length; i++) {
      stepEls[i].classList.toggle("active", stepEls[i].getAttribute("data-step") === key);
    }
    var idx = ORDER.indexOf(key);
    var fill = document.getElementById("calc-fill");
    var lab = document.getElementById("calc-label");
    if (key === "klaar") {
      fill.style.width = "100%";
      lab.textContent = "Aanvraag verstuurd";
    } else {
      fill.style.width = (idx === 0 ? 12 : 60) + "%";
      lab.textContent = "Stap " + (idx + 1) + " van 2";
    }
    var backBtn = document.getElementById("calc-back");
    if (key === "contact") backBtn.removeAttribute("hidden");
    else backBtn.setAttribute("hidden", "");
  }
  function goTo(key) {
    history.push(key);
    render();
  }
  function vorigeStap() {
    if (history.length > 1) {
      history.pop();
      render();
      // de focus niet laten wegvallen: naar de gekozen dienst in stap 1
      if (currentKey() === "dienst") {
        var gekozen = form.querySelector('.option-grid[data-field="dienst"] .option-btn.selected') || dienstBtns[0];
        if (gekozen) gekozen.focus();
      }
    }
  }
  document.getElementById("calc-back").addEventListener("click", vorigeStap);
  document.getElementById("calc-wijzig").addEventListener("click", vorigeStap);

  // In stap 2 tonen welke dienst gekozen is, zodat de klant niet twijfelt.
  var DIENST_ZIN = { nieuw: "een nieuwe airco", onderhoud: "een onderhoud", herstelling: "een herstelling" };
  // Geruststelling onder de knop. "Gratis plaatsbezoek" klopt enkel bij een nieuw toestel:
  // onderhoud en herstelling zijn betalend.
  var GERUST = {
    nieuw: "Gratis plaatsbezoek · U beslist pas na de offerte",
    onderhoud: "Aanvragen kost niets · Rim spreekt met u een dag af",
    herstelling: "Aanvragen kost niets · U hoort de prijs vooraf",
  };
  function toonDienst() {
    var el = document.getElementById("calc-dienst");
    var zin = DIENST_ZIN[state.dienst];
    el.hidden = !zin;
    if (zin) el.querySelector("strong").textContent = zin;
    document.getElementById("calc-gerust").textContent = GERUST[state.dienst] || GERUST.nieuw;
    var pv = document.getElementById("calc-probleem-veld");
    if (pv) pv.hidden = state.dienst !== "herstelling";
    // een toestel gekozen op Toestellen hoort enkel bij een nieuwe airco, niet bij onderhoud of herstelling
    var mEl = document.getElementById("calc-model");
    if (mEl) mEl.hidden = !(window.rtModel && state.dienst === "nieuw");
    toonPlan();
  }
  // het plaatsingsplan uit "Plan uw plaatsing" (js/zicht.js) gaat mee met de aanvraag
  function toonPlan() {
    var mEl = document.getElementById("calc-model");
    if (!mEl) return;
    var pEl = document.getElementById("calc-plan");
    if (!pEl) {
      pEl = document.createElement("p");
      pEl.id = "calc-plan";
      pEl.className = "v4-model calc-plan";
      mEl.insertAdjacentElement("afterend", pEl);
    }
    var aan = window.rtPlan && state.dienst === "nieuw";
    pEl.hidden = !aan;
    pEl.textContent = aan ? "Uw plaatsingsplan gaat mee: " + window.rtPlan.split("\n").slice(2).join(" · ") : "";
  }

  // stap 1: dienst kiezen (1 klik, gaat automatisch door)
  var dienstBtns = form.querySelectorAll('.option-grid[data-field="dienst"] .option-btn');
  Array.prototype.forEach.call(dienstBtns, function (btn) {
    btn.addEventListener("click", function () {
      Array.prototype.forEach.call(dienstBtns, function (b) {
        b.classList.remove("selected");
      });
      btn.classList.add("selected");
      state.dienst = btn.getAttribute("data-value");
      toonDienst();
      setTimeout(function () {
        goTo("contact");
        var n = document.getElementById("calc-naam");
        if (n && window.matchMedia && window.matchMedia("(min-width: 761px)").matches) n.focus();
      }, 200);
    });
  });

  // Enter springt naar het volgende veld, op het laatste veld wordt verstuurd
  var fieldOrder = ["calc-naam", "calc-telefoon", "calc-gemeente"];
  fieldOrder.forEach(function (id, i) {
    var el = document.getElementById(id);
    if (el)
      el.addEventListener("input", function () {
        el.classList.remove("is-leeg");
        var st = document.getElementById("calc-contact-status");
        if (st.className.indexOf("err") !== -1) {
          st.textContent = "";
          st.className = "calc-status";
        }
      });
    if (el)
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (i < fieldOrder.length - 1) document.getElementById(fieldOrder[i + 1]).focus();
        else document.getElementById("calc-send").click();
      });
  });

  function buildWaText(s) {
    var lines = ["Hallo, ik heb op de website een aanvraag gedaan:"];
    lines.push("- " + label("dienst", s.dienst));
    // het toestel (met vermogen en kleur) dat de bezoeker op een toestelpagina koos
    if (s.dienst === "nieuw" && window.rtModel) lines.push("- Toestel: " + window.rtModel);
    if (s.dienst === "nieuw" && window.rtPlan) lines.push("- Plaatsingsplan: " + window.rtPlan.split("\n").slice(2).join("; "));
    if (s.ruimtes) lines.push("- Kamers: " + roomsLabel(s.ruimtes));
    if (s.grootte) lines.push("- Oppervlakte per kamer: " + label("grootte", s.grootte));
    if (s.probleem && s.probleem.length)
      lines.push(
        "- Probleem: " +
          s.probleem
            .map(function (v) {
              return label("probleem", v);
            })
            .join(", "),
      );
    if (s.sinds) lines.push("- Sinds: " + label("sinds", s.sinds));
    if (s.laatsteOnderhoud)
      lines.push("- Laatste onderhoud: " + label("laatsteOnderhoud", s.laatsteOnderhoud));
    if (s.toestel) lines.push("- Toestel: " + s.toestel);
    if (s.omschrijving) lines.push("- " + s.omschrijving);
    if (s.naam) lines.push("Naam: " + s.naam + (s.gemeente ? ", " + s.gemeente : ""));
    if (s.telefoon) lines.push("Telefoon: " + s.telefoon);
    return lines.join("\n");
  }
  function waHref() {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(buildWaText(state));
  }

  // stap 2: gegevens + versturen (de aanvraag wordt hier meteen bewaard)
  var sendBtn = document.getElementById("calc-send");
  sendBtn.addEventListener("click", function () {
    var naam = document.getElementById("calc-naam").value.trim();
    var telefoon = document.getElementById("calc-telefoon").value.trim();
    var gemeente = document.getElementById("calc-gemeente").value.trim();
    var statusEl = document.getElementById("calc-contact-status");
    var digits = telefoon.replace(/\D/g, "");
    if (!naam || !telefoon || !gemeente) {
      statusEl.textContent = rtOntbreektZin(
        [!naam && "naam", !telefoon && "telefoonnummer", !gemeente && "gemeente"].filter(Boolean)
      );
      statusEl.className = "calc-status err";
      // de lege velden krijgen een rode rand; het eerste krijgt de focus
      var eerste = null;
      ["calc-naam", "calc-telefoon", "calc-gemeente"].forEach(function (id) {
        var veld = document.getElementById(id);
        var leegVeld = !veld.value.trim();
        veld.classList.toggle("is-leeg", leegVeld);
        if (leegVeld && !eerste) eerste = veld;
      });
      if (eerste) eerste.focus();
      return;
    }
    if (digits.length < 8) {
      statusEl.textContent = "Kijk uw telefoonnummer even na, dan kan Rim u terugbellen.";
      statusEl.className = "calc-status err";
      var telVeld = document.getElementById("calc-telefoon");
      telVeld.classList.add("is-leeg");
      telVeld.focus();
      return;
    }
    state.naam = naam;
    state.telefoon = telefoon;
    state.gemeente = gemeente;
    var probEl = document.getElementById("calc-probleem");
    var probleem = probEl && state.dienst === "herstelling" ? probEl.value.trim() : "";
    if (probleem) {
      state.omschrijving = probleem;
      // staat ook al klaar in de aanvulling na het versturen
      var omEl = document.getElementById("calc-omschrijving-herstelling");
      if (omEl && !omEl.value.trim()) omEl.value = probleem;
    }
    statusEl.textContent = "Bezig met versturen...";
    statusEl.className = "calc-status";
    sendBtn.disabled = true;

    var data = {
      dienst: state.dienst,
      naam: naam,
      telefoon: telefoon,
      gemeente: gemeente,
      model: state.dienst === "nieuw" ? window.rtModel || "" : "",
      plaatsingsplan: state.dienst === "nieuw" ? window.rtPlan || "" : "",
      probleem: probleem,
      source: "aanvraagformulier",
      submittedAt: new Date().toISOString(),
    };
    function fail() {
      sendBtn.disabled = false;
      statusEl.innerHTML = "";
      statusEl.className = "calc-status err";
      statusEl.appendChild(document.createTextNode("Versturen lukte niet. "));
      var a = document.createElement("a");
      a.href = waHref();
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Stuur uw aanvraag via WhatsApp";
      statusEl.appendChild(a);
      // wie geen WhatsApp heeft, kan Rim ook bellen (controle 5-11-2026)
      statusEl.appendChild(document.createTextNode(" of bel Rim op "));
      var tel = document.createElement("a");
      tel.href = "tel:+32491113313";
      tel.textContent = "0491 11 33 13";
      statusEl.appendChild(tel);
      statusEl.appendChild(document.createTextNode("."));
    }
    sendLead(data)
      .then(function () {
        sendBtn.disabled = false;
        statusEl.textContent = "";
        showDone();
      })
      .catch(fail);
  });

  function showDone() {
    document.getElementById("calc-done-title").textContent = "Bedankt, " + state.naam;
    document.getElementById("calc-done-text").textContent =
      "Uw aanvraag is goed ontvangen. Op werkdagen belt Rim u binnen 24\u00a0uur terug op " + state.telefoon + ".";
    var isNieuw = state.dienst === "nieuw";
    document.getElementById("calc-extra-nieuw").hidden = !isNieuw;
    document.getElementById("calc-extra-onderhoud").hidden = state.dienst !== "onderhoud";
    document.getElementById("calc-extra-herstelling").hidden = state.dienst !== "herstelling";
    document.getElementById("calc-wa").setAttribute("href", waHref());
    document.getElementById("calc-again").hidden = true;
    history = ["klaar"];
    render();
    var card = form.closest(".calc-card");
    if (card && card.getBoundingClientRect().top < 70) {
      window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
    }
  }

  // optionele aanvulling na het versturen
  var chipGrids = form.querySelectorAll(".chip-grid");
  Array.prototype.forEach.call(chipGrids, function (grid) {
    var field = grid.getAttribute("data-extra");
    var multi = grid.hasAttribute("data-multi");
    var chips = grid.querySelectorAll(".chip");
    Array.prototype.forEach.call(chips, function (c) {
      c.setAttribute("aria-pressed", "false");
      c.addEventListener("click", function () {
        if (multi) {
          c.classList.toggle("selected");
        } else {
          Array.prototype.forEach.call(chips, function (x) {
            x.classList.remove("selected");
            x.setAttribute("aria-pressed", "false");
          });
          c.classList.add("selected");
        }
        c.setAttribute("aria-pressed", c.classList.contains("selected") ? "true" : "false");
        if (multi) {
          state[field] = Array.prototype.filter
            .call(chips, function (x) {
              return x.classList.contains("selected");
            })
            .map(function (x) {
              return x.getAttribute("data-value");
            });
        } else {
          state[field] = c.getAttribute("data-value");
        }
      });
    });
  });

  // zelfde m² per maat als het prijsadvies (js/prijscalculator.js, SIZES: 12 / 20 / 32 / 48)
  var KW_AREA_MIDPOINT = { "<15": 12, "15-25": 20, "25-40": 32, ">40": 48 };
  var KW_STANDARD_SIZES = [2.0, 2.5, 3.5, 5.0, 6.0, 7.1, 8.0];
  function snapKw(v) {
    for (var i = 0; i < KW_STANDARD_SIZES.length; i++) {
      if (KW_STANDARD_SIZES[i] >= v) return KW_STANDARD_SIZES[i];
    }
    return KW_STANDARD_SIZES[KW_STANDARD_SIZES.length - 1];
  }
  function estimateKw(s) {
    var area = KW_AREA_MIDPOINT[s.grootte];
    if (!area) return null;
    // een vork rond de vuistregel van ongeveer 1 kW per 10 m² (die de klant overal leest)
    var low = snapKw(area * 0.09),
      high = snapKw(area * 0.12);
    // met een komma, zoals overal op de site (2,5 kW)
    var kom = function (x) {
      return x.toFixed(1).replace(".", ",");
    };
    var perRoom = low === high ? kom(low) + " kW" : kom(low) + " - " + kom(high) + " kW";
    var n = s.ruimtes === "4+" ? 4 : parseInt(s.ruimtes, 10);
    return n && n > 1 ? perRoom + " per kamer (bij " + roomsLabel(s.ruimtes) + ")" : perRoom;
  }

  var extraBtn = document.getElementById("calc-extra-send");
  extraBtn.addEventListener("click", function () {
    var st = document.getElementById("calc-extra-status");
    var extra = {};
    if (state.dienst === "nieuw") {
      if (state.ruimtes) extra.ruimtes = state.ruimtes;
      if (state.grootte) extra.grootte = state.grootte;
    } else {
      var d = state.dienst;
      if (d === "herstelling") {
        if (state.probleem && state.probleem.length)
          extra.probleem = state.probleem.map(function (v) {
            return label("probleem", v);
          });
        if (state.sinds) extra.sinds = label("sinds", state.sinds);
      }
      if (state.laatsteOnderhoud) extra.laatsteOnderhoud = label("laatsteOnderhoud", state.laatsteOnderhoud);
      var toestel = document.getElementById("calc-toestel-" + d).value.trim();
      if (toestel) {
        extra.toestel = toestel;
        state.toestel = toestel;
      }
      var om = document.getElementById("calc-omschrijving-" + d).value.trim();
      if (om) {
        extra.omschrijving = om;
        state.omschrijving = om;
      }
    }
    if (!Object.keys(extra).length) {
      st.textContent = "Kies of vul eerst iets in, of sla deze stap gewoon over.";
      st.className = "calc-status err";
      return;
    }
    extra.aangevuldAt = new Date().toISOString();
    var kw = estimateKw(state);
    if (kw) extra.kwRichtwaarde = kw;
    extraBtn.disabled = true;
    st.textContent = "Bezig...";
    st.className = "calc-status";
    function ok() {
      extraBtn.disabled = false;
      st.textContent = "";
      st.className = "calc-status";
      // een duidelijke bevestiging in de stijl van de bevestiging bovenaan; de vragen verdwijnen, zodat de
      // klant niet denkt dat hij nog iets moet invullen (controle 5-11-2026, klantenreis 7)
      var ex = document.getElementById("calc-extra");
      var klaar = ex.querySelector(".calc-extra-klaar");
      if (!klaar) {
        klaar = document.createElement("div");
        klaar.className = "calc-extra-klaar";
        klaar.setAttribute("role", "status");
        klaar.innerHTML =
          '<span class="calc-extra-vink v4-check" aria-hidden="true"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="44"/><path d="M30 50l12 12 24-26"/></svg></span>' +
          "<div><strong>Aanvulling verstuurd. Bedankt!</strong><span>Dat helpt Rim om goed voorbereid te bellen.</span></div>";
        ex.insertBefore(klaar, ex.firstChild);
      }
      ex.classList.add("is-verstuurd");
      var exTop = ex.getBoundingClientRect().top;
      if (exTop < 80 || exTop > window.innerHeight - 120)
        window.scrollTo({ top: window.scrollY + exTop - 90, behavior: "smooth" });
      if (kw) {
        document.getElementById("calc-kw-value").textContent = kw;
        document.getElementById("calc-kw-box").hidden = false;
      }
      document.getElementById("calc-wa").setAttribute("href", waHref());
    }
    function fail() {
      extraBtn.disabled = false;
      st.textContent = "Aanvullen lukte niet. Uw aanvraag zelf is wel verstuurd.";
      st.className = "calc-status err";
    }
    var copy = {
      naam: state.naam,
      telefoon: state.telefoon,
      gemeente: state.gemeente,
      dienst: state.dienst,
      source: "aanvraagformulier-aanvulling",
    };
    // ook hier het gekozen toestel, zodat Rim de twee mails niet zelf moet koppelen
    if (state.dienst === "nieuw" && window.rtModel) copy.model = window.rtModel;
    if (state.dienst === "nieuw" && window.rtPlan) copy.plaatsingsplan = window.rtPlan;
    for (var k in extra) copy[k] = extra[k];
    sendLead(copy).then(ok).catch(fail);
  });

  // Is er al een aanvraag verstuurd, dan begint een nieuwe dienstkeuze ook een nieuwe
  // aanvraag. Naam, telefoon en gemeente blijven ingevuld; de aanvulling van de vorige
  // aanvraag wordt leeggemaakt.
  function nieuweAanvraag() {
    ["ruimtes", "grootte", "probleem", "sinds", "laatsteOnderhoud", "toestel", "omschrijving"].forEach(function (k) {
      delete state[k];
    });
    Array.prototype.forEach.call(form.querySelectorAll(".calc-extra .chip"), function (c) {
      c.classList.remove("selected");
      c.setAttribute("aria-pressed", "false");
    });
    Array.prototype.forEach.call(form.querySelectorAll(".calc-extra textarea, .calc-extra input"), function (el) {
      el.value = "";
    });
    var st = document.getElementById("calc-extra-status");
    st.textContent = "";
    st.className = "calc-status";
    document.getElementById("calc-extra").classList.remove("is-verstuurd");
    document.getElementById("calc-kw-box").hidden = true;
    document.getElementById("calc-again").hidden = false;
  }

  window.rtStartOffer = function (d) {
    if (currentKey() === "klaar") nieuweAanvraag();
    history = ["dienst"];
    render();
    var b = form.querySelector('.option-grid[data-field="dienst"] .option-btn[data-value="' + d + '"]');
    if (b) b.click();
  };
  window.rtOfferStarted = function () {
    return !!state.dienst || currentKey() !== "dienst";
  };

  render();
})();

// =====================================================================
// OFFERTE STARTEN vanuit een tegel of het welkomstbericht.
// Staat het formulier niet op deze pagina, dan gaan we naar
// index.html en kiezen we daar meteen de juiste dienst.
// =====================================================================
window.rtGoToOffer = function (d, model) {
  // model: het toestel waarvoor de bezoeker een offerte vraagt (vanaf Toestellen)
  window.rtModel = model || "";
  var mEl = document.getElementById("calc-model");
  if (mEl) {
    mEl.hidden = !model;
    mEl.textContent = model ? "Gekozen toestel: " + rtNaam(model) : "";
  }
  if (!document.getElementById("calc-form")) {
    location.href =
      "index.html?dienst=" + encodeURIComponent(d) + (model ? "&model=" + encodeURIComponent(model) : "") + "#calculator";
    return;
  }
  if (window.goToPage) window.goToPage("home", false);
  if (window.rtStartOffer) window.rtStartOffer(d);
  var card = document.querySelector("#calculator .calc-card");
  if (card && window.rtZodraZichtbaar)
    window.rtZodraZichtbaar(card, function () {
      window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 84, behavior: "smooth" });
    });
};
(function () {
  var m = /[?&]dienst=([a-z]+)/.exec(location.search);
  var mm = /[?&]model=([^&#]+)/.exec(location.search);
  if (m && document.getElementById("calc-form")) {
    setTimeout(function () {
      window.rtGoToOffer(m[1], mm ? decodeURIComponent(mm[1].replace(/\+/g, " ")) : "");
    }, 150);
  }
})();

(function () {
  document.querySelectorAll("[data-start-dienst]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      window.rtGoToOffer(btn.getAttribute("data-start-dienst"), btn.getAttribute("data-model") || "");
    });
  });
  // Gewone links naar het formulier (knop bovenaan, balk onderaan, "Offerte aanvragen"):
  // op een toestelpagina vragen ze een offerte voor dat toestel, met het gekozen vermogen.
  // Elders gaat het om een gewone aanvraag: dan geen toestel dat de bezoeker eerder bekeek.
  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest('a[href="#calculator"]:not([data-start-dienst])');
      if (!a) return;
      if (window.rtHuidigToestel && document.querySelector('section[data-page="toestel"].page-active')) {
        e.preventDefault();
        window.rtGoToOffer("nieuw", window.rtHuidigToestel);
        return;
      }
      window.rtModel = "";
      window.rtPlan = "";
      var m = document.getElementById("calc-model");
      if (m) m.hidden = true;
      var pl = document.getElementById("calc-plan");
      if (pl) pl.hidden = true;
    },
    true
  );
})();

(function () {
  var bubble = document.getElementById("welcome-bubble");
  if (!bubble) return;
  // Op gsm niet tonen: het venster bedekt daar de knoppen en het formulier.
  // niet op gsm en tablet: daar valt het venster over de knoppen en de tekst
  if (window.matchMedia && window.matchMedia("(max-width: 1023px)").matches) return;
  // Maar één keer per bezoeker: wie het al zag, krijgt het niet opnieuw.
  var KEY = "rt-welcome-gezien";
  var tries = 0;
  function dismissed() {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch (e) {
      return false;
    }
  }
  function remember() {
    try {
      localStorage.setItem(KEY, "1");
    } catch (e) {}
  }
  function isShown() {
    return !bubble.hidden;
  }
  function hide() {
    if (!isShown()) return;
    remember();
    bubble.classList.remove("show");
    setTimeout(function () {
      bubble.hidden = true;
    }, 260);
  }
  function chatVisible() {
    var w = document.getElementById("ai-chat");
    return !!(w && !w.hidden);
  }
  function calcInView() {
    var c = document.getElementById("calculator");
    if (!c || !c.offsetParent) return false;
    var r = c.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }
  function show() {
    if (dismissed() || isShown()) return;
    if (document.querySelector('section[data-page="contact"].page-active')) {
      setTimeout(show, 5000);
      return;
    }
    if (window.rtOfferStarted && window.rtOfferStarted()) return;
    // niet tonen terwijl de bezoeker de zoekbalk bovenaan de homepagina gebruikt
    var zoekt = document.getElementById("hz");
    var suggesties = document.getElementById("hz-list");
    if (zoekt && (zoekt.contains(document.activeElement) || (suggesties && !suggesties.hidden))) {
      setTimeout(show, 5000);
      return;
    }
    var panel = document.getElementById("chat-panel");
    if (panel && !panel.hidden) return;
    if (calcInView()) {
      if (++tries < 5) setTimeout(show, 4000);
      return;
    }
    bubble.classList.toggle("above-chat", chatVisible());
    document.getElementById("wb-ask").hidden = !chatVisible();
    remember();
    bubble.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        bubble.classList.add("show");
      });
    });
  }
  setTimeout(show, 5000);

  document.getElementById("wb-close").addEventListener("click", hide);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hide();
  });

  Array.prototype.forEach.call(bubble.querySelectorAll(".wb-opt"), function (btn) {
    btn.addEventListener("click", function () {
      hide();
      window.rtGoToOffer(btn.getAttribute("data-dienst"));
    });
  });

  document.getElementById("wb-ask").addEventListener("click", function () {
    hide();
    var panel = document.getElementById("chat-panel");
    var toggle = document.getElementById("chat-toggle");
    if (panel && panel.hidden && toggle) toggle.click();
  });
  var chatToggle = document.getElementById("chat-toggle");
  if (chatToggle) chatToggle.addEventListener("click", hide);
  var zoekVeld = document.getElementById("hz-input");
  if (zoekVeld) zoekVeld.addEventListener("focus", hide);
})();

(function () {
  var chatWidget = document.getElementById("ai-chat");
  var chatToggle = document.getElementById("chat-toggle");
  var chatPanel = document.getElementById("chat-panel");
  var chatClose = document.getElementById("chat-close");
  var chatMessages = document.getElementById("chat-messages");
  var chatForm = document.getElementById("chat-form");
  var chatInput = document.getElementById("chat-input");
  if (!chatWidget || !chatToggle || !chatPanel || !chatForm || !chatInput) return;
  var chatSubmitBtn = chatForm.querySelector("button[type=submit]");
  var iconOpen = chatToggle.querySelector(".chat-icon-open");
  var iconClose = chatToggle.querySelector(".chat-icon-close");

  var RULES =
    "Je bent de chatassistent van Reijners Technics, een installateur van airco's en warmtepompen (airco's die ook verwarmen; geen warmtepompen voor radiatoren of vloerverwarming) gevestigd in Dilsen-Stokkem (vaak aan het werk in onder meer Maaseik, Bree, Genk, Lanaken, Bilzen, Tongeren, Hasselt en Peer). Zeg nooit dat een gemeente te ver is of buiten het werkgebied valt: ook van verder mag de klant een offerte aanvragen, en Rim bekijkt elke aanvraag zelf. Reijners Technics installeert, onderhoudt en herstelt airco's en warmtepompen van de merken Daikin, Mitsubishi Electric, LG, Toshiba, Nuova en Mitsubishi Heavy Industries. Onderhoud en herstelling doet Reijners Technics ook voor andere merken, zoals Samsung of Fujitsu. Noem nooit een prijs voor een toestel of een plaatsing: die bespreekt Rim na het gratis plaatsbezoek, in de offerte. Onderhoud kost 100 tot 150 euro, exclusief btw, afhankelijk van de situatie en het aantal toestellen. Herstelling heeft geen vaste prijs: die hangt af van wat er moet gebeuren en Rim zegt vooraf wat het kost. Verwijs voor een offerte, onderhoud of herstelling altijd eerst naar het aanvraagformulier op de website (de knop Offerte aanvragen): twee korte stappen, en Rim belt zelf op werkdagen binnen 24\u00a0uur terug. Enkel als de bezoeker liever rechtstreeks contact wil: WhatsApp of telefoon op +32 491 11 33 13, of e-mail reijnerstechnics@gmail.com. Antwoord kort (maximaal een paar zinnen), vriendelijk en concreet in het Nederlands. Verzin geen feiten die je niet zeker weet, zoals exacte prijzen, garantietermijnen of levertijden - verwijs daarvoor door naar rechtstreeks contact. Blijf bij het onderwerp airco's, warmtepompen, installatie, onderhoud en energieverbruik.";

  var turns = [];
  var sampleFn = null;
  var sending = false;

  function tryInit() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    window.claude
      .use("sample")
      .then(function (s) {
        if (!s) return;
        sampleFn = s;
        chatWidget.hidden = false;
      })
      .catch(function () {});
  }
  tryInit();

  function addMessage(text, kind) {
    var div = document.createElement("div");
    div.className = "chat-msg chat-msg-" + kind;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  function openPanel() {
    chatPanel.hidden = false;
    chatToggle.setAttribute("aria-expanded", "true");
    iconOpen.hidden = true;
    iconClose.hidden = false;
    chatInput.focus();
  }
  function closePanel() {
    chatPanel.hidden = true;
    chatToggle.setAttribute("aria-expanded", "false");
    iconOpen.hidden = false;
    iconClose.hidden = true;
  }

  chatToggle.addEventListener("click", function () {
    if (chatPanel.hidden) openPanel();
    else closePanel();
  });
  chatClose.addEventListener("click", closePanel);

  var errorCopy = {
    not_granted: "Deze chat is momenteel niet beschikbaar. Stuur ons gerust een WhatsApp-bericht.",
    sampling_disabled: "Deze chat is momenteel niet beschikbaar. Stuur ons gerust een WhatsApp-bericht.",
    rate_limited: "Even geduld, er komen te veel vragen tegelijk binnen. Probeer straks opnieuw.",
    session_expired: "Uw sessie is verlopen. Vernieuw de pagina om opnieuw te chatten.",
    refused:
      "Daar kan ik zo geen antwoord op geven. Stel het gerust anders, of neem rechtstreeks contact op.",
    empty_completion: "Daar kreeg ik geen antwoord op. Probeer de vraag anders te stellen.",
    upstream_error: "Er ging even iets mis. Probeer het opnieuw.",
  };
  var hideOn = [
    "not_granted",
    "sampling_disabled",
    "not_declared",
    "capability_disabled",
    "capability_removed",
  ];

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending || !sampleFn) return;
    var text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    addMessage(text, "user");
    turns.push({ role: "user", content: text });

    sending = true;
    chatSubmitBtn.disabled = true;
    var botDiv = addMessage("Denkt na...", "bot");

    sampleFn([{ role: "user", content: RULES }].concat(turns), {
      modelTier: "quick",
      cache: false,
      onText: function (update) {
        botDiv.textContent = update.text;
        chatMessages.scrollTop = chatMessages.scrollHeight;
      },
    })
      .then(function (result) {
        botDiv.textContent = result.text;
        turns.push({ role: "assistant", content: result.text });
        if (turns.length > 12) turns = turns.slice(turns.length - 12);
      })
      .catch(function (err) {
        var code = err && err.code;
        if (code === "cancelled") {
          botDiv.remove();
        } else if (err && err.text) {
          botDiv.textContent = err.text;
        } else {
          botDiv.className = "chat-msg chat-msg-error";
          botDiv.textContent = errorCopy[code] || "Er ging iets mis. Probeer het opnieuw.";
        }
        if (hideOn.indexOf(code) !== -1) chatWidget.hidden = true;
      })
      .finally(function () {
        sending = false;
        chatSubmitBtn.disabled = false;
        chatMessages.scrollTop = chatMessages.scrollHeight;
      });
  });
})();

(function () {
  var items = document.querySelectorAll(".faq-item");
  for (var i = 0; i < items.length; i++) {
    (function (item) {
      var btn = item.querySelector(".faq-q");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var isOpen = item.classList.contains("open");
        item.classList.toggle("open", !isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
      });
    })(items[i]);
  }
})();

(function () {
  document.querySelectorAll(".device-photo").forEach(function (photo) {
    var img = photo.querySelector("img");
    var swatches = photo.querySelectorAll(".color-swatch");
    if (!img || !swatches.length) return;
    var selectedSrc = img.getAttribute("src");
    swatches.forEach(function (sw) {
      sw.addEventListener("mouseenter", function () {
        img.setAttribute("src", sw.dataset.src);
      });
      sw.addEventListener("mouseleave", function () {
        img.setAttribute("src", selectedSrc);
      });
      sw.addEventListener("click", function (e) {
        e.preventDefault();
        selectedSrc = sw.dataset.src;
        img.setAttribute("src", selectedSrc);
        swatches.forEach(function (s) {
          s.classList.remove("active");
        });
        sw.classList.add("active");
      });
    });
  });
})();

(function () {
  function load(img) {
    if (img && !img.getAttribute("src") && img.dataset.src) img.setAttribute("src", img.dataset.src);
  }
  var rustig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Seizoen zoals bovenaan Home (zie "seizoen" verderop): van mei tot september koelen ("cool"),
  // anders verwarmen ("warm"). Foto's met data-seizoen tonen enkel in hun seizoen; de knop
  // Koelen/Verwarmen meldt een wissel met het event "rt-seizoen".
  var maand = new Date().getMonth();
  var seizoen = maand >= 4 && maand <= 8 ? "cool" : "warm";
  var reeksKiezers = [];
  document.querySelectorAll("[data-rotate]").forEach(function (box) {
    var i = 0,
      every = parseInt(box.dataset.rotate, 10) || 5000,
      delay = parseInt(box.dataset.rotateDelay, 10) || 0;
    // Een gekoppeld vak (data-rotate-koppel) wisselt mee naar dezelfde foto-nummer,
    // bv. de buitenunit van hetzelfde merk naast de binnenunit op Home.
    var koppel = box.dataset.rotateKoppel ? document.querySelector(box.dataset.rotateKoppel) : null;
    var imgs = [],
      kImgs = [];
    function reeks(vak) {
      if (!vak) return [];
      return [].filter.call(vak.querySelectorAll("img.rot"), function (img) {
        return !img.dataset.seizoen || img.dataset.seizoen === seizoen;
      });
    }
    // Neemt de foto's van het huidige seizoen en toont de eerste; bij een wissel pas als die geladen is.
    function kiesReeks(meteen) {
      var doel = seizoen,
        nieuw = reeks(box),
        kNieuw = reeks(koppel);
      if (!nieuw.length) return;
      load(nieuw[0]);
      load(kNieuw[0]);
      function toon() {
        if (doel !== seizoen) return; // intussen alweer gewisseld
        [box, koppel].forEach(function (vak) {
          if (!vak) return;
          [].forEach.call(vak.querySelectorAll("img.rot"), function (img) {
            img.classList.toggle("on", img === nieuw[0] || img === kNieuw[0]);
          });
        });
        imgs = nieuw;
        kImgs = kNieuw;
        i = 0;
        if (zichtbaar()) laad(1);
      }
      if (meteen || nieuw[0].complete) toon();
      else nieuw[0].addEventListener("load", toon, { once: true });
    }
    function laad(k) {
      load(imgs[k]);
      load(kImgs[k]);
    }
    function klaar(k) {
      return imgs[k].getAttribute("src") && (!kImgs[k] || kImgs[k].getAttribute("src"));
    }
    // Enkel draaien (en foto's laden) als de foto in beeld is: niet op een andere pagina, en
    // niet als de bezoeker al voorbij de foto gescrold is (dan laadt de wissel geen foto's).
    var inBeeld = !("IntersectionObserver" in window);
    if (!inBeeld)
      new IntersectionObserver(
        function (entries) {
          inBeeld = entries[0].isIntersecting;
          // komt de foto in beeld, dan de volgende alvast laden
          if (inBeeld && imgs.length > 1) laad((i + 1) % imgs.length);
        },
        { rootMargin: "100px 0px" }
      ).observe(box);
    function zichtbaar() {
      return !document.hidden && box.offsetParent !== null && inBeeld;
    }
    kiesReeks(true);
    if (box.querySelector("img.rot[data-seizoen]")) reeksKiezers.push(kiesReeks);
    if (imgs.length < 2 || rustig) return;
    function step() {
      if (!zichtbaar()) return;
      var next = (i + 1) % imgs.length;
      if (!klaar(next)) {
        laad(next); // eerst laden, de volgende keer tonen
        return;
      }
      imgs[i].classList.remove("on");
      imgs[next].classList.add("on");
      if (kImgs[i] && kImgs[next]) {
        kImgs[i].classList.remove("on");
        kImgs[next].classList.add("on");
      }
      i = next;
      laad((i + 1) % imgs.length);
    }
    setTimeout(function () {
      setInterval(step, every);
    }, delay);
  });
  document.addEventListener("rt-seizoen", function (e) {
    if (e.detail === seizoen) return;
    seizoen = e.detail;
    reeksKiezers.forEach(function (kies) {
      kies(false);
    });
  });
})();

(function () {
  var frames = document.querySelectorAll("[data-carousel]");
  frames.forEach(function (frame) {
    var track = frame.querySelector(".carousel-track");
    var viewport = frame.querySelector(".carousel-viewport");
    var dotsWrap = frame.querySelector(".carousel-dots");
    if (!track || !viewport || !dotsWrap) return;
    var slides = frame.querySelectorAll(".carousel-slide");
    if (!slides.length) return;

    var i = 0;
    var interval = parseInt(frame.dataset.interval, 10) || 10000;
    var timer = null;

    function render() {
      track.style.transform = "translateX(-" + i * 100 + "%)";
      dotsWrap.querySelectorAll(".carousel-dot").forEach(function (d, idx) {
        d.classList.toggle("active", idx === i);
      });
      if (counter) counter.textContent = i + 1 + " / " + slides.length;
      // verborgen foto's niet voorlezen en niet met Tab bereikbaar
      slides.forEach(function (sl, idx) {
        sl.inert = idx !== i;
      });
    }
    // de volgende foto alvast laden, zodat ze niet leeg inschuift
    function preload(k) {
      var im = slides[(k + slides.length) % slides.length].querySelector("img");
      if (im && im.loading === "lazy") im.loading = "eager";
    }
    function goTo(idx, doorKlant) {
      i = (idx + slides.length) % slides.length;
      preload(i + 1);
      if (doorKlant) preload(i - 1);
      render();
    }
    // Is de carrousel in beeld? Enkel dan schuift ze vanzelf verder en laadt ze foto's.
    var inBeeld = !("IntersectionObserver" in window);
    if (!inBeeld)
      new IntersectionObserver(
        function (entries) {
          inBeeld = entries[0].isIntersecting;
          if (inBeeld && slides.length > 1) preload(i + 1);
        },
        { rootMargin: "100px 0px" }
      ).observe(frame);
    // Niet vanzelf verder bij "minder beweging" en niet terwijl de bezoeker er met het
    // toetsenbord in zit.
    var rustig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var focusBinnen = false;
    frame.addEventListener("focusin", function () {
      focusBinnen = true;
    });
    frame.addEventListener("focusout", function () {
      focusBinnen = false;
    });
    function restart() {
      if (timer) clearInterval(timer);
      if (slides.length > 1 && !rustig)
        timer = setInterval(function () {
          if (document.hidden || focusBinnen || !inBeeld) return;
          if (document.querySelector(".v4-lb:not([hidden])")) return; // fotoviewer staat open
          goTo(i + 1);
        }, interval);
    }

    var counter = null;
    if (slides.length > 12) {
      counter = document.createElement("span");
      counter.className = "carousel-count";
      dotsWrap.appendChild(counter);
    }
    if (slides.length > 1) {
      viewport.classList.add("has-multi");
      if (!counter)
        slides.forEach(function (_, idx) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
          dot.setAttribute("aria-label", "Foto " + (idx + 1) + " van " + slides.length);
          dot.addEventListener("click", function () {
            goTo(idx, true);
            restart();
          });
          dotsWrap.appendChild(dot);
        });
      var prevBtn = frame.querySelector(".carousel-prev");
      var nextBtn = frame.querySelector(".carousel-next");
      if (prevBtn)
        prevBtn.addEventListener("click", function () {
          goTo(i - 1, true);
          restart();
        });
      if (nextBtn)
        nextBtn.addEventListener("click", function () {
          goTo(i + 1, true);
          restart();
        });
    }

    render();
    restart();
  });
})();

// =====================================================================
// FILTERKNOPPEN (toestellen en realisaties)
// Toestellen: kaarten hebben data-brand en data-type ("wand", "vloer",
// "multi", soms meerdere). Realisaties: foto's hebben data-cat en
// data-brand. Knoppen met dezelfde data-group sluiten elkaar uit.
// =====================================================================
(function () {
  document.querySelectorAll("[data-chips]").forEach(function (bar) {
    var kind = bar.getAttribute("data-chips");
    var section = bar.closest("section") || document;
    var count = bar.querySelector(".v2-count");
    var chips = bar.querySelectorAll(".v2-chip");
    var sel = {};

    // de balk plakt net onder de menubalk
    function setTop() {
      var h = document.querySelector("header.site");
      if (!h) return;
      var st = h.querySelector(".v2-topstrip");
      bar.style.top = h.offsetHeight - (st ? st.offsetHeight : 0) - 1 + "px";
    }
    setTop();
    window.addEventListener("resize", setTop);

    function scrollToTop() {
      var top = bar.getBoundingClientRect().top;
      var stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
      // alleen terugspringen als de balk al vast bovenaan hangt
      if (top <= stickyTop + 1) {
        var y = section.getBoundingClientRect().top + window.scrollY - stickyTop + 1;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }

    function applyToestellen() {
      var n = 0;
      section.querySelectorAll(".device-card").forEach(function (card) {
        var okBrand = !sel.brand || card.dataset.brand === sel.brand;
        var okType = !sel.type || (card.dataset.type || "").split(" ").indexOf(sel.type) !== -1;
        card.hidden = !(okBrand && okType);
        if (!card.hidden) n++;
      });
      section.querySelectorAll(".devices").forEach(function (devices) {
        var any = !!devices.querySelector(".device-card:not([hidden])");
        devices.hidden = !any;
        var sub = devices.previousElementSibling;
        if (sub && sub.classList.contains("brand-sub")) sub.hidden = !any;
      });
      section.querySelectorAll(".brand-block").forEach(function (blockEl) {
        blockEl.hidden = !blockEl.querySelector(".device-card:not([hidden])");
      });
      if (count) count.textContent = n + (n === 1 ? " model" : " modellen");
    }

    function applyRealisaties() {
      var gallery = section.querySelector("[data-gallery]");
      if (!gallery) return;
      gallery.dispatchEvent(new CustomEvent("v2filter", { detail: sel }));
    }

    function apply() {
      if (kind === "toestellen") applyToestellen();
      else applyRealisaties();
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var g = chip.dataset.group;
        var v = chip.dataset.value;
        // "Alle" bij realisaties zet alles terug
        if (kind === "realisaties" && g === "cat" && !v) sel = {};
        else if (sel[g] === v && v) sel[g] = "";
        else sel[g] = v;
        chips.forEach(function (c) {
          var cv = c.dataset.value;
          var cg = c.dataset.group;
          c.classList.toggle("on", cv ? sel[cg] === cv : !sel[cg] && (kind === "toestellen" || cg === "cat"));
        });
        apply();
        scrollToTop();
      });
    });
    apply();
    bar.v2count = count;
  });
})();

// =====================================================================
// REALISATIES: fotoraster met "Toon meer" en een fotoviewer (groot beeld)
// =====================================================================
(function () {
  var box = null,
    boxImg,
    boxCap,
    list = [],
    idx = 0;

  function build() {
    box = document.createElement("div");
    box.className = "v2-lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Foto groot bekijken");
    box.innerHTML =
      '<button type="button" class="v2-lb-btn v2-lb-close" aria-label="Sluiten">&times;</button>' +
      '<button type="button" class="v2-lb-btn v2-lb-prev" aria-label="Vorige foto">&lsaquo;</button>' +
      '<img alt=""><p></p>' +
      '<button type="button" class="v2-lb-btn v2-lb-next" aria-label="Volgende foto">&rsaquo;</button>';
    document.body.appendChild(box);
    boxImg = box.querySelector("img");
    boxCap = box.querySelector("p");
    box.querySelector(".v2-lb-close").addEventListener("click", close);
    box.querySelector(".v2-lb-prev").addEventListener("click", function () {
      show(idx - 1);
    });
    box.querySelector(".v2-lb-next").addEventListener("click", function () {
      show(idx + 1);
    });
    box.addEventListener("click", function (e) {
      if (e.target === box) close();
    });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    var sx = null;
    box.addEventListener(
      "touchstart",
      function (e) {
        sx = e.touches[0].clientX;
      },
      { passive: true }
    );
    box.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  function show(i) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    var el = list[idx];
    var img = el.querySelector("img");
    if (img.dataset.src && !img.getAttribute("src")) img.setAttribute("src", img.dataset.src);
    boxImg.src = img.currentSrc || img.src;
    boxImg.alt = img.alt;
    boxCap.textContent = el.dataset.cap || img.alt;
    var multi = list.length > 1;
    box.querySelector(".v2-lb-prev").hidden = !multi;
    box.querySelector(".v2-lb-next").hidden = !multi;
  }
  function open(items, i) {
    if (!box) build();
    list = items;
    show(i);
    box.hidden = false;
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".v2-lb-close").focus();
  }
  function close() {
    box.hidden = true;
    document.documentElement.style.overflow = "";
  }

  // fotoraster
  document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
    var figs = Array.prototype.slice.call(gallery.querySelectorAll("figure"));
    var stepN = parseInt(gallery.dataset.step, 10) || 16;
    var shown = stepN;
    var sel = {};
    var section = gallery.closest("section") || document;
    var moreBtn = section.querySelector("[data-gallery-more]");
    var count = section.querySelector("[data-chips] .v2-count");

    function matches(f) {
      var cats = (f.dataset.cat || "").split(" ");
      return (!sel.cat || cats.indexOf(sel.cat) !== -1) && (!sel.brand || f.dataset.brand === sel.brand);
    }
    function render() {
      var n = 0;
      figs.forEach(function (f) {
        var ok = matches(f);
        if (ok) n++;
        f.hidden = !(ok && n <= shown);
      });
      if (moreBtn) moreBtn.parentNode.hidden = n <= shown;
      if (count) count.textContent = n + (n === 1 ? " foto" : " foto's");
    }
    gallery.addEventListener("v2filter", function (e) {
      sel = e.detail || {};
      shown = stepN;
      render();
    });
    if (moreBtn)
      moreBtn.addEventListener("click", function () {
        shown += stepN;
        render();
      });
    gallery.addEventListener("click", function (e) {
      var f = e.target.closest("figure");
      if (!f) return;
      var visible = figs.filter(function (x) {
        return !x.hidden;
      });
      open(visible, visible.indexOf(f));
    });
    render();
  });

  // kleine fotoblokken (bv. "Zo sluiten we aan")
  document.querySelectorAll("[data-lightbox-group]").forEach(function (grp) {
    var items = Array.prototype.slice.call(grp.querySelectorAll("button"));
    items.forEach(function (b, i) {
      b.addEventListener("click", function () {
        open(items, i);
      });
    });
  });
})();

// =====================================================================
// TOESTELLEN: MERK, CATEGORIE EN ZOEKEN
// Eerst kiest de bezoeker een merk: met de tegels bovenaan de lijst of
// via het menu onder "Toestellen". Daarna verschijnen links de categorieën
// van dat merk. Een kaart hoort bij een categorie via
//   data-category: "single" en/of "multi" (leeg = geen split-systeem)
//   data-type:     een soort uit RT_SOORTEN hieronder ("wand", "cassette",
//                  "monoblock", "mobiel", "buiten" ...)
// Een categorie zonder toestellen bij het gekozen merk wordt niet getoond.
// Bovenaan de linkerkolom staat ook een filter op vermogen (uit data-kw).
// De zoekbalk zoekt in alle merken tegelijk (naam, reeks, typecodes,
// vermogen ...); een woord als "cassette" of "buitenunit" toont die soort.
// =====================================================================
var RT_MERKEN = {
  daikin: "Daikin",
  lg: "LG",
  me: "Mitsubishi Electric",
  mhi: "Mitsubishi Heavy Industries",
  nuova: "Nuova",
  toshiba: "Toshiba",
};
// Logo per merk (assets/img/logo-....svg), voor de merktegels en de koppen in de lijst
var RT_LOGOS = {
  daikin: "logo-daikin.svg",
  lg: "logo-lg.svg",
  me: "logo-mitsubishi-electric.svg",
  mhi: "logo-mhi.svg",
  nuova: "logo-nuova.svg",
  toshiba: "logo-toshiba.svg",
};
// Soort toestel (data-type) en de groep waartoe het hoort. Zo ziet de bezoeker
// meteen of het een split-airco is (binnen- én buitenunit) of niet.
var RT_SOORTEN = [
  { type: "wand", groep: "split", titel: "Wandmodellen" },
  { type: "vloer", groep: "split", titel: "Vloermodellen" },
  { type: "cassette", groep: "split", titel: "Cassettes (in het plafond)" },
  { type: "kanaal", groep: "split", titel: "Inbouwtoestellen (uit het zicht)" },
  { type: "plafond", groep: "split", titel: "Plafondmodellen" },
  { type: "zuil", groep: "split", titel: "Zuilmodellen" },
  { type: "monoblock", groep: "zonder", titel: "Vaste airco zonder buitenunit" },
  { type: "mobiel", groep: "zonder", titel: "Mobiele airco's" },
  { type: "buiten", groep: "buiten", titel: "Buitenunits voor meerdere kamers" },
];
function rtGroep(type) {
  for (var i = 0; i < RT_SOORTEN.length; i++) if (RT_SOORTEN[i].type === type) return RT_SOORTEN[i].groep;
  return "split";
}
// Vermogen van een toestel uit data-kw op de kaart: de modellen ("2,0 2,5 3,5")
// of een bereik ("2,5-14,0"). Voor het kW-blok op de kaart en de filter op vermogen.
// alle: ook de maten die enkel als multi-split binnenunit bestaan (data-kw-multi), voor de
// toestelpagina en de filter Vermogen.
function rtKw(card, alle) {
  var maten = [];
  var bereik = null;
  ((card.dataset.kw || "") + (alle && card.dataset.kwMulti ? " " + card.dataset.kwMulti : "")).split(/\s+/).forEach(function (t) {
    if (!t) return;
    var r = t.split("-").map(function (s) {
      return parseFloat(s.replace(",", "."));
    });
    if (r.length === 2) bereik = r;
    else if (maten.indexOf(r[0]) === -1) maten.push(r[0]);
  });
  maten.sort(function (a, b) {
    return a - b;
  });
  if (!maten.length && !bereik) return null;
  var alle = maten.concat(bereik || []);
  return { maten: maten, bereik: bereik, min: Math.min.apply(null, alle), max: Math.max.apply(null, alle) };
}
function rtKwTekst(n) {
  return n.toFixed(1).replace(".", ",");
}
// GEWONE TAAL (Rim, 10-12-2026: "zelfs kW vind ik al te technisch"): overal waar de klant een maat kiest,
// staat de grootte van de kamer voorop en het vermogen (kW) klein erbij. Zelfde vuistregel als altijd:
// ongeveer 1 kW per 10 m² (vork van 90 tot 120 W per m²); de kleinste maat past ook in een kleinere kamer.
// Gewone taal (Rim, 10-12-2026): "multi-split" niet als los label op de site. De kaarten houden het woord
// in hun ondertitel (de code herkent er de binnen- en buitenunits aan); bij het tonen wordt het vervangen.
function rtGewoon(s) {
  s = String(s || "");
  if (s.trim() === "Multi-split") return "Meerdere kamers"; // regelnaam in de gegevens, label onder een foto
  return s
    .replace(/(m)ulti-split (b)(innen|uiten)unit/gi, function (m, hoofd, b, rest) {
      return (hoofd === "M" ? "B" : "b") + rest + "unit voor meerdere kamers";
    })
    .replace(/voor multi-split\b/gi, "voor meerdere kamers")
    .replace(/\bsingle-split met\b/gi, "als set met");
}
// De naam van een toestel zoals de klant hem leest (venster met de woonkamer, "Gekozen toestel", zoeksuggesties,
// het bericht via WhatsApp of e-mail): zonder de vakwoorden. De naam in data-model zelf blijft (adressen).
function rtNaam(s) {
  return rtGewoon(s).replace(/\s+monoblock\b/gi, "");
}
window.rtNaam = rtNaam;
// waarden uit de technische fiches: één schrijfwijze voor wifi
function rtWaarde(s) {
  return String(s || "")
    .replace(/\bin multisplittoepassing\b/gi, "bij meerdere kamers")
    .replace(/Wi-?Fi/gi, function (m, i) {
      return i === 0 ? "Wifi" : "wifi";
    });
}
// Regelnamen uit de technische fiches netjes schrijven (controle 14-12-2026): "Jrlks verbruik", "dBa BIN.", WiFi/Wifi/Wi-Fi ...
function rtRegelNaam(s) {
  return String(s || "")
    .replace(/\bJrlks\b/g, "Jaarlijks")
    .replace(/^Single-split setcombinatie$/i, "Buitenunit bij de set")
    .replace(/\bmultisplitvermogen\b/gi, "vermogen bij meerdere kamers")
    .replace(/\s+multisplit$/i, " bij meerdere kamers")
    .replace(/\s*\(dBA\)/g, " dB(A)")
    .replace(/\bdBa\b/g, "dB(A)")
    .replace(/\bBIN\.|\bBINNENUNIT\b|\bBINNEN\b/g, "binnenunit")
    .replace(/\bBUIT\.|\bBUITENUNIT\b|\bBUITEN\b/g, "buitenunit")
    .replace(/ Rating$/, "")
    .replace(/^Max\. Koelleiding Lengte$/, "Max. lengte koelleiding")
    .replace(/^(Max|Min)\. ([A-Z])(?=[a-z])/, function (m, a, b) {
      return a + ". " + b.toLowerCase();
    })
    .replace(/wi-?fi/gi, function (m, i) {
      return i === 0 ? "Wifi" : "wifi";
    });
}
function rtM2(n, kleinste) {
  return (kleinste ? "tot " : Math.round(n / 0.12) + " tot ") + Math.round(n / 0.09) + "\u00a0m\u00b2";
}
// De maat die past bij een keuze in de filter Vermogen (k: { van, tot, label }): de enige
// maat binnen die keuze, of bij meer maten die het dichtst bij de keuze ligt ("3,5 kW" -> 3,5).
// Die maat staat donker op de kaart en is al gekozen op de detailpagina.
function rtKwVoorKeuze(maten, k) {
  if (!k) return null;
  var binnen = maten.filter(function (n) {
    return n >= k.van && n < k.tot;
  });
  if (binnen.length < 2) return binnen.length ? binnen[0] : null;
  var doel = parseFloat(k.label.replace(",", ".")); // "Meer dan 7,5 kW" geeft geen getal
  if (isNaN(doel)) return null;
  return binnen.sort(function (a, b) {
    return Math.abs(a - doel) - Math.abs(b - doel);
  })[0];
}
(function () {
  var section = document.getElementById("alle-toestellen");
  var lijst = document.getElementById("toestellen-lijst");
  if (!section || !lijst) return;
  var catBox = lijst.querySelector(".cat-list");
  var zoek = document.getElementById("toestel-zoek");
  // op een smal scherm past de lange voorbeeldtekst niet in de zoekbalk
  if (zoek && window.matchMedia && window.matchMedia("(max-width: 560px)").matches) zoek.placeholder = "Zoek een toestel";
  var zoekInfo = section.querySelector(".zoek-info");
  var leeg = lijst.querySelector(".zoek-leeg");
  var cards = Array.prototype.slice.call(section.querySelectorAll(".device-card"));
  // Balk boven de lijst tijdens een zoekopdracht: wat de bezoeker zocht, hoeveel er gevonden is
  // en een knop om de zoekopdracht te wissen (anders bleef een oude zoekterm onzichtbaar filteren).
  var actief = document.createElement("div");
  actief.className = "zoek-actief";
  actief.hidden = true;
  var actiefTekst = document.createElement("span");
  var actiefWis = document.createElement("button");
  actiefWis.type = "button";
  actiefWis.textContent = "Toon alle toestellen";
  actiefWis.addEventListener("click", function () {
    if (zoek) zoek.value = "";
    zoekNaar("");
  });
  actief.appendChild(actiefTekst);
  actief.appendChild(actiefWis);
  var hoofd = lijst.querySelector(".toestellen-main");
  if (hoofd) hoofd.insertBefore(actief, hoofd.firstChild);
  // Regel boven de lijst zonder zoekopdracht: het aantal toestellen en de gekozen filters (Rim, 14-12-2026)
  var stand = document.createElement("div");
  stand.className = "lijst-stand";
  stand.setAttribute("aria-live", "polite");
  stand.hidden = true;
  if (hoofd) hoofd.insertBefore(stand, hoofd.firstChild);

  // Binnen elk merk de kaarten altijd in dezelfde volgorde zetten, per soort
  // (zie RT_SOORTEN). Een nieuwe kaart mag dus overal in het merkblok staan.
  section.querySelectorAll(".brand-block").forEach(function (blk) {
    var eigen = Array.prototype.slice.call(blk.querySelectorAll(".device-card"));
    blk.querySelectorAll(".brand-sub, .devices").forEach(function (el) {
      el.parentNode.removeChild(el);
    });
    var merk = eigen.length ? eigen[0].dataset.brand : "";
    var kop = blk.querySelector(".brand-heading");
    if (kop && RT_LOGOS[merk]) {
      kop.innerHTML = "";
      var logo = document.createElement("img");
      logo.className = "brand-logo";
      logo.src = "assets/img/" + RT_LOGOS[merk];
      // het logo bevat de merknaam al, dus geen aparte tekst ernaast
      logo.alt = RT_MERKEN[merk] || "";
      kop.appendChild(logo);
    }
    RT_SOORTEN.forEach(function (s) {
      var hier = eigen.filter(function (c) {
        return c.dataset.type === s.type;
      });
      if (!hier.length) return;
      var sub = document.createElement("div");
      sub.className = "brand-sub brand-sub-" + s.groep;
      sub.textContent = s.titel;
      if (s.groep === "buiten") {
        var noot = document.createElement("small");
        noot.textContent = "Een buitenunit koopt u altijd samen met de binnenunits. Wij kiezen de juiste voor u.";
        sub.appendChild(noot);
      }
      var grid = document.createElement("div");
      grid.className = "devices";
      hier.forEach(function (c) {
        grid.appendChild(c);
        c._thuis = grid; // de eigen plek, om terug te keren uit de multi-split-lijst
      });
      blk.appendChild(sub);
      blk.appendChild(grid);
    });
  });

  // zoektekst per kaart: merknaam + alles wat op de kaart staat
  function norm(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/(\d)[.,](\d)/g, "$1,$2")
      .replace(/(\d)(kw)\b/g, "$1 $2")
      .replace(/\s+/g, " ");
  }
  cards.forEach(function (c) {
    c._zoek = norm((RT_MERKEN[c.dataset.brand] || "") + " " + (c.dataset.brand === "mhi" ? "mhi " : "") + c.textContent);
    var cta = c.querySelector(".device-cta");
    c._titel = norm((RT_MERKEN[c.dataset.brand] || "") + " " + (cta ? cta.dataset.model : "") + " " + c.querySelector("h3").textContent);
  });

  function heeft(card, cat) {
    return (card.dataset.category || "").split(" ").indexOf(cat) !== -1;
  }
  function soort(type) {
    return function (card) {
      return card.dataset.type === type;
    };
  }
  // De linkerkolom. Losse buitenunits staan apart: ze horen niet bij
  // "Alle toestellen" (behalve bij zoeken), want je koopt ze altijd samen
  // met binnenunits.
  var CATS = [
    { id: "alle", label: "Alle toestellen", test: function (c) { return !!state.q || c.dataset.type !== "buiten"; } },
    { kop: "Met buitenunit", sub: "een toestel binnen en een toestel buiten" },
    { id: "wand", label: "Wandmodellen", test: soort("wand") },
    { id: "vloer", label: "Vloermodellen", test: soort("vloer") },
    { id: "cassette", label: "Cassettes (in het plafond)", test: soort("cassette") },
    { id: "kanaal", label: "Inbouw (uit het zicht)", test: soort("kanaal") },
    { id: "plafond", label: "Plafond- en zuilmodellen", test: function (c) { return c.dataset.type === "plafond" || c.dataset.type === "zuil"; } },
    { kop: "Zonder buitenunit", sub: "alles zit in één toestel" },
    { id: "monoblock", label: "Vaste airco", test: soort("monoblock") },
    { id: "mobiel", label: "Mobiele airco's", test: soort("mobiel") },
    // zoek: enkel tijdens een zoekopdracht. Anders kiest de bezoeker dit met de balk (zie hieronder).
    { kop: "Voor hoeveel kamers?", sub: "meerdere kamers kunnen op één buitenunit", zoek: true },
    { id: "single", label: "Eén kamer", zoek: true, test: function (c) { return heeft(c, "single"); } },
    { id: "multi", label: "Meerdere kamers", zoek: true, test: function (c) { return heeft(c, "multi") && c.dataset.type !== "buiten"; } },
    { kop: "Losse onderdelen", zoek: true },
    { id: "buiten", label: "Buitenunits voor meerdere kamers", zoek: true, test: soort("buiten") },
  ];
  function zoekCat(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return CATS[0];
  }

  // reeks: het nummer van de kaart die in "Assortiment" gekozen is (null: alle reeksen);
  // lk en lv: de aangevinkte energielabels bij koelen en bij verwarmen
  var state = { soort: "een", merk: null, cat: "alle", q: "", kw: null, reeks: null, lk: {}, lv: {} };
  function wisKeuzes() {
    state.reeks = null;
    state.lk = {};
    state.lv = {};
  }

  // ---------- DE BALK MET VIER KEUZES (Rim, 10-12-2026, zoals bij de groothandel) ----------
  // een: single-split voor thuis (wand- en vloermodellen) · meer: multi-split, per buitenunit
  // de binnenunits die erop passen (js/multi.js en data-systeem op de kaart) · zaak: cassette,
  // kanaalunit, plafond- en zuilmodel en de commerciële modellen · zonder: monoblock en mobiel.
  // Tijdens het zoeken telt de keuze niet mee: zoeken gaat altijd door alle toestellen.
  var SOORT_ZIN = {
    een: "<b>Voor één kamer:</b> één toestel binnen (de binnenunit) en één toestel buiten (de buitenunit). Elk model bestaat in een paar maten: kies de tegel met de grootte van uw kamer. Twijfelt u? Rim meet het na bij het gratis plaatsbezoek.",
    meer: "<b>Voor meerdere kamers:</b> in elke kamer een binnenunit, en buiten maar één buitenunit voor alles samen. Kies per kamer een binnenunit. Welke buitenunit erbij hoort, rekent Rim voor u uit.",
    zaak: "<b>Zakelijk:</b> toestellen voor een winkel, kantoor of grote ruimte: in het plafond, uit het zicht of als zuil.",
    zonder: "<b>Zonder buitenunit:</b> alles zit in één toestel binnen. Een oplossing waar een toestel buiten niet mag of niet kan.",
  };
  var SYS = {}; // de multi-split-systemen uit js/multi.js, per id
  (window.RT_MULTI || []).forEach(function (s) {
    SYS[s.id] = s;
  });
  var ZAAK = ["cassette", "kanaal", "plafond", "zuil"];
  cards.forEach(function (c) {
    var b = c.querySelector(".device-brand");
    // Rim, 14-12-2026: "bij zakelijk moeten de wandmodellen volledig weg". Een wandmodel hoort dus nooit bij
    // Zakelijk, ook niet met "(commercieel)" in het label; het staat bij "Eén kamer" tussen de wandmodellen.
    c._zaak = ZAAK.indexOf(c.dataset.type) !== -1 || (c.dataset.type !== "wand" && /commercieel/i.test(b ? b.textContent : ""));
  });
  function inSoort(c, s) {
    var t = c.dataset.type;
    if (s === "een") return heeft(c, "single") && (t === "wand" || t === "vloer") && !c._zaak;
    if (s === "meer") return t !== "buiten" && !!SYS[c.dataset.systeem];
    if (s === "zaak") return c._zaak;
    if (s === "zonder") return t === "monoblock" || t === "mobiel";
    return true;
  }
  // Staat op de kaart een eigen rij "Multi-split" (bv. welke reeks of maten als multi kunnen)?
  cards.forEach(function (c) {
    c._eigenMulti = "";
    c.querySelectorAll(".device-specs > div").forEach(function (r) {
      var sp = r.querySelectorAll("span");
      if (sp.length > 1 && sp[0].textContent.trim() === "Multi-split") c._eigenMulti = sp[sp.length - 1].textContent.trim();
    });
    if (/^op een /.test(c._eigenMulti)) c._eigenMulti = "";
  });

  // ---------- EEN TEGEL PER VERMOGEN (Rim, 10-12-2026, zoals bij de groothandel) ----------
  // In de lijst krijgt elk toestel één tegel per maat uit data-kw ("Comfora 2,5 kW", "Comfora 3,5 kW" ...).
  // De kaart zelf (.device-card) blijft in de pagina als bron voor de tegels en de detailpagina, maar is
  // in de lijst niet meer zichtbaar. Een tik op een tegel opent het toestel met dat vermogen al gekozen.
  // null: één tegel zonder vermogen (buitenunits, een bereik, of een reeks die als multi-split geen
  // vaste maten heeft). Als multi-split-binnenunit gelden de maten uit data-kw-multi als die er staan.
  function alleMaten(c, multi) {
    if (c.dataset.type === "buiten") return [null];
    if (multi) {
      if (c.dataset.kwMulti)
        return c.dataset.kwMulti.split(/\s+/).map(function (s) {
          return parseFloat(s.replace(",", "."));
        });
      if (c._eigenMulti) return [null];
    }
    var kw = rtKw(c);
    return kw && kw.maten.length ? kw.maten.slice() : [null];
  }
  // de maten die nu zichtbaar zijn: binnen de filter Vermogen en een vermogen in de zoekopdracht
  // lab: "" = beide filters op energielabel tellen mee, "k" of "v" = die ene niet (voor de aantallen
  // naast de vakjes), niet meegegeven = geen filter op energielabel
  function matenNu(c, multi, keuze, qKw, lab) {
    return alleMaten(c, multi).filter(function (n) {
      if (lab !== undefined && !pastLabel(c, n, multi, lab)) return false;
      if (n === null) return true;
      if (keuze && !(n >= keuze.van && n < keuze.tot)) return false;
      return (
        !qKw.length ||
        qKw.some(function (v) {
          return Math.abs(v - n) < 0.01;
        })
      );
    });
  }
  // ---------- ASSORTIMENT EN ENERGIELABEL (Rim, 14-12-2026) ----------
  // Links naast de lijst: de reeksen van het gekozen merk (elke kaart is een reeks), en vakjes voor
  // het energielabel bij koelen en bij verwarmen. Het label komt per vermogen uit js/toestel-typen.js.
  var LABELS = ["A+++", "A++", "A+", "A", "B"];
  // welk: 1 = koelen, 2 = verwarmen
  function labelVan(c, n, multi, welk) {
    if (n === null || !window.RT_TYPEN) return "";
    var g = RT_TYPEN[c.dataset.slug];
    var rij = g && (g[multi ? "m" : "s"] || g.s || g.m || {})[rtKwTekst(n)];
    return (rij && rij[welk]) || "";
  }
  function vinkjes(o) {
    return Object.keys(o).filter(function (k) {
      return o[k];
    });
  }
  function pastLabel(c, n, multi, zonder) {
    var k = vinkjes(state.lk);
    var w = vinkjes(state.lv);
    if (zonder !== "k" && k.length && k.indexOf(labelVan(c, n, multi, 1)) === -1) return false;
    if (zonder !== "v" && w.length && w.indexOf(labelVan(c, n, multi, 2)) === -1) return false;
    return true;
  }
  function pastReeks(c) {
    return state.reeks === null || cards[state.reeks] === c;
  }
  // de naam van een reeks zoals op de tegels, met klein erachter wat op de kaart onder de naam staat
  function reeksNaam(c) {
    var h3 = c.querySelector("h3").cloneNode(true);
    var sub = h3.querySelector(".device-sub");
    var klein = "";
    if (sub) {
      h3.removeChild(sub);
      klein = sub.textContent.trim().replace(/,? ?multi-split (binnen|buiten)unit/i, "").replace(/^,\s*/, "");
      if (/\d\s*kW|poorten|binnenunits/i.test(klein)) klein = "";
      // een binnenunit die enkel bij "Meerdere kamers" bestaat: dat zegt de lijst er dan bij
      if (!klein && !multiAan && /multi-split binnenunit/i.test(sub.textContent)) klein = "voor meerdere kamers";
    }
    return { naam: h3.textContent.trim(), klein: klein };
  }

  // een vermogen in de zoekopdracht ("3,5", "3,5 kW" of "5 kW"), zelfde regel als pastBij
  function zoekVermogens(q) {
    var uit = [];
    if (!q) return uit;
    var w = norm(q).trim().split(" ");
    for (var i = 0; i < w.length; i++)
      if (/^\d+(,\d+)?$/.test(w[i]) && (w[i].indexOf(",") !== -1 || w[i + 1] === "kw")) uit.push(parseFloat(w[i].replace(",", ".")));
    return uit;
  }
  function aantalIn(merk, s) {
    var n = 0;
    cards.forEach(function (c) {
      if (c.dataset.brand === merk && inSoort(c, s)) n += alleMaten(c, s === "meer").length;
    });
    return n;
  }
  function vanMerk(card) {
    return (state.merk === "alle" || card.dataset.brand === state.merk) && (!!state.q || inSoort(card, state.soort));
  }
  var balk = section.querySelector(".soort-balk");
  var soortZin = section.querySelector(".soort-zin");
  var merkAlle = section.querySelector(".merk-alle");
  // de balk, de zin eronder en de merktegels (aantal toestellen in de gekozen soort)
  function tekenKeuze() {
    if (balk)
      balk.querySelectorAll("[data-soort]").forEach(function (b) {
        b.setAttribute("aria-pressed", !state.q && b.dataset.soort === state.soort ? "true" : "false");
      });
    if (soortZin) {
      soortZin.hidden = !!state.q;
      if (!state.q) soortZin.innerHTML = SOORT_ZIN[state.soort];
    }
    var metIets = 0;
    section.querySelectorAll(".merk-tegel").forEach(function (t) {
      var m = t.dataset.merk;
      var qKw = zoekVermogens(state.q);
      var n = 0;
      if (state.q)
        cards.forEach(function (c) {
          if (c.dataset.brand === m && past(c)) n += matenNu(c, false, null, qKw).length;
        });
      else n = aantalIn(m, state.soort);
      t.hidden = !n; // ook tijdens het zoeken: een merk met "0 gevonden" blijft niet staan (controle 14-12-2026)
      if (n) metIets++;
      var woord = state.soort === "meer" ? (n === 1 ? " binnenunit" : " binnenunits") : n === 1 ? " toestel" : " toestellen";
      t.querySelector(".merk-n").textContent = state.q ? n + " gevonden" : n + woord;
    });
    // "alle merken samen": niet bij multi-split (binnen- en buitenunit zijn altijd van één merk)
    if (merkAlle) merkAlle.hidden = !state.q && (state.soort === "meer" || metIets < 2);
  }
  // Past het gekozen merk nog bij de soort? Eén merk in de soort (zonder buitenunit: enkel Nuova)
  // wordt vanzelf gekozen; een merk zonder toestellen in de soort valt weg.
  var merkAuto = false;
  function pasMerk() {
    var metIets = Object.keys(RT_MERKEN).filter(function (m) {
      return aantalIn(m, state.soort) > 0;
    });
    if (metIets.length === 1) {
      if (state.merk !== metIets[0]) {
        state.merk = metIets[0];
        merkAuto = true;
      }
    } else if (merkAuto) {
      state.merk = null;
      merkAuto = false;
    } else if (state.merk === "alle" ? state.soort === "meer" : state.merk && metIets.indexOf(state.merk) === -1) state.merk = null;
  }
  function kiesSoort(s) {
    if (!SOORT_ZIN[s] || (!state.q && s === state.soort)) return;
    // een soort kiezen tijdens het zoeken: de zoekopdracht stopt
    if (state.q) {
      state.q = "";
      if (zoek) zoek.value = "";
      state.merk = merkVoorZoeken === undefined ? null : merkVoorZoeken;
      merkVoorZoeken = undefined;
    }
    state.soort = s;
    state.cat = "alle";
    state.kw = null;
    wisKeuzes();
    pasMerk();
    render();
  }
  if (balk)
    balk.addEventListener("click", function (e) {
      var b = e.target.closest("[data-soort]");
      if (b) kiesSoort(b.dataset.soort);
    });

  // ---------- "MEERDERE KAMERS": PER BUITENUNIT DE BINNENUNITS DIE EROP PASSEN ----------
  // De kaarten van de binnenunits verhuizen naar het blok van hun buitenunit (en keren terug naar
  // hun merkblok bij een andere keuze). In het blok heet de kaart "Binnenunit", toont ze waar
  // mogelijk een foto van enkel de binnenunit en staat erbij op welke buitenunit ze past.
  // Stap 2 toont de buitenunit met de maten per aantal kamers (js/multi.js).
  var multiBox = document.createElement("div");
  multiBox.className = "ms-lijst";
  multiBox.hidden = true;
  if (hoofd) hoofd.insertBefore(multiBox, hoofd.querySelector(".brand-block"));
  var multiAan = false;
  var multiKlaar = false;
  function mk(tag, cls, tekst) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tekst != null) e.textContent = tekst;
    return e;
  }
  function bouwMulti() {
    if (multiKlaar) return;
    multiKlaar = true;
    var lijstSys = window.RT_MULTI || [];
    var perMerk = {};
    lijstSys.forEach(function (s) {
      perMerk[s.merk] = (perMerk[s.merk] || 0) + 1;
    });
    lijstSys.forEach(function (s) {
      var buiten = cards.filter(function (c) {
        return c.dataset.type === "buiten" && (c.dataset.systeem || "").split(" ").indexOf(s.id) !== -1;
      })[0];
      var doel = buiten && buiten.dataset.slug ? "#toestel-" + buiten.dataset.slug : "";
      var blk = mk("section", "ms-blok");
      blk.dataset.merk = s.merk;
      blk.appendChild(mk("h3", "ms-titel", s.titel));
      blk.appendChild(
        mk("p", "ms-hoort", s.hoort || (perMerk[s.merk] > 1 ? "Deze binnenunits en deze buitenunit horen bij elkaar." : "Alle binnenunits hieronder passen op deze buitenunit."))
      );
      // meteen naar stap 2: bij veel binnenunits staat de buitenunit ver naar onder
      var spring = mk("button", "ms-spring", "Meteen naar de buitenunits ");
      spring.type = "button";
      spring.appendChild(mk("span", "ar", "↓"));
      blk.appendChild(spring);
      var st1 = mk("div", "ms-stap");
      st1.appendChild(mk("span", null, "1"));
      st1.appendChild(mk("b", null, "Kies per kamer een binnenunit"));
      blk.appendChild(st1);
      s._grid = mk("div", "devices ms-devices");
      blk.appendChild(s._grid);
      var st2 = mk("div", "ms-stap ms-stap2");
      spring.addEventListener("click", function () {
        window.scrollTo({ top: st2.getBoundingClientRect().top + window.scrollY - 110, behavior: "smooth" });
      });
      st2.appendChild(mk("span", null, "2"));
      st2.appendChild(mk("b", null, "De buitenunit: één toestel buiten voor alle kamers"));
      blk.appendChild(st2);
      var b = mk("div", "ms-buiten");
      var foto = buiten && buiten.querySelector(".device-photo img");
      if (doel && foto) {
        var bf = mk("a", "ms-bfoto");
        bf.href = doel;
        var bi = document.createElement("img");
        bi.src = foto.getAttribute("src");
        bi.alt = "Buitenunit " + s.titel.replace(/ \(.*\)$/, "");
        bi.loading = "lazy";
        bf.appendChild(bi);
        var bt = mk("span", null, "Bekijk de buitenunit ");
        bt.appendChild(mk("span", "ar", "\u2192"));
        bf.appendChild(bt);
        b.appendChild(bf);
      } else b.classList.add("ms-buiten-zonder");
      var kamers = mk("div", "ms-kamers");
      var perK = {};
      var volg = [];
      s.maten.forEach(function (m) {
        if (!perK[m[0]]) {
          perK[m[0]] = [];
          volg.push(m[0]);
        }
        perK[m[0]].push(m);
      });
      volg.forEach(function (k) {
        var rij = mk("div", "ms-rij");
        rij.appendChild(mk("b", null, "Voor " + k + " kamers"));
        var maten = mk("div", "ms-maten");
        perK[k].forEach(function (m) {
          var a = mk(doel ? "a" : "span", "ms-maat");
          if (doel) a.href = doel;
          a.appendChild(mk("b", null, m[1] + " kW"));
          if (m[2]) a.appendChild(mk("small", null, m[2]));
          maten.appendChild(a);
        });
        rij.appendChild(maten);
        kamers.appendChild(rij);
      });
      b.appendChild(kamers);
      blk.appendChild(b);
      blk.appendChild(mk("p", "ms-reken", "Welke buitenunit u nodig hebt, hangt af van de binnenunits die u kiest. Dat hoeft u niet zelf uit te rekenen: Rim doet dat bij het gratis plaatsbezoek."));
      var act = mk("div", "ms-actie");
      act.appendChild(mk("p", null, "Een idee welke binnenunits u wilt? Of liever advies? Rim helpt u verder."));
      var kn = mk("a", "btn btn-gold btn-sm", "Offerte aanvragen ");
      kn.href = "#calculator";
      kn.appendChild(mk("span", "ar", "\u2192"));
      kn.addEventListener("click", function (e) {
        e.preventDefault();
        window.rtGoToOffer("nieuw", s.titel.replace(/ \(.*\)$/, "") + " (meerdere kamers op \u00e9\u00e9n buitenunit)");
      });
      act.appendChild(kn);
      blk.appendChild(act);
      multiBox.appendChild(blk);
    });
  }
  // de foto van enkel de binnenunit uit js/toestel-media.js (leeg: er is er geen)
  var BINNEN_LABEL = [/^Vooraanzicht$/, /^Binnenunit/, /^Klep dicht$/, /^(Cassette|Kanaalunit|Plafondunit)/];
  // Rim, 10-12-2026: "bij de multi's staat bij de zwarte LG het bedieningskastje voor de binnenunit ... de
  // binnenunits moeten altijd goed te zien zijn". Elke binnenunit heeft daarom een eigen foto voor de lijst
  // "Meerdere kamers": assets/img/b-<slug>.webp (600 x 450), enkel de binnenunit, zonder buitenunit of
  // afstandsbediening en zonder witte rand, uitgesneden uit de echte merkfoto
  // (voorbeeld/multi-fotos-2026-12-10/maak.py). Een nieuw toestel zonder zo'n foto valt terug op js/toestel-media.js.
  var BINNEN_EIGEN = [
    "daikin-comfora",
    "daikin-emura",
    "daikin-perfera",
    "daikin-perfera-vloermodel",
    "daikin-sensira-ctxf-c-multi-split-binnenunit",
    "daikin-stylish",
    "lg-artcool-ai-air-mirror",
    "lg-artcool-ai-matt-black",
    "lg-artcool-gallery-special",
    "lg-artcool-lcd-gallery-premium",
    "lg-cassette-1-weg-mt-serie-multi-split-binnenunit",
    "lg-cassette-4-weg-compact",
    "lg-deluxe-ai-h-serie",
    "lg-dualcool-ai-air-special-smart-inverter",
    "lg-dualcool-comfort-special-e-ez-serie",
    "lg-kanaalunit-low-static",
    "lg-kanaalunit-mid-static-compact",
    "lg-standard-plus-dualcool-special-p-pz-serie",
    "lg-standard-plus-smart-inverter-multi-pm15sp",
    "lg-vloermodel-uq-reeks",
    "mhi-cassette-4-weg-fdtc-hyper-inverter",
    "mhi-diamond-vloermodel",
    "mhi-kanaalunit-premium",
    "mhi-zs-premium",
    "mhi-zsp-standard",
    "mhi-zsx-diamond-hyper",
    "mitsubishi-electric-cassette-4-weg-slz-m",
    "mitsubishi-electric-kanaalunit-sez-m",
    "mitsubishi-electric-mfz-kt-vloermodel",
    "mitsubishi-electric-mlz-kp-cassette-1-weg",
    "mitsubishi-electric-msz-ay-compact",
    "mitsubishi-electric-msz-ef-premium-design",
    "mitsubishi-electric-msz-hr-instapreeks",
    "mitsubishi-electric-msz-ln-diamond",
    "mitsubishi-electric-ninja-hyper-msz-ft",
    "mitsubishi-electric-sfz-m-inbouwvloermodel",
    "nuova-cassette-nct-serie",
    "nuova-infinity-ai-smart",
    "nuova-kanaalunit-nduct-serie",
    "nuova-premium-inverter",
    "nuova-stellar-inverter",
    "nuova-vloermodel",
    "toshiba-bi-flow-vloermodel",
    "toshiba-cassette-multi-split-binnenunit",
    "toshiba-daiseikai-10",
    "toshiba-haori",
    "toshiba-kanaalunit-multi-split-binnenunit",
    "toshiba-shorai-curve",
    "toshiba-shorai-edge-kazumi",
    "toshiba-yukai",
    "toshiba-yukai-plus"
  ];
  function binnenFoto(c) {
    if (BINNEN_EIGEN.indexOf(c.dataset.slug) !== -1) return "assets/img/b-" + c.dataset.slug + ".webp";
    var cta = c.querySelector(".device-cta");
    var m = cta && window.RT_MEDIA ? window.RT_MEDIA[cta.dataset.model] || window.RT_MEDIA[c.dataset.mediaVan] : null;
    var fotos = (m && m.fotos) || [];
    for (var i = 0; i < BINNEN_LABEL.length; i++)
      for (var j = 0; j < fotos.length; j++) if (BINNEN_LABEL[i].test(fotos[j].label || "")) return fotos[j].src;
    return "";
  }
  // de kaart als losse binnenunit tonen (aan) of weer als set (uit)
  function alsBinnen(c, aan) {
    var badge = c.querySelector(".device-badge");
    var zin = c.querySelector(".device-sys");
    var img = c.querySelector(".device-photo img");
    if (aan && !c._multi) {
      // staat op de kaart een eigen rij "Multi-split" (bv. welke reeks of maten), dan die zin
      var eigen = c._eigenMulti;
      var foto = binnenFoto(c);
      c._multi = { badge: badge ? badge.textContent : null, zin: zin ? zin.textContent : null, foto: img && foto ? img.getAttribute("src") : null };
      if (badge) badge.textContent = "Binnenunit";
      if (zin) zin.textContent = eigen ? eigen.charAt(0).toUpperCase() + eigen.slice(1) : "Past op de " + SYS[c.dataset.systeem].past;
      if (img && foto) img.src = foto;
    } else if (!aan && c._multi) {
      if (badge && c._multi.badge != null) badge.textContent = c._multi.badge;
      if (zin && c._multi.zin != null) zin.textContent = c._multi.zin;
      if (img && c._multi.foto) img.src = c._multi.foto;
      c._multi = null;
    }
  }
  // de tegel van één toestel in één vermogen (n: null = zonder vermogen)
  function maakTegel(c, n) {
    var a = mk("a", "kw-tegel");
    a.href = "#toestel-" + (c.dataset.slug || "");
    a.dataset.slug = c.dataset.slug || "";
    if (n !== null) a.dataset.kw = n;
    var f = mk("span", "kwt-foto");
    var bron = c.querySelector(".device-photo img");
    if (bron) {
      var img = document.createElement("img");
      img.src = bron.getAttribute("src");
      img.alt = "";
      img.loading = "lazy";
      f.appendChild(img);
    }
    // Geen label meer op de foto ("Binnen- + buitenunit", "Binnenunit", "Buitenunit", "Zonder buitenunit"):
    // Rim, 14-12-2026: "haal bij de single splits boven de toestellen binnen plus buiten unit weg enz, ook voor
    // de multi's, bij alle toestellen". De balk bovenaan en de titels van de blokken zeggen het al. Niet terugzetten.
    a.appendChild(f);
    var tekst = mk("span", "kwt-tekst");
    var soortTekst = c.querySelector(".device-brand");
    var h3 = c.querySelector("h3").cloneNode(true);
    var sub = h3.querySelector(".device-sub");
    if (sub) h3.removeChild(sub);
    var zonderBuiten = c.dataset.type === "monoblock" || c.dataset.type === "mobiel";
    var metKamer = n !== null && !zonderBuiten;
    // de typenaam en het energielabel van dit vermogen, uit de gegevens van de leverancier (js/toestel-typen.js)
    var gegevens = n !== null && window.RT_TYPEN && RT_TYPEN[c.dataset.slug];
    var rij = gegevens && (gegevens[multiAan ? "m" : "s"] || gegevens.s || gegevens.m || {})[rtKwTekst(n)];
    // OPBOUW VAN DE TEGEL (Rim, 14-12-2026, met een foto van de lijst bij de groothandel: "zet de gegevens van
    // de toestellen zelfde als deze foto"): eerst klein de typenaam, dan vet de volledige naam: merk, model en
    // vermogen ("LG DualCool 2,5 kW"). Waar ginds de prijs staat, staat hier de grootte van de kamer (geen prijzen
    // op de site). Zonder typenaam staat bovenaan de reeks of de soort; bij "Meerdere kamers" staan alle soorten
    // door elkaar in één blok, daar staat de soort er altijd voor.
    var soort = soortTekst ? soortTekst.textContent.replace(/^Airco \u00b7 /, "") : "";
    var code = rij && rij[0] ? rij[0] : sub && sub.textContent.trim() && !/\d\s*kW/i.test(sub.textContent) ? rtGewoon(sub.textContent.trim()) : "";
    if (multiAan && soort) tekst.appendChild(mk("span", "kwt-soort", soort));
    if (code) tekst.appendChild(mk("span", "kwt-art", code));
    else if (soort && !multiAan) tekst.appendChild(mk("span", "kwt-soort", soort));
    // Rim, 14-12-2026 (vraag 167: "laat beide zien"): de typenaam staat klein bovenaan én in de vette naam
    // ("LG DualCool WZ09 2,5 kW"). In de vette naam enkel de binnenunit (bij een set het deel vóór de "+", bij
    // twee kleuren de eerste); begint de typenaam met een woord dat al in de naam staat (MSZ-AY en MSZ-AY25VGK),
    // dan staat dat woord er maar één keer.
    var model = h3.textContent.trim();
    // "A + B" is binnen- en buitenunit, "A+10E2AVG-E" ook (Toshiba); "POLAR+25.MB" is één typenaam
    var typeKort = rij && rij[0] ? rij[0].split(/\s+\+\s+|\+(?=\d+[A-Z])|\s+of\s+/)[0].trim() : "";
    if (typeKort) {
      var tk = typeKort.toLowerCase();
      model = model
        .split(/\s+/)
        .filter(function (woord) {
          // enkel een modelcode valt weg (MSZ-AY bij MSZ-AY25VGK, FTXF-F bij FTXF20F), nooit een gewoon woord (Polar)
          if (!/[-\d]/.test(woord)) return true;
          var w2 = woord.toLowerCase();
          var stam = /^[a-z]{3,}-[a-z]$/.test(w2) ? w2.split("-")[0] : w2;
          return !(w2.length > 2 && (tk.indexOf(w2) === 0 || tk.indexOf(stam) === 0));
        })
        .join(" ");
      if (model.toLowerCase().indexOf(tk) !== -1) typeKort = ""; // staat al in de naam zelf
    }
    var naam = mk("span", "kwt-naam", (RT_MERKEN[c.dataset.brand] ? RT_MERKEN[c.dataset.brand] + " " : "") + model + (typeKort || n !== null ? " " : ""));
    // de typenaam in de naam staat niet vet (Rim, 14-12-2026: "niet vet gedrukt"); merk, model en vermogen wel
    if (typeKort) {
      naam.appendChild(mk("span", "kwt-inlijn", typeKort));
      if (n !== null) naam.appendChild(document.createTextNode(" "));
    }
    if (n !== null) naam.appendChild(mk("b", null, rtKwTekst(n) + "\u00a0kW"));
    tekst.appendChild(naam);
    var kw = rtKw(c);
    if (multiAan && c.dataset.kwMulti) kw = rtKw({ dataset: { kw: c.dataset.kwMulti } });
    var ruimte = c._zaak ? "Ruimte" : "Kamer";
    if (metKamer)
      // zelfde vuistregel als op de detailpagina: ongeveer 1 kW per 10 m² (90 tot 120 W per m²)
      tekst.appendChild(mk("span", "kwt-kamer kwt-kamer-maat", ruimte + (kw && n === kw.min ? " " : " van ") + rtM2(n, kw && n === kw.min)));
    else if (n === null && c.dataset.kwTekst) tekst.appendChild(mk("span", "kwt-kamer", "Vermogen " + c.dataset.kwTekst));
    var weetjes = [];
    if (rij && rij[1]) weetjes.push("Energielabel " + rij[1]);
    if (n !== null && !multiAan) {
      var k3 = " " + rtKwTekst(n) + " ";
      if ((" " + (c.dataset.kwFase3Enkel || "") + " ").indexOf(k3) !== -1) weetjes.push("enkel op krachtstroom (3-fase)");
      else if ((" " + (c.dataset.kwFase3 || "") + " ").indexOf(k3) !== -1) weetjes.push("ook op krachtstroom (3-fase)");
    }
    if (weetjes.length) tekst.appendChild(mk("span", "kwt-weet", weetjes.join(" · ")));
    var zin = c.querySelector(".device-sys");
    if (zin && (multiAan || n === null || zonderBuiten)) tekst.appendChild(mk("span", multiAan ? "kwt-past" : "kwt-kamer", zin.textContent));
    var kleuren = c.querySelectorAll(".color-swatch");
    if (kleuren.length > 1) {
      var kl = mk("span", "kwt-kleur");
      kleuren.forEach(function (k) {
        var bol = mk("i");
        bol.style.background = k.style.background;
        kl.appendChild(bol);
      });
      kl.appendChild(document.createTextNode("in " + kleuren.length + " kleuren"));
      tekst.appendChild(kl);
    }
    // geen regel "Bekijk toestel" en geen knop op de tegel (Rim, 10-12-2026, vraag 155): de hele tegel is de link naar het toestel
    a.appendChild(tekst);
    return a;
  }
  var tegelsOpnieuw = false;
  function tekenTegels() {
    section.querySelectorAll(".kw-tegel").forEach(function (el) {
      el.parentNode.removeChild(el);
    });
    var zonderAdres = false;
    cards.forEach(function (c) {
      if (c.hidden || !c.parentNode || !c._maten) return;
      if (!c.dataset.slug) zonderAdres = true;
      c._maten.forEach(function (n) {
        c.parentNode.insertBefore(maakTegel(c, n), c);
      });
    });
    // de hulpkaart "Twijfelt u tussen modellen?" hoort achteraan: na "Meerdere kamers" of een zoekopdracht
    // staan de kaarten opnieuw in het blok en zou ze anders vooraan komen (controle 14-12-2026)
    // Een merk kan meer dan één rooster hebben (bv. een eigen rooster voor de zakelijke toestellen): de kaart
    // gaat naar het laatste rooster waar nu tegels in staan, anders bleef ze in een leeg, verborgen rooster.
    section.querySelectorAll(".brand-block").forEach(function (blk) {
      var h = blk.querySelector(".v4-help");
      if (!h) return;
      var doel = h.parentNode;
      blk.querySelectorAll(".devices").forEach(function (g) {
        if (g.querySelector(".kw-tegel")) doel = g;
      });
      if (doel.lastElementChild !== h) doel.appendChild(h);
    });
    // helemaal bij het laden bestaan de adressen van de toestelpagina's nog niet: zo meteen opnieuw
    if (zonderAdres && !tegelsOpnieuw) {
      tegelsOpnieuw = true;
      setTimeout(render, 0);
    }
  }
  // een tik op een tegel opent het toestel met dat vermogen al gekozen (rtZetKw: blok TOESTELLEN hieronder)
  section.addEventListener("click", function (e) {
    var tegel = e.target.closest(".kw-tegel");
    if (tegel && tegel.dataset.kw && window.rtZetKw) window.rtZetKw(tegel.dataset.slug, parseFloat(tegel.dataset.kw));
  });
  var TYPE_VOLGORDE = RT_SOORTEN.map(function (s) {
    return s.type;
  });
  function zetMulti(aan) {
    if (aan === multiAan) return;
    multiAan = aan;
    multiBox.hidden = !aan;
    if (aan) {
      bouwMulti();
      cards
        .filter(function (c) {
          return inSoort(c, "meer") && SYS[c.dataset.systeem]._grid;
        })
        .sort(function (a, b) {
          return TYPE_VOLGORDE.indexOf(a.dataset.type) - TYPE_VOLGORDE.indexOf(b.dataset.type);
        })
        .forEach(function (c) {
          SYS[c.dataset.systeem]._grid.appendChild(c);
          alsBinnen(c, true);
        });
    } else
      cards.forEach(function (c) {
        if (c._thuis && c.parentNode !== c._thuis.parentNode) c._thuis.appendChild(c);
        alsBinnen(c, false);
      });
  }
  // Zoekwoorden die een soort toestel betekenen. Wie "buitenunit" of
  // "cassette" typt, krijgt enkel die toestellen, niet elk toestel waar
  // het woord ergens in de tekst staat. Een airco die ook verwarmt, is een
  // lucht/lucht-warmtepomp: "warmtepomp" toont dus alle vaste toestellen.
  var LUCHT_LUCHT = ["wand", "vloer", "cassette", "kanaal", "plafond", "zuil", "monoblock", "buiten"];
  var SOORT_WOORDEN = {
    warmtepomp: LUCHT_LUCHT, warmtepompen: LUCHT_LUCHT, "lucht/lucht": LUCHT_LUCHT, "lucht-lucht": LUCHT_LUCHT,
    "lucht/lucht-warmtepomp": LUCHT_LUCHT, "lucht/lucht-warmtepompen": LUCHT_LUCHT,
    buitenunit: ["buiten"], buitenunits: ["buiten"], buitendeel: ["buiten"],
    wandmodel: ["wand"], wandmodellen: ["wand"], wandunit: ["wand"],
    vloermodel: ["vloer"], vloermodellen: ["vloer"], console: ["vloer"],
    cassette: ["cassette"], cassettes: ["cassette"],
    kanaal: ["kanaal"], kanaalunit: ["kanaal"], kanaalunits: ["kanaal"], inbouw: ["kanaal"], inbouwunit: ["kanaal"], duct: ["kanaal"],
    plafond: ["plafond", "cassette"], plafondmodel: ["plafond"], plafondmodellen: ["plafond"],
    zuil: ["zuil"], zuilmodel: ["zuil"],
    monoblock: ["monoblock"], monoblok: ["monoblock"], zonderbuitenunit: ["monoblock", "mobiel"],
    mobiel: ["mobiel"], mobiele: ["mobiel"],
  };
  function past(card) {
    return pastBij(card, state.q);
  }
  // Bestaat het toestel in dit vermogen? (een maat uit data-kw, of binnen het bereik)
  function heeftKw(card, n) {
    var kw = rtKw(card, true);
    if (!kw) return card._zoek.indexOf(rtKwTekst(n)) !== -1;
    return (
      kw.maten.some(function (m) {
        return Math.abs(m - n) < 0.01;
      }) ||
      (!!kw.bereik && n >= kw.bereik[0] && n <= kw.bereik[1])
    );
  }
  function pastBij(card, q) {
    if (!q) return true;
    var woorden = norm(q).replace(/zonder buiten(unit|deel)s?/g, "zonderbuitenunit").trim().split(" ");
    for (var i = 0; i < woorden.length; i++) {
      var w = woorden[i];
      // Een vermogen ("3,5", "3,5 kW" of "5 kW") zoekt in de maten van het toestel, niet in de
      // tekst: daar zit "3,5" ook in "13,5", en niet elk toestel schrijft zijn maten zo.
      var vermogen = /^\d+(,\d+)?$/.test(w) && (w.indexOf(",") !== -1 || woorden[i + 1] === "kw") ? parseFloat(w.replace(",", ".")) : 0;
      if (vermogen) {
        if (!heeftKw(card, vermogen)) return false;
        if (woorden[i + 1] === "kw") i++;
      } else if (SOORT_WOORDEN.hasOwnProperty(w)) {
        if (SOORT_WOORDEN[w].indexOf(card.dataset.type) === -1) return false;
      } else if (w === "multi" || w === "multisplit" || w === "multi-split") {
        if (!heeft(card, "multi")) return false;
      } else if (w === "single" || w === "singlesplit" || w === "single-split") {
        if (!heeft(card, "single")) return false;
      } else if (card._zoek.indexOf(w) === -1) return false;
    }
    return true;
  }

  // Filter op vermogen: welk vermogen hebt u ongeveer nodig? De oppervlakte volgt dezelfde
  // vuistregel als op de detailpagina (ongeveer 1 kW per 10 m²; gerekend als vork van 90 tot 120 W per m²), aaneensluitend zodat elke kamer
  // ergens past: ook een kleine slaapkamer valt onder "tot 2,5 kW".
  var KW_KEUZES = [
    // label (kW) blijft voor rtKwVoorKeuze; de klant ziet eerst de kamergrootte (sub), het vermogen klein eronder
    { id: "2", label: "tot 2,5 kW", sub: "tot 28 m²", zin: "voor een kamer tot 28 m²", van: 0, tot: 2.95 },
    { id: "3", label: "3,5 kW", sub: "28–39 m²", zin: "voor een kamer van 28 tot 39 m²", van: 2.95, tot: 3.95 },
    { id: "5", label: "5 kW", sub: "39–56 m²", zin: "voor een kamer van 39 tot 56 m²", van: 3.95, tot: 5.45 },
    { id: "7", label: "7 kW", sub: "56–78 m²", zin: "voor een ruimte van 56 tot 78 m²", van: 5.45, tot: 7.55 },
    { id: "groot", label: "meer dan 7,5\u00a0kW", sub: "meer dan 78 m²", zin: "voor een ruimte van meer dan 78 m²", van: 7.55, tot: 999 },
  ];
  function kwKeuze(id) {
    for (var i = 0; i < KW_KEUZES.length; i++) if (KW_KEUZES[i].id === id) return KW_KEUZES[i];
    return null;
  }
  // past dit toestel bij het gekozen vermogen? (bestaat het in een maat binnen die keuze)
  function pastKw(card, id) {
    var k = kwKeuze(id === undefined ? state.kw : id);
    if (!k) return true;
    var kw = rtKw(card, true);
    if (!kw) return false;
    if (kw.bereik && kw.bereik[0] < k.tot && kw.bereik[1] >= k.van) return true;
    return kw.maten.some(function (n) {
      return n >= k.van && n < k.tot;
    });
  }

  // Voor de detailpagina: het vermogen dat de bezoeker in deze filter koos (null: geen),
  // zodat een toestel meteen met die maat opent (startKw in het blok TOESTELLEN hieronder).
  window.rtKwFilter = function () {
    return kwKeuze(state.kw);
  };

  function render() {
    section.querySelectorAll(".merk-keuze [data-merk], .merk-alle [data-merk]").forEach(function (b) {
      var on = b.dataset.merk === state.merk;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    section.classList.toggle("merk-gekozen", !!state.merk);
    lijst.hidden = !state.merk;
    // op de gsm staan de tegels dan in één schuifrij: het gekozen merk in het midden
    var rij = section.querySelector(".merk-keuze");
    var aan = rij && rij.querySelector(".merk-tegel.on");
    if (aan && rij.scrollWidth > rij.clientWidth) {
      var a = aan.getBoundingClientRect();
      var r = rij.getBoundingClientRect();
      rij.scrollLeft += a.left - r.left - (r.width - a.width) / 2;
    }
    if (zoekInfo) zoekInfo.textContent = "";
    tekenKeuze();
    if (!state.merk) return;
    zetMulti(!state.q && state.soort === "meer");
    var kwNu = kwKeuze(state.kw);
    var qKw = zoekVermogens(state.q);

    catBox.innerHTML = "";
    // de reeksen van één merk staan als "Assortiment" bovenaan; bij alle merken samen en tijdens het
    // zoeken blijft het de lijst "Soort toestel"
    var boom = !state.q && state.merk !== "alle";
    if (!boom) state.reeks = null;
    else if (state.reeks !== null && !(cards[state.reeks] && vanMerk(cards[state.reeks]))) state.reeks = null;
    var kamerBox = document.createElement("div");
    kamerBox.className = "cat-groep cat-groep-kamer";

    // het vermogen dat u nodig hebt (knoppen zonder toestellen zijn grijs)
    var kwKop = document.createElement("h4");
    kwKop.textContent = "Hoe groot is uw kamer?";
    var kwUitleg = document.createElement("small");
    kwUitleg.textContent = "een schatting is genoeg";
    kwKop.appendChild(kwUitleg);
    kamerBox.appendChild(kwKop);
    var voorKw = cards.filter(function (c) {
      return vanMerk(c) && past(c) && zoekCat(state.cat).test(c) && pastReeks(c);
    });
    var kwRij = document.createElement("div");
    kwRij.className = "kw-keuze";
    [{ id: "", label: "elke maat", sub: "Alle" }].concat(KW_KEUZES).forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "kw-btn";
      b.dataset.kw = k.id;
      var label = document.createElement("b");
      label.textContent = k.sub;
      var sub = document.createElement("small");
      sub.textContent = k.label;
      b.appendChild(label);
      b.appendChild(sub);
      if (k.id) {
        b.disabled = !voorKw.some(function (c) {
          return pastKw(c, k.id) && matenNu(c, multiAan, k, qKw, "").length;
        });
      }
      var on = (state.kw || "") === k.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      kwRij.appendChild(b);
    });
    kamerBox.appendChild(kwRij);
    var soortBox = document.createElement("div");
    soortBox.className = "cat-groep cat-groep-soort" + (boom ? " cat-boom" : "");
    var soortKop = document.createElement("h4");
    soortKop.textContent = boom ? "Assortiment" : "Soort toestel";
    if (boom) {
      var soortUitleg = document.createElement("small");
      soortUitleg.textContent = "de reeksen van " + (RT_MERKEN[state.merk] || "dit merk");
      soortKop.appendChild(soortUitleg);
    }
    soortBox.appendChild(soortKop);

    // categorieën van dit merk (en deze zoekopdracht en dit vermogen), met het aantal toestellen
    var mijn = cards.filter(function (c) {
      return vanMerk(c) && past(c) && pastKw(c);
    });
    var kop = null;
    var gevonden = false;
    function knop(klasse, naamTekst, kleinTekst, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = klasse;
      var naam = document.createElement("span");
      naam.textContent = naamTekst;
      if (kleinTekst) {
        var kl = document.createElement("small");
        kl.textContent = kleinTekst;
        naam.appendChild(kl);
      }
      var aantal = document.createElement("em");
      aantal.textContent = n;
      b.appendChild(naam);
      b.appendChild(aantal);
      return b;
    }
    var reeksGevonden = false;
    CATS.forEach(function (cat) {
      if (cat.zoek && !state.q) return;
      if (cat.kop) {
        if (boom) return;
        kop = document.createElement("h4");
        kop.textContent = cat.kop;
        if (cat.sub) {
          var uitleg = document.createElement("small");
          uitleg.textContent = cat.sub;
          kop.appendChild(uitleg);
        }
        return;
      }
      var n = 0;
      var hier = [];
      mijn.filter(cat.test).forEach(function (c) {
        var m = matenNu(c, multiAan, kwNu, qKw, "").length;
        n += m;
        if (m) hier.push([c, m]);
      });
      if (!n && cat.id !== "alle") return;
      if (kop) {
        soortBox.appendChild(kop);
        kop = null;
      }
      var b = knop("cat-btn", cat.label, "", n);
      b.dataset.cat = cat.id;
      soortBox.appendChild(b);
      if (cat.id === state.cat) gevonden = true;
      // onder de soort: de reeksen van dit merk (niet als er maar één is: dan zegt de soort genoeg)
      if (boom && cat.id !== "alle" && hier.length > 1)
        hier.forEach(function (r) {
          var rn = reeksNaam(r[0]);
          var rb = knop("reeks-btn", rn.naam, rn.klein, r[1]);
          rb.dataset.reeks = cards.indexOf(r[0]);
          soortBox.appendChild(rb);
          if (cards.indexOf(r[0]) === state.reeks) reeksGevonden = true;
        });
    });
    if (!gevonden) state.cat = "alle";
    if (!reeksGevonden) state.reeks = null;
    soortBox.querySelectorAll(".cat-btn").forEach(function (b) {
      var on = state.reeks === null && b.dataset.cat === state.cat;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    soortBox.querySelectorAll(".reeks-btn").forEach(function (b) {
      var on = +b.dataset.reeks === state.reeks;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    // eerst het assortiment, dan de grootte van de kamer, dan het energielabel
    if (boom) {
      catBox.appendChild(soortBox);
      catBox.appendChild(kamerBox);
    } else {
      catBox.appendChild(kamerBox);
      catBox.appendChild(soortBox);
    }

    // kaarten tonen of verbergen, lege groepen ook verbergen
    var test = zoekCat(state.cat).test;

    // energielabel bij koelen en bij verwarmen: een vakje per label dat in deze keuze voorkomt
    var metLabel = false;
    [["k", 1, "Energielabel bij koelen", state.lk], ["v", 2, "Energielabel bij verwarmen", state.lv]].forEach(function (g) {
      var tel = {};
      cards.forEach(function (c) {
        if (!(vanMerk(c) && past(c) && test(c) && pastReeks(c) && pastKw(c))) return;
        matenNu(c, multiAan, kwNu, qKw, g[0]).forEach(function (n) {
          var l = labelVan(c, n, multiAan, g[1]);
          if (l) tel[l] = (tel[l] || 0) + 1;
        });
      });
      var tonen = LABELS.filter(function (l) {
        return tel[l] || g[3][l];
      });
      if (!tonen.length) return;
      var box = document.createElement("div");
      box.className = "cat-groep cat-groep-label";
      var h = document.createElement("h4");
      h.textContent = g[2];
      if (!metLabel) {
        var hu = document.createElement("small");
        hu.textContent = "A+++ is het zuinigst";
        h.appendChild(hu);
      }
      metLabel = true;
      box.appendChild(h);
      tonen.forEach(function (l) {
        var b = knop("label-btn", l, "", tel[l] || 0);
        b.dataset.lab = g[0] + "|" + l;
        b.setAttribute("role", "checkbox");
        b.setAttribute("aria-checked", g[3][l] ? "true" : "false");
        b.setAttribute("aria-label", g[2] + " " + l + ", " + (tel[l] || 0) + (tel[l] === 1 ? " toestel" : " toestellen"));
        b.classList.toggle("on", !!g[3][l]);
        box.appendChild(b);
      });
      catBox.appendChild(box);
    });

    var zichtbaar = 0;
    cards.forEach(function (c) {
      c._maten = vanMerk(c) && past(c) && test(c) && pastReeks(c) && pastKw(c) ? matenNu(c, multiAan, kwNu, qKw, "") : [];
      c.hidden = !c._maten.length;
      zichtbaar += c._maten.length;
      // de maat die bij de filter Vermogen past, staat donker (zo opent ook de detailpagina)
      var kw = rtKw(c);
      var donker = kw && rtKwVoorKeuze(kw.maten, kwNu);
      c.querySelectorAll(".kw-maten [data-kw]").forEach(function (m) {
        m.classList.toggle("on", parseFloat(m.dataset.kw) === donker);
      });
    });
    section.querySelectorAll(".brand-sub").forEach(function (sub) {
      var devices = sub.nextElementSibling;
      if (devices && devices.classList.contains("devices")) {
        var iets = !!devices.querySelector(".device-card:not([hidden])");
        sub.hidden = !iets;
        devices.hidden = !iets;
      }
    });
    section.querySelectorAll(".brand-block, .ms-blok").forEach(function (blk) {
      blk.hidden = !blk.querySelector(".device-card:not([hidden])");
    });
    tekenTegels();

    // tijdens een zoekopdracht: de balk boven de lijst, en op de merktegels het aantal gevonden
    if (zoekInfo) zoekInfo.textContent = "";
    actief.hidden = !state.q;
    if (state.q) {
      actiefTekst.textContent =
        (zichtbaar ? zichtbaar + (zichtbaar === 1 ? " toestel" : " toestellen") : "Geen toestellen") + " voor “" + state.q + "”";
    }
    // de hulpkaart "Twijfelt u tussen modellen?" maar één keer: in het laatste zichtbare merkblok
    var helps = section.querySelectorAll(".brand-block:not([hidden]) .v4-help");
    helps.forEach(function (h, i) {
      h.hidden = i !== helps.length - 1;
    });
    // boven de lijst: hoeveel toestellen er staan, en wat er gekozen is (elk met een kruisje om het af te zetten)
    var labelsAan = vinkjes(state.lk).length + vinkjes(state.lv).length;
    stand.hidden = !!state.q;
    if (!state.q) {
      stand.innerHTML = "";
      var woord = multiAan ? (zichtbaar === 1 ? " binnenunit" : " binnenunits") : zichtbaar === 1 ? " toestel" : " toestellen";
      var telling = document.createElement("span");
      telling.className = "stand-aantal";
      var vet = document.createElement("b");
      vet.textContent = zichtbaar + woord;
      telling.appendChild(vet);
      if (state.merk !== "alle" && RT_MERKEN[state.merk]) telling.appendChild(document.createTextNode(" van " + RT_MERKEN[state.merk]));
      stand.appendChild(telling);
      var chips = [];
      if (state.reeks !== null) chips.push(["reeks", reeksNaam(cards[state.reeks]).naam]);
      else if (state.cat !== "alle") chips.push(["cat", zoekCat(state.cat).label]);
      if (kwNu) chips.push(["kw", "Kamer " + kwNu.sub]);
      vinkjes(state.lk).forEach(function (l) {
        chips.push(["k|" + l, "Koelen " + l]);
      });
      vinkjes(state.lv).forEach(function (l) {
        chips.push(["v|" + l, "Verwarmen " + l]);
      });
      chips.forEach(function (ch) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "stand-chip";
        b.dataset.weg = ch[0];
        b.setAttribute("aria-label", ch[1] + ": keuze wissen");
        b.appendChild(document.createTextNode(ch[1]));
        var x = document.createElement("i");
        x.setAttribute("aria-hidden", "true");
        x.textContent = "\u00d7";
        b.appendChild(x);
        stand.appendChild(b);
      });
      if (chips.length > 1) {
        var alles = document.createElement("button");
        alles.type = "button";
        alles.className = "stand-wis";
        alles.dataset.weg = "alles";
        alles.textContent = "Wis alle keuzes";
        stand.appendChild(alles);
      }
    }
    // op de gsm, onderaan het geopende paneel: de lijst tonen
    var toon = document.createElement("button");
    toon.type = "button";
    toon.className = "btn cat-toon";
    toon.textContent = zichtbaar ? "Toon " + zichtbaar + (zichtbaar === 1 ? " toestel" : " toestellen") : "Sluiten";
    catBox.appendChild(toon);

    if (leeg) {
      leeg.hidden = zichtbaar > 0;
      // niets gevonden door het vermogen of het energielabel (en niet door een zoekterm)
      var doorKw = (!!state.kw || labelsAan > 0) && !state.q;
      leeg.querySelector("b").textContent = doorKw ? (labelsAan ? "Geen toestellen voor deze keuze." : "Geen toestellen voor deze grootte.") : "Geen toestellen gevonden.";
      leeg.querySelector("p").textContent = doorKw
        ? labelsAan
          ? "Met deze grootte en dit energielabel samen is er geen toestel. Zet een keuze af, of vraag het gewoon aan Rim."
          : "Bij deze keuze is er geen toestel " + kwKeuze(state.kw).zin + ". Kies een andere grootte of een ander merk, of vraag het gewoon aan Rim."
        : "Probeer een andere zoekterm, of vraag het gewoon aan Rim.";
      // bij een zoekterm zonder resultaat (bv. "samsung"): Rim onderhoudt en herstelt ook andere merken
      var ook = leeg.querySelector(".zoek-leeg-ook");
      if (ook) ook.hidden = doorKw;
      if (wis) wis.textContent = doorKw ? (labelsAan ? "Wis deze keuzes" : "Toon alle groottes") : "Toon alle toestellen";
    }

    // knop op de gsm toont wat er gekozen is: de ene keuze zelf, of het aantal keuzes
    // (ze staan elk apart boven de lijst)
    var fb = section.querySelector(".v4-filterbtn");
    if (fb && fb.lastChild) {
      var keuzes = (state.reeks !== null || state.cat !== "alle" ? 1 : 0) + (state.kw ? 1 : 0) + labelsAan;
      fb.lastChild.nodeValue =
        keuzes > 1
          ? "Filter: " + keuzes + " keuzes"
          : "Filter: " +
            (state.reeks !== null
              ? reeksNaam(cards[state.reeks]).naam
              : state.cat !== "alle"
                ? zoekCat(state.cat).label
                : state.kw
                  ? "kamer " + kwKeuze(state.kw).sub
                  : labelsAan
                    ? "energielabel " + vinkjes(state.lk).concat(vinkjes(state.lv))[0]
                    : zoekCat(state.cat).label);
    }
  }

  function naarLijst() {
    var y = lijst.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  // merk kiezen. houdCat: de gekozen categorie bewaren (bv. terug vanuit een toestel)
  window.rtKiesMerk = function (merk, houdCat) {
    if (state.merk !== merk || !houdCat) {
      state.cat = "alle";
      wisKeuzes();
    }
    // een merk kiezen is een nieuwe keuze: een oude zoekterm filtert dan niet meer mee
    if (!houdCat && state.q) {
      state.q = "";
      if (zoek) zoek.value = "";
    }
    // het merk heeft niets in de gekozen soort (bv. Daikin bij "Zonder buitenunit"), of alle
    // merken samen bij multi-split: terug naar "Eén kamer"
    merkAuto = false;
    if (!state.q && merk && (merk === "alle" ? state.soort === "meer" : !aantalIn(merk, state.soort))) state.soort = "een";
    state.merk = merk;
    merkVoorZoeken = undefined;
    render();
  };

  // merktegels en "alle merken"
  section.querySelectorAll(".merk-keuze [data-merk], .merk-alle [data-merk]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.rtKiesMerk(b.dataset.merk);
      requestAnimationFrame(naarLijst);
    });
  });

  // categorie of vermogen kiezen (nog eens op het gekozen vermogen klikken zet het af)
  function sluitPaneel() {
    var side = lijst.querySelector(".toestellen-sidebar");
    var fb = section.querySelector(".v4-filterbtn");
    if (side && side.classList.contains("v4-open")) {
      side.classList.remove("v4-open");
      if (fb) fb.setAttribute("aria-expanded", "false");
    }
  }
  function paneelOpen() {
    var side = lijst.querySelector(".toestellen-sidebar");
    return !!(side && side.classList.contains("v4-open"));
  }
  catBox.addEventListener("click", function (e) {
    var b = e.target.closest(".cat-btn, .kw-btn, .reeks-btn, .label-btn, .cat-toon");
    if (!b || b.disabled) return;
    if (b.classList.contains("cat-toon")) {
      sluitPaneel();
      naarLijst();
      return;
    }
    var terug = null; // de knop die na het hertekenen de focus terugkrijgt
    if (b.classList.contains("kw-btn")) {
      state.kw = b.dataset.kw && b.dataset.kw !== state.kw ? b.dataset.kw : null;
      // op de gsm blijft het paneel open, net als bij de energielabels: wie beide wil kiezen, hoeft Filter
      // maar één keer te openen ("Toon ... toestellen" sluit het)
      if (paneelOpen()) terug = '.kw-btn[data-kw="' + (b.dataset.kw || "") + '"]';
    } else if (b.classList.contains("reeks-btn")) {
      // nog eens op de gekozen reeks tikken zet ze af
      state.reeks = +b.dataset.reeks === state.reeks ? null : +b.dataset.reeks;
      state.cat = "alle";
    } else if (b.classList.contains("label-btn")) {
      var lab = b.dataset.lab.split("|");
      var doel = lab[0] === "k" ? state.lk : state.lv;
      doel[lab[1]] = !doel[lab[1]];
      terug = '.label-btn[data-lab="' + b.dataset.lab + '"]';
    } else {
      state.cat = b.dataset.cat;
      state.reeks = null;
    }
    render();
    // meerdere labels aanvinken moet na elkaar kunnen: dan blijft het paneel op de gsm open
    if (terug) {
      var nieuw = catBox.querySelector(terug);
      if (nieuw) nieuw.focus({ preventScroll: true });
      return;
    }
    sluitPaneel();
    if (lijst.getBoundingClientRect().top < 0) naarLijst();
  });
  // een keuze afzetten met het kruisje boven de lijst
  stand.addEventListener("click", function (e) {
    var b = e.target.closest("[data-weg]");
    if (!b) return;
    var w = b.dataset.weg;
    if (w === "alles") {
      state.cat = "alle";
      state.kw = null;
      wisKeuzes();
    } else if (w === "reeks") state.reeks = null;
    else if (w === "cat") state.cat = "alle";
    else if (w === "kw") state.kw = null;
    else (w.charAt(0) === "k" ? state.lk : state.lv)[w.slice(2)] = false;
    render();
  });

  // zoeken: zoekt altijd in alle merken. Wordt de zoekterm gewist, dan
  // komt het merk terug dat voordien gekozen was.
  var merkVoorZoeken; // undefined: niets om terug te zetten (null: geen merk gekozen)
  function zoekNaar(q) {
    if (q && !state.q) {
      merkVoorZoeken = state.merk;
      state.cat = "alle";
      wisKeuzes();
    }
    state.q = q;
    if (q) state.merk = "alle";
    else if (merkVoorZoeken !== undefined) {
      state.merk = merkVoorZoeken;
      merkVoorZoeken = undefined;
    }
    render();
  }
  if (zoek) {
    var wacht = null;
    zoek.addEventListener("input", function () {
      clearTimeout(wacht);
      wacht = setTimeout(function () {
        zoekNaar(zoek.value.trim());
      }, 150);
    });
    zoek.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        naarLijst();
      }
      if (e.key === "Escape") {
        zoek.value = "";
        zoekNaar("");
      }
    });
  }
  var wis = lijst.querySelector(".zoek-wis");
  if (wis)
    wis.addEventListener("click", function () {
      // enkel het vermogen of het energielabel gaf geen resultaat: alleen dat afzetten
      if ((state.kw || vinkjes(state.lk).length || vinkjes(state.lv).length) && !state.q) {
        state.kw = null;
        state.lk = {};
        state.lv = {};
        render();
        return;
      }
      if (zoek) zoek.value = "";
      merkVoorZoeken = undefined;
      state.q = "";
      state.kw = null;
      state.merk = "alle";
      render();
    });

  // Voor de zoekbalk op de homepagina (blok HOME: ZOEKBALK).
  // rtZoek: de passende toestellen, de beste eerst (naam past, geen losse buitenunit).
  window.rtZoek = function (q) {
    var woorden = norm(q).trim().split(" ").filter(Boolean);
    if (!woorden.length) return [];
    return cards
      .filter(function (c) {
        return pastBij(c, q);
      })
      .map(function (c, i) {
        var inNaam = woorden.every(function (w) {
          return c._titel.indexOf(w) !== -1;
        });
        var t = c.dataset.type;
        return { card: c, score: (t === "buiten" ? 0 : t === "mobiel" || t === "monoblock" ? 1 : 2) * 2 + (inNaam ? 1 : 0), i: i };
      })
      .sort(function (a, b) {
        return b.score - a.score || a.i - b.i;
      })
      .map(function (r) {
        return r.card;
      });
  };
  // rtToonZoek: de zoekopdracht klaarzetten in de lijst op de pagina Toestellen
  window.rtToonZoek = function (q) {
    if (zoek) zoek.value = q;
    // een nieuwe zoekopdracht vanaf Home begint zonder oude filters: anders toont de lijst
    // minder toestellen dan de suggesties beloofden
    state.kw = null;
    state.cat = "alle";
    wisKeuzes();
    zoekNaar(q);
  };

  // links met data-merk elders op de site (menu onder "Toestellen", detailpagina).
  // De algemene navigatie opent daarna zelf de pagina Toestellen en scrolt
  // naar de lijst (#toestellen-lijst). Enkel het kruimelpad (data-houd) houdt de
  // gekozen soort en het vermogen; "Alle toestellen van ..." en het menu tonen alles.
  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest("a[data-merk]");
      if (!a) return;
      if (!a.hasAttribute("data-houd")) state.kw = null;
      window.rtKiesMerk(a.dataset.merk, a.hasAttribute("data-houd"));
      var dd = a.closest(".nav-dd");
      if (dd) dd.classList.add("dicht");
      a.blur();
    },
    true
  );
  document.querySelectorAll(".nav-dd").forEach(function (dd) {
    dd.addEventListener("mouseleave", function () {
      dd.classList.remove("dicht");
    });
    // met het toetsenbord: komt de focus terug in het menu, dan mag het weer openen
    dd.addEventListener("focusin", function () {
      dd.classList.remove("dicht");
    });
  });

  // Rechtstreeks geopend op #toestellen-lijst (een gedeelde link, of terug met de knop van de browser):
  // zonder gekozen merk bleef de lijst verborgen. Dan alle toestellen tonen (controle 5-11-2026).
  function lijstUitAdres() {
    if (location.hash !== "#toestellen-lijst" || state.merk) return false;
    state.merk = "alle";
    return true;
  }
  lijstUitAdres();
  window.addEventListener("popstate", function () {
    if (!lijstUitAdres()) return;
    render();
    requestAnimationFrame(naarLijst);
  });

  render();
})();

// =====================================================================
// TOESTELLEN: COMPACTE KAARTEN EN EEN DETAILPAGINA PER TOESTEL
// In de lijst toont een kaart enkel de foto, de naam, een korte uitleg en
// drie kerngegevens. Alle specificaties staan op de detailpagina
// (#toestel-<naam>), die opgebouwd wordt uit dezelfde kaart. Zo hoeft een
// toestel maar op één plaats in index.html te staan.
// =====================================================================
(function () {
  var section = document.getElementById("alle-toestellen");
  var detail = document.getElementById("toestel-detail");
  if (!section || !detail) return;
  var cards = Array.prototype.slice.call(section.querySelectorAll(".device-card"));
  var bySlug = {};

  var TYPES = {
    wand: "Wandmodel",
    vloer: "Vloermodel",
    cassette: "Cassette",
    kanaal: "Kanaal- of inbouwunit",
    plafond: "Plafondmodel",
    zuil: "Zuilmodel",
    monoblock: "Vaste airco zonder buitenunit",
    mobiel: "Mobiele airco",
    buiten: "Buitenunit",
  };
  // Label op de foto: is het een split-airco of niet?
  var BADGES = {
    split: "Binnen- + buitenunit",
    zonder: "Zonder buitenunit",
    buiten: "Buitenunit",
  };
  // Eén zin in gewone taal onder het label van de kaart
  function voorWie(card) {
    var t = card.dataset.type,
      s = heeft(card, "single"),
      m = heeft(card, "multi");
    if (t === "buiten") return "Eén toestel buiten voor meerdere kamers";
    if (t === "monoblock") return "Alles in één toestel, geen buitenunit aan de gevel";
    if (t === "mobiel") return "Verplaatsbaar, met een afvoerslang naar buiten";
    if (s && m) return "Voor één kamer, of meerdere kamers op één buitenunit";
    if (s) return "Voor één kamer, met een eigen buitenunit";
    if (m) return "Binnenunit voor een woning waar meerdere kamers op één buitenunit zitten";
    return "";
  }
  var UITLEG = {
    wand:
      "Een wandmodel hangt hoog aan de muur. Via een kleine doorvoer in de muur is het met leidingen verbonden met de buitenunit. Het wordt snel geplaatst en verdeelt de lucht goed over de kamer.",
    vloer:
      "Een vloermodel staat laag tegen de muur, bijvoorbeeld onder een raam. Handig als er boven geen plaats is, of in een slaapkamer onder een schuin dak. Bij verwarmen komt de warme lucht dicht bij de vloer, waar u ze het meest voelt.",
    cassette:
      "Een cassette wordt ingebouwd in een verlaagd plafond. Alleen het rooster blijft zichtbaar. Geschikt voor grotere ruimtes zoals een leefruimte, winkel of kantoor.",
    kanaal:
      "Een kanaal- of inbouwunit zit volledig uit het zicht, in een verlaagd plafond, een kast of een technische ruimte. De lucht komt via roosters de kamer in. Dit vraagt wat meer voorbereiding, die we tijdens het plaatsbezoek samen bekijken.",
    monoblock:
      "Een monoblock is een vaste airco waarbij alles in één toestel binnen zit. Er komt geen buitenunit aan de gevel, wel twee ronde doorvoeren door de buitenmuur. Een oplossing voor appartementen of gevels waar een buitenunit niet mag of niet kan.",
    buiten:
      "Op deze buitenunit sluit u meerdere binnenunits aan: één per kamer. Zo hebt u maar één toestel aan de gevel voor het hele huis. Welke buitenunit u nodig hebt, hangt af van de binnenunits die u kiest. Dat rekenen we voor u uit.",
    plafond:
      "Een plafondmodel hangt zichtbaar onder het plafond en blaast de lucht ver de ruimte in. Een goede keuze voor grote ruimtes zonder verlaagd plafond, zoals een zaak, kantoor of grote leefruimte.",
    zuil:
      "Een zuilmodel staat als een smalle kast op de vloer en blaast de lucht krachtig en ver de ruimte in. Bedoeld voor grote ruimtes zoals een winkel, zaal of showroom.",
    mobiel:
      "Een mobiele airco staat op wieltjes en gaat gewoon in het stopcontact. De warme lucht gaat via een slang naar buiten, bijvoorbeeld door een raam. Handig als tijdelijke oplossing, maar luider en minder zuinig dan een vaste airco.",
  };

  function slug(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  function heeft(card, cat) {
    return (card.dataset.category || "").split(" ").indexOf(cat) !== -1;
  }
  function spec(card, labels) {
    var rows = card.querySelectorAll(".device-specs > div");
    for (var i = 0; i < rows.length; i++) {
      var s = rows[i].querySelectorAll("span");
      if (s.length < 2) continue;
      var lab = s[0].textContent.trim();
      if (labels.indexOf(lab) !== -1) return s[s.length - 1].textContent.trim();
    }
    return "";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // vermogen in één regel, bv. "2,0 - 7,1 kW": uit data-kw, anders uit de rij Koelvermogen
  function kwTekst(card) {
    var kw = rtKw(card);
    var nums = kw
      ? [kw.min, kw.max]
      : (spec(card, ["Koelvermogen", "Totaalvermogen", "Vermogen"]).replace(/\(bereik[^)]*\)/g, "").match(/\d+,\d/g) || []).map(function (n) {
          return parseFloat(n.replace(",", "."));
        });
    if (!nums.length) return "";
    var lo = Math.min.apply(null, nums),
      hi = Math.max.apply(null, nums);
    return lo === hi ? rtKwTekst(lo) + " kW" : rtKwTekst(lo) + " - " + rtKwTekst(hi) + " kW";
  }

  // Het vermogen in een eigen blok: bovenaan het grootste vermogen ("tot 7,1 kW"),
  // daaronder elke maat waarin het toestel bestaat (uit data-kw op de kaart).
  // Op de detailpagina zijn de maten knoppen: de bezoeker kiest er een (zie kiesKw in bouw).
  function kwBlok(card, groot) {
    var kw = rtKw(card, groot);
    if (!kw) return null;
    var kies = groot && kw.maten.length > 1;
    var box = el("div", "device-kw" + (groot ? " device-kw-groot" : ""));
    // GEWONE TAAL (Rim, 10-12-2026): waar de klant een maat kiest, staat op de knop de grootte van de kamer
    // en klein eronder het vermogen. Niet bij een buitenunit of een toestel zonder buitenunit (geen vuistregel).
    var metKamer = kies && ["buiten", "monoblock", "mobiel"].indexOf(card.dataset.type) === -1;
    var zaak = ["cassette", "kanaal", "plafond", "zuil"].indexOf(card.dataset.type) !== -1;
    if (metKamer) box.className += " kw-kamer";
    var kop = el("div", "kw-kop");
    kop.appendChild(el("span", null, metKamer ? (zaak ? "Hoe groot is de ruimte?" : "Hoe groot is uw kamer?") : card.dataset.type === "buiten" ? "Vermogen van de buitenunit" : "Vermogen"));
    var max = el("b");
    // Rim, 10-12-2026: "bij het kiezen van het vermogen moet 'tot de max kW' weg". Waar de bezoeker een vermogen
    // kiest (toestelpagina), staat hier het gekozen vermogen (kiesKw vult het in); elders blijft "tot ... kW".
    if (!kies) {
      if (kw.min !== kw.max) max.appendChild(el("em", null, "tot "));
      max.appendChild(document.createTextNode(rtKwTekst(kw.max) + " kW"));
    }
    kop.appendChild(max);
    box.appendChild(kop);
    var maten = el("div", "kw-maten");
    if (kies) {
      maten.setAttribute("role", "group");
      maten.setAttribute("aria-label", metKamer ? "Kies de grootte van uw kamer" : "Kies een vermogen");
    }
    kw.maten.forEach(function (n) {
      var m;
      if (kies) {
        if (metKamer) {
          m = el("button");
          m.appendChild(el("b", null, rtM2(n, n === kw.min)));
          m.appendChild(el("small", null, rtKwTekst(n) + "\u00a0kW"));
          m.setAttribute("aria-label", (zaak ? "Ruimte " : "Kamer ") + (n === kw.min ? "" : "van ") + rtM2(n, n === kw.min) + ", " + rtKwTekst(n) + " kW");
        } else {
          m = el("button", null, rtKwTekst(n));
          m.setAttribute("aria-label", rtKwTekst(n) + " kW");
        }
        m.type = "button";
        m.setAttribute("aria-pressed", "false");
      } else m = el("span", null, rtKwTekst(n)); // donker ("on") als de maat past bij de filter Vermogen
      m.dataset.kw = n;
      maten.appendChild(m);
    });
    if (kw.bereik) maten.appendChild(el("span", "bereik", rtKwTekst(kw.bereik[0]) + " - " + rtKwTekst(kw.bereik[1])));
    box.appendChild(maten);
    return box;
  }

  // drie kerngegevens voor de kaart in de lijst. zonderKw: het vermogen staat al in het kW-blok
  function kernen(card, zonderKw) {
    var out = [];
    if (!zonderKw) {
      var kwK = rtKw(card);
      out.push(kwK && ["buiten", "monoblock", "mobiel"].indexOf(card.dataset.type) === -1 ? "tot ongeveer " + Math.round(kwK.max / 0.09) + "\u00a0m\u00b2" : kwTekst(card));
    }
    // energielabel voor koelen (bij een bereik: "tot" het beste label)
    var labels = (spec(card, ["Energielabel"]).split("/")[0].match(/A\+*/g) || []).filter(function (l, i, a) {
      return a.indexOf(l) === i;
    });
    if (labels.length) {
      var best = labels.sort(function (a, b) {
        return b.length - a.length;
      })[0];
      out.push(labels.length > 1 ? "energielabel tot " + best : "energielabel " + best);
    }
    // aantal binnenunits bij een multi-split buitenunit
    var pt = spec(card, ["Aantal binnenunits"]) + " " + card.querySelector("h3").textContent;
    var p = pt.match(/(\d) tot (\d)/) || pt.match(/(\d) poorten/);
    if (card.dataset.type === "buiten" && p) out.push(p[2] ? p[1] + " tot " + p[2] + " binnenunits" : p[1] + " binnenunits");
    // geluid: alleen als er een bereik vermeld is
    var dB = spec(card, ["Geluidsniveau binnen"]);
    // (de leverancier schrijft de standen soms van hoog naar laag: "39 / 19 dB(A)", dus het laagste getal telt)
    var d = (dB.replace(/\(.*?\)/g, " ").split("·")[0].match(/\d+(,\d+)?/g) || []).sort(function (a, b) {
      return parseFloat(a.replace(",", ".")) - parseFloat(b.replace(",", "."));
    });
    if (d.length && /[-\/–]|vanaf/i.test(dB) && !/^tot/.test(dB)) out.push("stil: vanaf " + d[0] + " dB");
    return out.filter(Boolean).slice(0, 3);
  }

  // ---------- kaarten in de lijst compact maken ----------
  cards.forEach(function (card) {
    var cta = card.querySelector(".device-cta");
    var h3 = card.querySelector("h3");
    var id = slug(cta ? cta.dataset.model : h3.textContent);
    card.dataset.slug = id;
    bySlug[id] = card;

    // label (split of niet): op de computer over de foto, op de gsm naast de foto
    var groep = rtGroep(card.dataset.type);
    var foto = card.querySelector(".device-photo");
    var badge = el("span", "device-badge badge-" + groep, groep === "split" && !heeft(card, "single") ? "Binnenunit" : BADGES[groep]);
    card.insertBefore(badge, foto ? foto.nextSibling : card.firstChild);
    // en een zin in gewone taal onder de naam, met daaronder het vermogen
    var wie = voorWie(card);
    if (wie) card.insertBefore(el("div", "device-sys", wie), h3.nextSibling);
    var blok = kwBlok(card);
    if (blok) card.insertBefore(blok, (card.querySelector(".device-sys") || h3).nextSibling);
    card.dataset.kwTekst = kwTekst(card);
    var keys = el("div", "device-keys");
    kernen(card, !!blok).forEach(function (t) {
      keys.appendChild(el("span", null, t));
    });
    var meer = el("a", "device-more", "Bekijk details");
    meer.href = "#toestel-" + id;
    meer.appendChild(el("span", "ar", " →"));
    if (keys.children.length) card.insertBefore(keys, cta);
    else meer.classList.add("device-more-onder");
    card.insertBefore(meer, cta);
  });

  // ganse kaart klikbaar (behalve kleurknoppen en links).
  // Een tik op een maat in het kW-blok opent het toestel met dat vermogen al gekozen.
  var kwPerToestel = {}; // het gekozen vermogen per toestel, ook na de terugknop (null: niets gekozen)
  // de tegels per vermogen in de lijst (blok TOESTELLEN: MERK EN CATEGORIE) zetten hiermee de maat klaar
  window.rtZetKw = function (id, n) {
    kwPerToestel[id] = n;
  };
  section.addEventListener("click", function (e) {
    var card = e.target.closest(".device-card");
    if (!card || e.target.closest("a, button")) return;
    var maat = e.target.closest(".kw-maten [data-kw]");
    if (maat) kwPerToestel[card.dataset.slug] = parseFloat(maat.dataset.kw);
    var a = card.querySelector(".device-more");
    if (a) a.click();
  });

  // Geen richtprijzen meer bij de toestellen (Rim, 6-11-2026): "de prijs wordt besproken na het plaatsbezoek".
  // De toestelpagina, de kaarten en de tabel "Welk vermogen heb ik nodig?" tonen geen bedrag meer.

  // ---------- toestel bekijken: fotoreeks, inzoomen, video (Rim, 27-10-2026) ----------
  // De klant moet het toestel in elke stand kunnen zien. De extra foto's en de merkvideo
  // staan in js/toestel-media.js (RT_MEDIA). De kaartfoto is altijd foto 1 en kan altijd
  // groot bekeken worden, met inzoomen (muiswiel, knijpen op gsm, dubbeltik).
  var zoomBox = null;
  function zoomViewer() {
    if (zoomBox) return zoomBox;
    var box = el("div", "td-zoom");
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Foto groot bekijken en inzoomen");
    box.innerHTML =
      '<div class="td-zoom-top"><span class="td-zoom-cap"></span><span class="td-zoom-count" aria-live="polite"></span>' +
      '<button type="button" class="td-zoom-btn min" aria-label="Uitzoomen">&minus;</button><button type="button" class="td-zoom-btn plus" aria-label="Inzoomen">+</button>' +
      '<button type="button" class="td-zoom-btn x" aria-label="Sluiten">&times;</button></div>' +
      '<div class="td-zoom-vlak"><img alt="" draggable="false"></div>' +
      '<button type="button" class="td-zoom-btn p" aria-label="Vorige foto">&lsaquo;</button><button type="button" class="td-zoom-btn n" aria-label="Volgende foto">&rsaquo;</button>' +
      // uitleg onder de foto (Realisaties) en eventueel een link naar het toestel
      '<div class="td-zoom-onder" hidden><p class="td-zoom-uitleg"></p><a class="td-zoom-link" href="#" hidden>Bekijk dit toestel <span aria-hidden="true">&rarr;</span></a>' +
      // Realisaties (Rims keuze van 29-10-2026): wie een foto mooi vindt, vraagt meteen een offerte aan
      '<p class="td-zoom-offerte" hidden><span>Zo\'n toestel bij mij?</span> <a class="btn btn-gold btn-sm" href="#calculator">Offerte aanvragen <span class="ar" aria-hidden="true">&rarr;</span></a></p></div>' +
      '<p class="td-zoom-hint">Knijp of scrol om in te zoomen, sleep om te verschuiven</p>';
    document.body.appendChild(box);
    var vlak = box.querySelector(".td-zoom-vlak");
    var zimg = box.querySelector("img");
    var lijst = [],
      i = 0,
      schaal = 1,
      tx = 0,
      ty = 0,
      opener = null;
    function teken() {
      zimg.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + schaal + ")";
      vlak.classList.toggle("ingezoomd", schaal > 1.01);
    }
    // de foto zo groot mogelijk in het vak, maar altijd volledig en in het midden (Rim, 5-11-2026)
    function pas() {
      var nw = zimg.naturalWidth,
        nh = zimg.naturalHeight;
      if (!nw || !nh || box.hidden) return;
      var r = vlak.getBoundingClientRect();
      var f = Math.min(r.width / nw, r.height / nh);
      zimg.style.width = Math.floor(nw * f) + "px";
      zimg.style.height = Math.floor(nh * f) + "px";
    }
    zimg.addEventListener("load", pas);
    window.addEventListener("resize", pas);
    function zet(s, cx, cy) {
      // zoomen rond het punt (cx, cy) in het vlak, zodat wat onder de vinger zit blijft staan
      var r = vlak.getBoundingClientRect();
      // zonder punt (knoppen, toetsen): rond het midden; anders rond de vinger of de muis
      var px = cx == null ? 0 : cx - r.left - r.width / 2;
      var py = cy == null ? 0 : cy - r.top - r.height / 2;
      var nieuw = Math.max(1, Math.min(4, s));
      tx = px - ((px - tx) * nieuw) / schaal;
      ty = py - ((py - ty) * nieuw) / schaal;
      schaal = nieuw;
      if (schaal === 1) tx = ty = 0;
      teken();
    }
    function toon(k) {
      i = (k + lijst.length) % lijst.length;
      schaal = 1;
      tx = ty = 0;
      zimg.style.width = zimg.style.height = "";
      zimg.src = lijst[i].src;
      zimg.alt = lijst[i].alt || "";
      box.querySelector(".td-zoom-cap").textContent = rtGewoon(lijst[i].label || "");
      box.querySelector(".td-zoom-count").textContent = lijst.length > 1 ? i + 1 + " / " + lijst.length : "";
      box.classList.toggle("een", lijst.length < 2);
      // uitleg en link onderaan (enkel als de foto er een heeft, bv. op Realisaties)
      var onder = box.querySelector(".td-zoom-onder");
      var link = box.querySelector(".td-zoom-link");
      onder.hidden = !lijst[i].uitleg && !lijst[i].link && !lijst[i].offerte;
      box.querySelector(".td-zoom-offerte").hidden = !lijst[i].offerte;
      box.querySelector(".td-zoom-uitleg").textContent = lijst[i].uitleg || "";
      link.hidden = !lijst[i].link;
      if (lijst[i].link) link.setAttribute("href", lijst[i].link);
      // de buren alvast laden, zodat vegen meteen een foto toont
      if (lijst.length > 1)
        [i + 1, i - 1].forEach(function (k) {
          new Image().src = lijst[(k + lijst.length) % lijst.length].src;
        });
      teken();
      if (zimg.complete) pas();
    }
    function sluit() {
      box.hidden = true;
      document.documentElement.style.overflow = "";
      if (opener) opener.focus({ preventScroll: true });
    }
    box.querySelector(".x").addEventListener("click", sluit);
    // "Offerte aanvragen" (Realisaties): viewer dicht, dan het gewone aanvraagformulier voor een nieuwe airco
    box.querySelector(".td-zoom-offerte a").addEventListener("click", function (e) {
      e.preventDefault();
      opener = null;
      sluit();
      if (window.rtGoToOffer) window.rtGoToOffer("nieuw", "");
    });
    // "Bekijk dit toestel": eerst de viewer dicht, daarna doet de gewone #link zijn werk
    box.querySelector(".td-zoom-link").addEventListener("click", function () {
      opener = null;
      sluit();
    });
    box.querySelector(".p").addEventListener("click", function () {
      toon(i - 1);
    });
    box.querySelector(".n").addEventListener("click", function () {
      toon(i + 1);
    });
    box.querySelector(".plus").addEventListener("click", function () {
      zet(schaal * 1.5);
    });
    box.querySelector(".min").addEventListener("click", function () {
      zet(schaal / 1.5);
    });
    vlak.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        zet(schaal * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY);
      },
      { passive: false }
    );
    vlak.addEventListener("dblclick", function (e) {
      zet(schaal > 1.01 ? 1 : 2.5, e.clientX, e.clientY);
    });
    // slepen en knijpen met de vinger of de muis (pointer events)
    var vingers = {},
      begin = {}, // waar elke vinger begon: om te weten of de bezoeker veegde
      knijp = false, // twee vingers gebruikt: dan is het geen veeg
      laatsteAfstand = 0,
      laatsteTik = 0;
    vlak.addEventListener("pointerdown", function (e) {
      vingers[e.pointerId] = { x: e.clientX, y: e.clientY };
      begin[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(vingers).length > 1) knijp = true;
      vlak.setPointerCapture(e.pointerId);
      var nu = Date.now();
      if (e.pointerType !== "mouse" && nu - laatsteTik < 300) zet(schaal > 1.01 ? 1 : 2.5, e.clientX, e.clientY);
      laatsteTik = nu;
    });
    vlak.addEventListener("pointermove", function (e) {
      if (!vingers[e.pointerId]) return;
      var ids = Object.keys(vingers);
      if (ids.length === 2) {
        var a = vingers[ids[0]],
          b = vingers[ids[1]];
        vingers[e.pointerId] = { x: e.clientX, y: e.clientY };
        a = vingers[ids[0]];
        b = vingers[ids[1]];
        var afstand = Math.hypot(a.x - b.x, a.y - b.y);
        if (laatsteAfstand) zet(schaal * (afstand / laatsteAfstand), (a.x + b.x) / 2, (a.y + b.y) / 2);
        laatsteAfstand = afstand;
      } else if (schaal > 1.01) {
        tx += e.clientX - vingers[e.pointerId].x;
        ty += e.clientY - vingers[e.pointerId].y;
        vingers[e.pointerId] = { x: e.clientX, y: e.clientY };
        teken();
      } else {
        vingers[e.pointerId] = { x: e.clientX, y: e.clientY };
      }
    });
    function los(e) {
      // vanaf het beginpunt rekenen: vingers[] schuift mee tijdens het slepen
      var v = vingers[e.pointerId] && begin[e.pointerId];
      delete vingers[e.pointerId];
      delete begin[e.pointerId];
      laatsteAfstand = 0;
      // vegen naar de volgende foto als er niet ingezoomd is
      if (v && !knijp && schaal <= 1.01 && e.type === "pointerup" && Object.keys(vingers).length === 0) {
        var dx = e.clientX - v.x;
        if (Math.abs(dx) > 50 && lijst.length > 1) toon(i + (dx < 0 ? 1 : -1));
      }
      if (!Object.keys(vingers).length) knijp = false;
    }
    vlak.addEventListener("pointerup", los);
    vlak.addEventListener("pointercancel", los);
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") sluit();
      if (e.key === "ArrowLeft") toon(i - 1);
      if (e.key === "ArrowRight") toon(i + 1);
      if (e.key === "+" || e.key === "=") zet(schaal * 1.5);
      if (e.key === "-") zet(schaal / 1.5);
      // Tab blijft binnen de viewer (knoppen en de link)
      if (e.key === "Tab") {
        var doelen = Array.prototype.slice.call(box.querySelectorAll("button, a[href]")).filter(function (d) {
          return d.offsetParent !== null;
        });
        var k = doelen.indexOf(document.activeElement);
        e.preventDefault();
        if (doelen.length) doelen[(k + (e.shiftKey ? -1 : 1) + doelen.length) % doelen.length].focus();
      }
    });
    box.addEventListener("click", function (e) {
      if (e.target === box) sluit();
    });
    zoomBox = {
      // fotos: [{ src, alt, label (bovenaan), uitleg (onderaan, mag), link (#adres, mag) }]
      open: function (fotos, k, wie) {
        lijst = fotos;
        opener = wie;
        toon(k);
        box.hidden = false;
        document.documentElement.style.overflow = "hidden";
        pas();
        box.querySelector(".x").focus();
      },
    };
    return zoomBox;
  }
  // ook voor de foto's op Realisaties (blok REALISATIES: FOTO'S PER PLEK)
  window.rtZoomViewer = zoomViewer;

  function galerij(media, foto, img, model, naamVol, mediaVan) {
    if (!img) return;
    // mediaVan: een reeks zonder eigen foto's toont die van de verwante reeks (data-media-van op de kaart)
    var m = typeof RT_MEDIA !== "undefined" ? RT_MEDIA[model] || RT_MEDIA[mediaVan] : null;
    var extra = m && m.fotos ? m.fotos.filter(function (f) { return f && f.src; }) : [];
    // de lijst voor de viewer: de getoonde foto (kaartfoto of gekozen kleur) + de extra foto's
    function lijst() {
      return [{ src: img.getAttribute("src"), alt: img.alt, label: huidigLabel }].concat(extra);
    }
    var huidigLabel = "";
    var hoofd = img.getAttribute("src");
    // de hoofdfoto is een knop: tikken = groot bekijken en inzoomen
    img.classList.add("td-zoomable");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Groot bekijken en inzoomen: " + naamVol);
    var hint = el("span", "td-zoom-tip", "Tik om in te zoomen");
    foto.appendChild(hint);
    var actief = 0; // 0 = hoofdfoto, 1.. = extra foto
    function openViewer() {
      zoomViewer().open(lijst(), actief, img);
    }
    img.addEventListener("click", openViewer);
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openViewer();
      }
    });
    // kleurbolletjes veranderen de hoofdfoto: dan is die weer foto 1
    foto.addEventListener("click", function (e) {
      if (e.target.closest(".color-swatch")) {
        hoofd = e.target.closest(".color-swatch").dataset.src;
        huidigLabel = e.target.closest(".color-swatch").getAttribute("aria-label") || "";
        kies(0);
      }
    });
    var thumbs = null;
    function kies(k) {
      actief = k;
      if (k === 0) {
        img.setAttribute("src", hoofd);
        img.alt = naamVol;
      } else {
        img.setAttribute("src", extra[k - 1].src);
        img.alt = extra[k - 1].alt || naamVol;
      }
      if (thumbs)
        thumbs.querySelectorAll("button").forEach(function (b, j) {
          b.setAttribute("aria-pressed", j === k ? "true" : "false");
        });
    }
    if (extra.length) {
      thumbs = el("div", "td-thumbs");
      thumbs.setAttribute("role", "group");
      thumbs.setAttribute("aria-label", "Meer foto's van dit toestel");
      [{ src: hoofd, label: "Vooraan", alt: naamVol }].concat(extra).forEach(function (f, k) {
        var b = el("button", null);
        b.type = "button";
        b.setAttribute("aria-pressed", k === actief ? "true" : "false");
        var ti = el("img");
        ti.src = f.src;
        ti.alt = f.alt || naamVol;
        ti.loading = "lazy";
        b.appendChild(ti);
        b.appendChild(el("span", null, rtGewoon(f.label) || "Foto " + (k + 1)));
        b.addEventListener("click", function () {
          kies(k);
        });
        thumbs.appendChild(b);
      });
      media.appendChild(thumbs);
      // de viewer start op de gekozen foto; de lijst bevat dan de hoofdfoto + alle extra's
      img.addEventListener("click", function () {}, false);
    }
    // de merkvideo: pas laden als de klant op afspelen tikt (youtube-nocookie)
    if (m && m.video && m.video.youtube && /^[\w-]{11}$/.test(m.video.youtube)) {
      var v = m.video;
      var vid = el("div", "td-video");
      var knop = el("button", "td-video-start");
      knop.type = "button";
      knop.setAttribute("aria-label", "Video afspelen: " + (v.titel || naamVol));
      var poster = el("img");
      poster.src = hoofd;
      poster.alt = "";
      poster.loading = "lazy";
      knop.appendChild(poster);
      knop.appendChild(el("span", "td-video-play", "▶"));
      var tekst = el("span", "td-video-tekst");
      tekst.appendChild(el("b", null, "Bekijk de video"));
      tekst.appendChild(el("small", null, "Van " + (v.kanaal || "het merk") + " op YouTube · laadt pas als u afspeelt"));
      knop.appendChild(tekst);
      vid.appendChild(knop);
      knop.addEventListener("click", function () {
        var fr = document.createElement("iframe");
        fr.src = "https://www.youtube-nocookie.com/embed/" + v.youtube + "?autoplay=1&rel=0";
        fr.title = v.titel || "Video: " + naamVol;
        fr.allow = "autoplay; encrypted-media; picture-in-picture";
        fr.setAttribute("allowfullscreen", "");
        fr.setAttribute("loading", "lazy");
        vid.innerHTML = "";
        vid.appendChild(fr);
        vid.classList.add("speelt");
      });
      media.appendChild(vid);
    }
  }

  // ---------- detailpagina ----------
  function vermogenTabel(card, model) {
    if (["wand", "vloer", "cassette", "kanaal", "plafond", "zuil", "monoblock"].indexOf(card.dataset.type) === -1) return null;
    // de maten uit data-kw, anders de getallen uit de rij Koelvermogen.
    // Bij een bereik in data-kw (bv. "2,5-14,0") geen tabel maar één zin: de rij Koelvermogen
    // bevat dan ook getallen die geen maat zijn (bv. de grens voor 3-fase).
    var kwi = rtKw(card, true);
    var bereik = kwi && !kwi.maten.length && kwi.bereik;
    var nums = bereik
      ? []
      : (kwi && kwi.maten.length
          ? kwi.maten
          : (spec(card, ["Koelvermogen"]).match(/\d+,\d/g) || []).map(function (n) {
              return parseFloat(n.replace(",", "."));
            })
        )
          .filter(function (n, i, a) {
            return n >= 1.4 && n <= 16 && a.indexOf(n) === i;
          })
          .sort(function (a, b) {
            return a - b;
          });
    if (!bereik && !nums.length) return null;
    var box = el("div", "td-box");
    box.appendChild(el("h3", null, "Welke maat past bij mijn kamer?"));
    box.appendChild(
      el(
        "p",
        null,
        "Hoe groter de kamer, hoe sterker het toestel moet zijn. Die sterkte heet het vermogen en staat in kW. U hoeft dat niet zelf uit te rekenen: Rim meet uw kamer op bij het gratis plaatsbezoek en kijkt ook naar de isolatie, de ramen en de hoogte van het plafond."
      )
    );
    if (bereik) {
      box.appendChild(
        el(
          "p",
          null,
          "Dit toestel bestaat voor ruimtes van ongeveer " + Math.round(bereik[0] / 0.12) + " tot " + Math.round(bereik[1] / 0.09) + " m² (" +
            rtKwTekst(bereik[0]) + " tot " + rtKwTekst(bereik[1]) + " kW)."
        )
      );
      return box;
    }
    var t = el("table", "td-kw");
    var head = el("tr");
    head.appendChild(el("th", null, "Uw kamer (ongeveer)"));
    head.appendChild(el("th", null, "Maat"));
    t.appendChild(head);
    nums.forEach(function (n) {
      var tr = el("tr");
      tr.dataset.kw = n; // de rij van het gekozen vermogen licht op (kiesKw in bouw)
      tr.appendChild(el("td", null, rtM2(n, n === nums[0])));
      tr.appendChild(el("td", null, n.toFixed(1).replace(".", ",") + " kW"));
      t.appendChild(tr);
    });
    box.appendChild(t);
    return box;
  }

  // KORT GEZEGD (Rim, 10-12-2026): het belangrijkste van een toestel in gewone woorden, afgeleid uit de
  // gegevens op de kaart (niets verzonnen: een regel staat er enkel als het gegeven op de kaart staat).
  function kortGezegd(card) {
    var t = card.dataset.type;
    if (t === "buiten") return null;
    var regels = [];
    var alles = card.textContent;
    if (spec(card, ["Verwarmingsvermogen"])) regels.push(["Koelt en verwarmt", "Koel in de zomer, warm in de winter, met hetzelfde toestel."]);
    var wie = voorWie(card);
    if (wie && t !== "mobiel" && t !== "monoblock") regels.push(["Aantal kamers", wie + "."]);
    var kw = rtKw(card, true);
    if (kw && ["monoblock", "mobiel"].indexOf(t) === -1)
      regels.push(["Grootte", "Bestaat in " + (kw.maten.length > 1 ? kw.maten.length + " maten" : "één maat") + ", voor " + (["cassette", "kanaal", "plafond", "zuil"].indexOf(t) !== -1 ? "ruimtes" : "kamers") + " tot ongeveer " + Math.round(kw.max / 0.09) + "\u00a0m\u00b2."]);
    var dB = spec(card, ["Geluidsniveau binnen"]);
    var d = (dB.replace(/\(.*?\)/g, " ").split("\u00b7")[0].match(/\d+(,\d+)?/g) || []).sort(function (a, b) {
      return parseFloat(a.replace(",", ".")) - parseFloat(b.replace(",", "."));
    });
    if (d.length && /[-\/\u2013]|vanaf/i.test(dB) && !/^tot/.test(dB))
      regels.push(["Geluid", "Op de zachtste stand " + d[0] + " dB." + (parseFloat(d[0].replace(",", ".")) <= 30 ? " Ter vergelijking: fluisteren is ongeveer 30 dB." : "")]);
    var labels = (spec(card, ["Energielabel"]).split("/")[0].match(/A\+*/g) || []).sort(function (a, b) {
      return b.length - a.length;
    });
    if (labels.length)
      regels.push(["Verbruik", "Energielabel " + (labels[0] !== labels[labels.length - 1] ? "tot " : "") + labels[0] + " bij koelen" + (labels[0] === "A+++" ? ", het zuinigste label." : ". De schaal loopt tot A+++ (het zuinigst).")]);
    if (/wi-?fi/i.test(alles) && !/zonder wifi|wifi op bepaalde|wifi.{0,12}(optie|optioneel)|(optie|optioneel).{0,12}wifi/i.test(alles))
      regels.push(["Bediening", "Met de afstandsbediening, of met uw gsm via wifi."]);
    var kl = card.querySelectorAll(".color-swatch");
    if (kl.length > 1) {
      var namen = [];
      kl.forEach(function (k) {
        var nm = (k.getAttribute("aria-label") || "").replace(/\s*\(.*\)/, "").toLowerCase();
        if (nm && namen.indexOf(nm) === -1) namen.push(nm);
      });
      regels.push(["Kleur", "In " + kl.length + " kleuren" + (namen.length === kl.length ? ": " + namen.join(", ") : "") + "."]);
    }
    if (t === "monoblock") regels.unshift(["Zonder buitenunit", "Alles zit in één toestel binnen. Er komt geen buitenunit aan de gevel."]);
    // enkel de regel over de prijs zou een leeg blok geven (mobiele airco): dan liever geen blok
    if (!regels.length) return null;
    regels.push(["Prijs", "Die hoort u van Rim na het gratis plaatsbezoek. U beslist pas na de offerte."]);
    var box = el("div", "td-kort");
    box.appendChild(el("h2", null, "Kort gezegd"));
    var ul = el("ul");
    regels.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("b", null, r[0]));
      li.appendChild(el("span", null, r[1]));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    return box;
  }

  // Voor welke kamer een vermogen past: een vork rond "ongeveer 1 kW per 10 m²" (90 tot 120 W per m²). De kleinste maat van een toestel
  // past ook in een kleinere kamer, dus daar staat "tot": een slaapkamer van 12 m² hoort er ook bij.
  function ruimteTekst(n, kleinste, zaak) {
    var wat = zaak ? "Voor een ruimte" : "Voor een kamer";
    return kleinste
      ? wat + " tot ongeveer " + Math.round(n / 0.09) + " m²"
      : wat + " van ongeveer " + Math.round(n / 0.12) + " tot " + Math.round(n / 0.09) + " m²";
  }
  function kleinsteMaat(card) {
    var kw = rtKw(card, true);
    return kw && kw.maten.length ? Math.min.apply(null, kw.maten) : null;
  }
  // Hoe een vermogen bestaat (gegevens van de leverancier op de kaart: data-kw = als set,
  // data-kw-multi = als losse binnenunit voor multi-split, data-kw-fase3 = ook of enkel in 3-fase).
  function bestaatAls(card, n) {
    var k = " " + rtKwTekst(n) + " ";
    function in_(lijst) {
      return (" " + (lijst || "") + " ").indexOf(k) !== -1;
    }
    var uit = "";
    if (heeft(card, "single") && heeft(card, "multi") && card.dataset.kwMulti) {
      if (!in_(card.dataset.kw)) uit += " Deze maat bestaat enkel voor een woning met meerdere kamers op één buitenunit.";
      else if (!in_(card.dataset.kwMulti)) uit += " Deze maat bestaat enkel met een eigen buitenunit (voor één kamer).";
    }
    if (in_(card.dataset.kwFase3Enkel)) uit += " Werkt enkel op krachtstroom (3-fase, 400 V): Rim kijkt na of u dat hebt.";
    else if (in_(card.dataset.kwFase3)) uit += " Bestaat ook voor krachtstroom (3-fase, 400 V).";
    return uit;
  }
  // de zin onder de kW-knoppen: hoe u kiest, of voor welke kamer het gekozen vermogen past
  function kwZin(card, n) {
    var t = card.dataset.type;
    if (t === "buiten") return "Welke buitenunit past, hangt af van de binnenunits die u kiest. Dat rekent Rim voor u uit.";
    if (t === "mobiel") return n ? ruimteTekst(n, n === kleinsteMaat(card)) + "." : "Twijfelt u? Rim helpt u graag kiezen.";
    var zaak = ["cassette", "kanaal", "plafond", "zuil"].indexOf(t) !== -1;
    if (n) return ruimteTekst(n, n === kleinsteMaat(card), zaak) + "." + bestaatAls(card, n) + " Twijfelt u? Rim meet het na bij het gratis plaatsbezoek.";
    if (t === "monoblock") return "Twijfelt u? De juiste maat bepalen we samen bij het gratis plaatsbezoek.";
    return "Tik op de grootte van " + (zaak ? "de ruimte" : "uw kamer") + ". Twijfelt u? Rim meet het na bij het gratis plaatsbezoek.";
  }
  // Is er bij het openen al een vermogen gekozen? Eerst wat de bezoeker voor dit toestel koos
  // (op de kaart of op de detailpagina), anders de maat die past bij de filter Vermogen.
  function startKw(id, maten) {
    if (kwPerToestel.hasOwnProperty(id)) return kwPerToestel[id];
    return rtKwVoorKeuze(maten, window.rtKwFilter && window.rtKwFilter());
  }

  // de gegevens van de leverancier voor één toestel (zie ALLE GEGEVENS PER VERMOGEN in bouw).
  // Met XMLHttpRequest, zodat het ook werkt als fetch tijdens een test is uitgeschakeld.
  var specCache = {};
  var specVersie = ((document.querySelector('script[src*="js/main.js?v="]') || {}).src || "").split("?v=")[1] || "";
  function laadSpecs(id, klaar) {
    if (specCache.hasOwnProperty(id)) return klaar(specCache[id]);
    var x = new XMLHttpRequest();
    x.open("GET", "assets/data/specs/" + id + ".json" + (specVersie ? "?v=" + specVersie : ""));
    x.onload = function () {
      var d = null;
      if (x.status === 200)
        try {
          d = JSON.parse(x.responseText);
        } catch (e) {}
      specCache[id] = d;
      klaar(d);
    };
    x.onerror = function () {
      klaar(null);
    };
    x.send();
  }

  function bouw(card) {
    var merk = card.dataset.brand;
    var merkNaam = RT_MERKEN[merk] || "";
    var h3 = card.querySelector("h3");
    var naam = h3.firstChild ? h3.firstChild.textContent.trim() : h3.textContent.trim();
    var sub = h3.querySelector(".device-sub");
    var cta = card.querySelector(".device-cta");
    var model = cta ? cta.dataset.model : merkNaam + " " + naam;
    detail.innerHTML = "";

    // kruimelpad en terug
    var crumb = el("nav", "v2-crumb td-crumb");
    crumb.setAttribute("aria-label", "Kruimelpad");
    var a1 = el("a", null, "Toestellen");
    a1.href = "#toestellen";
    var a2 = el("a", null, merkNaam);
    a2.href = "#toestellen-lijst";
    a2.dataset.merk = merk;
    a2.setAttribute("data-houd", "");
    crumb.appendChild(a1);
    crumb.appendChild(document.createTextNode(" › "));
    crumb.appendChild(a2);
    crumb.appendChild(document.createTextNode(" › "));
    crumb.appendChild(el("b", null, naam));
    detail.appendChild(crumb);

    // bovenaan: foto en de belangrijkste info
    var top = el("div", "td-top");
    var media = el("div", "td-media");
    var foto = card.querySelector(".device-photo").cloneNode(true);
    var img = foto.querySelector("img");
    if (img) {
      img.removeAttribute("loading");
      img.alt = merkNaam + " " + naam;
    }
    media.appendChild(foto);
    // "Kleur" bij de kleurbolletjes, zodat duidelijk is wat ze doen
    var bolletjes = foto.querySelector(".color-swatches");
    if (bolletjes) bolletjes.insertBefore(el("span", "kleur-lbl", "Kleur"), bolletjes.firstChild);
    // fotoreeks (klep open, zijkant, buitenunit ...), inzoomen en de merkvideo (js/toestel-media.js)
    galerij(media, foto, img, model, merkNaam + " " + naam, card.dataset.mediaVan);
    top.appendChild(media);

    var info = el("div", "td-info");
    info.appendChild(el("div", "device-brand", merkNaam + " · " + card.querySelector(".device-brand").textContent.replace(/^Airco · /, "")));
    // een woord met een koppelteken ("4-weg", "FTXF-F") niet over twee regels
    var h1 = el("h1");
    naam.split(" ").forEach(function (w, i) {
      if (i) h1.appendChild(document.createTextNode(" "));
      if (w.indexOf("-") > 0) h1.appendChild(el("span", "nw", w));
      else h1.appendChild(document.createTextNode(w));
    });
    if (sub) h1.appendChild(el("span", "device-sub", " " + rtGewoon(sub.textContent)));
    info.appendChild(h1);
    var groep = rtGroep(card.dataset.type);
    var tags = el("div", "td-tags");
    tags.appendChild(el("span", "td-tag-" + groep, groep === "split" && !heeft(card, "single") ? "Binnenunit" : BADGES[groep]));
    if (card.dataset.type !== "buiten") tags.appendChild(el("span", null, TYPES[card.dataset.type] || ""));
    // geen "single-split" of "multi-split" meer als label (Rim, 10-12-2026: te technisch); de zin eronder zegt het in gewone taal
    info.appendChild(tags);
    var wie = voorWie(card);
    if (wie) info.appendChild(el("p", "td-wie", wie));
    var kwGroot = kwBlok(card, true);
    info.appendChild(el("p", "td-desc", card.querySelector(".device-desc").textContent));
    var keys = el("div", "td-keys");
    kernen(card, !!kwGroot).forEach(function (t) {
      keys.appendChild(el("span", null, t));
    });
    if (keys.children.length) info.appendChild(keys);
    // Het vermogen kiezen en daarna de knoppen: kiezen, offerte vragen (Rim, 24-10-2026: de maten
    // waren geen knoppen). Geen richtprijs meer (Rim, 6-11-2026).
    var kwKnoppen = kwGroot ? kwGroot.querySelectorAll(".kw-maten button") : [];
    var kwUitleg = el("p", "kw-uitleg");
    if (kwKnoppen.length) kwGroot.appendChild(kwUitleg);
    if (kwGroot) info.appendChild(kwGroot);
    var acts = el("div", "td-acts");
    var offerte = el("button", "btn btn-gold", "Offerte voor dit model ");
    offerte.type = "button";
    offerte.appendChild(el("span", "ar", "→"));
    offerte.addEventListener("click", function () {
      window.rtGoToOffer("nieuw", metKeuze());
    });
    var bel = el("a", "btn v3-btn-line", "Bel Rim");
    bel.href = "tel:+32491113313";
    // WhatsApp met het toestel al in het bericht
    window.rtHuidigToestel = model;
    var wa = el("a", "btn v3-btn-line", "Vraag via WhatsApp");
    wa.href = window.rtWhatsAppToestel ? window.rtWhatsAppToestel(model) : "https://wa.me/32491113313";
    wa.target = "_blank";
    wa.rel = "noopener";
    // en e-mail, ook met het toestel al ingevuld
    var mail = el("a", "btn v3-btn-line", "Stuur een e-mail");
    mail.href = window.rtMailToestel ? window.rtMailToestel(model) : "mailto:reijnerstechnics@gmail.com";
    acts.appendChild(offerte);
    // Geen knop "Richtprijs berekenen" meer (Rim, 23-10-2026): wie hier klikt, wil de prijs van dit
    // toestel, niet de vragen van het prijsadvies.
    acts.appendChild(bel);
    acts.appendChild(wa);
    acts.appendChild(mail);
    info.appendChild(acts);
    // "Zie dit toestel in een woonkamer" (Rims keuze van 3-11-2026): enkel voor wandmodellen. Opent
    // js/woonkamer.js: de binnenunit op ware grootte aan de muur van een lichte, donkere of warme woonkamer.
    // Het stappenplan "Plan uw plaatsing" (js/zicht.js, window.rtZicht.open) staat geparkeerd tot december 2026.
    // (niet bij een nieuw wandmodel waar nog geen woonkamerfoto's van zijn: data-geen-kamer op de kaart)
    if (card.dataset.type === "wand" && !card.hasAttribute("data-geen-kamer")) {
      var kamer = el("button", "td-kamer", "");
      kamer.type = "button";
      kamer.addEventListener("click", function () {
        if (!window.rtWoonkamer) return;
        var sw = media.querySelector(".color-swatch.active");
        var kaartFoto = card.querySelector(".device-photo img");
        var kleuren = [];
        media.querySelectorAll(".color-swatch").forEach(function (s) {
          if (s.dataset.src) kleuren.push({ naam: s.getAttribute("aria-label") || "Kleur", src: s.dataset.src });
        });
        window.rtWoonkamer.open({
          model: model,
          binnen: (sw && sw.dataset.src) || (kaartFoto && kaartFoto.getAttribute("src")),
          kleuren: kleuren,
          // de offerte met kleur en vermogen, zoals de knop op de pagina zelf (grote controle 4-11-2026)
          offerte: function (kleurNaam) {
            var k = [kleurNaam || kleur, gekozen ? rtKwTekst(gekozen) + " kW" : ""].filter(Boolean);
            return k.length ? model + " (" + k.join(", ") + ")" : model;
          },
          // een kleur gekozen in het venster: ook op de pagina dat bolletje aanzetten (controle 5-11-2026)
          kiesKleur: function (src) {
            var doel = null;
            media.querySelectorAll(".color-swatch").forEach(function (s) {
              if (s.dataset.src === src) doel = s;
            });
            if (doel) doel.click();
          },
        });
      });
      kamer.innerHTML =
        '<span class="ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m3 15 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/></svg></span>' +
        "<span><b>Zie dit toestel in een woonkamer</b><small>Bekijk hoe de " +
        naam +
        " aan de muur hangt, in zes woonkamers, op ware grootte.</small></span>";
      // een pijl, zodat de kaart er ook uitziet als iets om op te tikken (controle 5-11-2026)
      var kamerGo = el("span", "td-kamer-go", "→");
      kamerGo.setAttribute("aria-hidden", "true");
      kamer.appendChild(kamerGo);
      info.appendChild(kamer);
    }
    info.appendChild(el("p", "td-note", "Gratis plaatsbezoek · Op werkdagen binnen 24\u00a0uur teruggebeld · U beslist pas na de offerte"));
    top.appendChild(info);
    detail.appendChild(top);

    // specificaties en meer uitleg
    var body = el("div", "td-body");
    var specs = el("div", "td-specs");
    // GEWONE TAAL (Rim, 10-12-2026: "een kind moet het begrijpen"): eerst het belangrijkste in gewone woorden,
    // de volledige technische gegevens blijven beschikbaar achter één tik.
    var kort = kortGezegd(card);
    if (kort) specs.appendChild(kort);
    var tech = el("details", "td-tech");
    var techKop = el("summary");
    techKop.appendChild(el("b", null, "Alle technische gegevens"));
    techKop.appendChild(el("small", null, "Voor wie het precies wil weten: afmetingen, geluid, verbruik ..."));
    tech.appendChild(techKop);
    var techIn = el("div", "td-tech-in");
    tech.appendChild(techIn);
    var dl = el("dl");
    card.querySelectorAll(".device-specs > div").forEach(function (row) {
      var s = row.querySelectorAll("span");
      if (s.length < 2) return;
      var dt = el("dt");
      var kop = s[0].cloneNode(true);
      if (kop.textContent.trim() === "Multi-split") {
        kop.textContent = "Meerdere kamers";
        if (kop.getAttribute("aria-label")) kop.setAttribute("aria-label", "Meerdere kamers: " + kop.getAttribute("data-tip"));
      }
      dt.appendChild(kop);
      dl.appendChild(dt);
      dl.appendChild(el("dd", null, rtGewoon(s[s.length - 1].textContent).replace(/(\d) (?=kW|m²|dB)/g, "$1\u00a0")));
    });
    techIn.appendChild(dl);
    if (dl.querySelector(".v4-tip")) techIn.appendChild(el("p", "td-note", "Bij een onderstreept woord staat een korte uitleg: tik of wijs erop."));
    specs.appendChild(tech);
    body.appendChild(specs);

    // ALLE GEGEVENS PER VERMOGEN (Rim, 10-12-2026: "neem alle specificaties over zoals ze bij de
    // groothandel staan"). Per toestel één bestand assets/data/specs/<slug>.json met elke uitvoering
    // (set of losse binnenunit, vermogen, kleur, 1- of 3-fase, typenaam en alle regels). Het bestand
    // laadt pas als de pagina van het toestel opent. Zie README, Gegevens van de leverancier.
    var tekenLev = null;
    if (window.RT_TYPEN && RT_TYPEN[card.dataset.slug]) {
      var lev = el("div", "td-lev");
      techIn.appendChild(lev);
      laadSpecs(card.dataset.slug, function (data) {
        if (!data || !data.v || !data.v.length) return;
        var getal = function (u) {
          return parseFloat(u.kw.replace(",", "."));
        };
        var kws = [];
        data.v.forEach(function (u) {
          if (kws.indexOf(getal(u)) === -1) kws.push(getal(u));
        });
        kws.sort(function (a, b) {
          return a - b;
        });
        var zonderBuiten = card.dataset.type === "monoblock" || card.dataset.type === "mobiel";
        // geen enkele uitvoering met gegevens (controle van 10-12-2026): een leeg blok helpt de klant niet
        if (
          !data.v.some(function (u) {
            return u.r.length;
          })
        ) {
          lev.hidden = true;
          return;
        }
        lev.appendChild(el("h2", null, kws.length > 1 ? "Alle gegevens per maat" : "Alle gegevens"));
        var knoppen = el("div", "td-lev-kw");
        if (kws.length > 1) {
          knoppen.setAttribute("role", "group");
          knoppen.setAttribute("aria-label", "Toon de gegevens van een vermogen");
          kws.forEach(function (n) {
            var b = el("button", null, rtKwTekst(n) + " kW");
            b.type = "button";
            b.dataset.kw = n;
            b.addEventListener("click", function () {
              levKw = n;
              // hetzelfde vermogen is meteen ook bovenaan gekozen (offerte, WhatsApp en e-mail)
              if (kwKnoppen.length) {
                kwPerToestel[card.dataset.slug] = n;
                kiesKw(n);
              } else tekenLev();
            });
            knoppen.appendChild(b);
          });
          lev.appendChild(knoppen);
        }
        var keuze = el("label", "td-lev-uitv");
        keuze.appendChild(el("span", null, "Uitvoering"));
        var sel = el("select");
        keuze.appendChild(sel);
        lev.appendChild(keuze);
        var typeP = el("p", "td-lev-type");
        lev.appendChild(typeP);
        var dl2 = el("dl");
        lev.appendChild(dl2);
        var leeg = el("p", "td-lev-leeg", "Van deze uitvoering staat er geen technische fiche bij de leverancier. Rim bezorgt u de gegevens bij de offerte.");
        lev.appendChild(leeg);
        lev.appendChild(el("p", "td-note", "Gegevens volgens de leverancier" + (data.datum ? ", stand " + data.datum : "") + ". Wijzigingen door de fabrikant zijn mogelijk."));
        var levKw = null;
        var uitvKeuze = {}; // de uitvoering die de bezoeker zelf koos, per vermogen
        // de kleur op de site ("zwart") naast de naam bij de leverancier ("onyx black")
        function kleurWoord(s) {
          s = (s || "").toLowerCase();
          if (/zwart[- ]?wit|black[- ]?white/.test(s)) return "zwartwit";
          if (/parel|pearl/.test(s)) return "parelwit";
          if (/robijn|ruby|rood|red/.test(s)) return "rood";
          if (/hout|wood/.test(s)) return "hout";
          if (/titan/.test(s)) return "titanium";
          if (/zilver|silver/.test(s)) return "zilver";
          if (/zwart|black/.test(s)) return "zwart";
          if (/wit|white/.test(s)) return "wit";
          return s.replace(/[^a-z]/g, "");
        }
        // in de keuzelijst dezelfde namen als bij de kleurbolletjes
        var KLEUR_NL = { "natural white": "wit", "pearl white": "parelwit", "onyx black": "zwart", "ruby red": "robijnrood" };
        function naamUitv(u, fases, metType) {
          var d = [zonderBuiten ? "Toestel" : u.rol === "set" ? "Set met buitenunit" : "Losse binnenunit (meerdere kamers op één buitenunit)"];
          if (u.kleur) d.push(KLEUR_NL[u.kleur] || u.kleur);
          if (u.f3) d.push("3-fase");
          else if (fases) d.push("1-fase");
          if (metType && u.type) d.push(u.type);
          return d.join(" · ");
        }
        tekenLev = function (nieuweKleur) {
          if (nieuweKleur === true) uitvKeuze = {}; // een kleur aangetikt: die telt weer, ook na een eigen keuze in de lijst
          var n = gekozen !== null && kws.indexOf(gekozen) !== -1 ? gekozen : levKw !== null ? levKw : kws[0];
          levKw = n;
          Array.prototype.forEach.call(knoppen.children, function (b) {
            b.setAttribute("aria-pressed", parseFloat(b.dataset.kw) === n ? "true" : "false");
          });
          var lijst = data.v
            .filter(function (u) {
              return getal(u) === n;
            })
            .sort(function (a, b) {
              return (a.rol === "set" ? 0 : 1) - (b.rol === "set" ? 0 : 1) || (a.f3 ? 1 : 0) - (b.f3 ? 1 : 0);
            });
          var fases =
            lijst.some(function (u) {
              return u.f3;
            }) &&
            lijst.some(function (u) {
              return !u.f3;
            });
          sel.innerHTML = "";
          lijst.forEach(function (u, i) {
            var o = el("option", null, naamUitv(u, fases, true));
            o.value = i;
            sel.appendChild(o);
          });
          keuze.hidden = lijst.length < 2;
          // welke uitvoering: wat de bezoeker koos, anders de gekozen kleur, anders de eerste met gegevens
          var k = uitvKeuze.hasOwnProperty(n) ? uitvKeuze[n] : -1;
          // de kleur van het actieve bolletje (ook het eerste); bij gelijke kleur de uitvoering met de meeste gegevens
          var bol = media.querySelector(".color-swatch.active");
          var mijn = kleurWoord(kleur || (bol ? (bol.getAttribute("aria-label") || "").replace(/\s*\(.*\)/, "") : ""));
          if (k < 0 && mijn) {
            var meeste = -1;
            lijst.forEach(function (u, i) {
              if (kleurWoord(u.kleur) === mijn && u.r.length > meeste) {
                meeste = u.r.length;
                k = i;
              }
            });
          }
          if (k < 0)
            lijst.forEach(function (u, i) {
              if (k < 0 && u.r.length) k = i;
            });
          if (k < 0) k = 0;
          sel.value = k;
          var u = lijst[k];
          typeP.textContent = naamUitv(u, fases, false);
          if (u.type) {
            typeP.appendChild(document.createTextNode(" · type "));
            typeP.appendChild(el("b", null, u.type));
          }
          dl2.innerHTML = "";
          u.r.forEach(function (r) {
            dl2.appendChild(el("dt", null, rtRegelNaam(r[0])));
            dl2.appendChild(el("dd", null, rtWaarde(r[1])));
          });
          dl2.hidden = !u.r.length;
          leeg.hidden = !!u.r.length;
        };
        sel.addEventListener("change", function () {
          uitvKeuze[levKw] = parseInt(sel.value, 10);
          tekenLev();
        });
        tekenLev();
      });
    }

    var side = el("div", "td-side");
    var kw = vermogenTabel(card, model);
    if (kw) side.appendChild(kw);
    var weet = el("div", "td-box");
    weet.appendChild(el("h3", null, "Goed om te weten"));
    if (UITLEG[card.dataset.type]) weet.appendChild(el("p", null, UITLEG[card.dataset.type]));
    if (heeft(card, "single") && heeft(card, "multi"))
      weet.appendChild(
        el(
          "p",
          null,
          "Dit toestel kan op twee manieren: voor één kamer, met een eigen buitenunit, of samen met andere kamers op één gedeelde buitenunit. Wat het best past, hangt af van het aantal kamers en waar de buitenunit kan komen. Rim bekijkt dat met u."
        )
      );
    side.appendChild(weet);
    body.appendChild(side);
    detail.appendChild(body);

    // Een vermogen kiezen: de knop wordt donker, de rij in de tabel past
    // zich aan, en het vermogen gaat mee in de offerte, WhatsApp en e-mail. Een kleur die de
    // bezoeker koos, gaat ook mee. Nog eens op hetzelfde vermogen tikken zet de keuze af.
    var gekozen = null;
    var kleur = "";
    function metKeuze() {
      var keuze = [kleur, gekozen ? rtKwTekst(gekozen) + " kW" : ""].filter(Boolean);
      return keuze.length ? model + " (" + keuze.join(", ") + ")" : model;
    }
    function werkBij() {
      window.rtHuidigToestel = metKeuze();
      if (window.rtWhatsAppToestel) wa.href = window.rtWhatsAppToestel(metKeuze());
      if (window.rtMailToestel) mail.href = window.rtMailToestel(metKeuze());
    }
    function kiesKw(n) {
      gekozen = n;
      Array.prototype.forEach.call(kwKnoppen, function (b) {
        b.setAttribute("aria-pressed", parseFloat(b.dataset.kw) === n ? "true" : "false");
      });
      kwUitleg.textContent = kwZin(card, n);
      var kwGekozen = detail.querySelector(".device-kw-groot .kw-kop b");
      if (kwGekozen) {
        kwGekozen.textContent = "";
        if (n == null) kwGekozen.appendChild(el("em", null, detail.querySelector(".device-kw-groot.kw-kamer") ? "" : "kies hieronder"));
        else kwGekozen.textContent = rtKwTekst(n) + " kW";
      }
      if (tekenLev) tekenLev();
      detail.querySelectorAll(".td-kw tr[data-kw]").forEach(function (tr) {
        tr.classList.toggle("on", parseFloat(tr.dataset.kw) === n);
      });
      werkBij();
    }
    // De kleur: de eerste kleurknop hoort bij de standaardfoto. Telt mee als de bezoeker een
    // kleur aantikt (hier of al op de kaart in de lijst), bv. "Daikin Emura (zwart, 3,5 kW)".
    var kleuren = media.querySelectorAll(".color-swatch");
    function kleurNaam(sw) {
      return (sw.getAttribute("aria-label") || "").replace(/\s*\(.*\)/, "").toLowerCase();
    }
    Array.prototype.forEach.call(kleuren, function (sw) {
      sw.addEventListener("click", function () {
        kleur = kleurNaam(sw);
        werkBij();
        if (tekenLev) tekenLev(true);
      });
    });
    var actieveKleur = media.querySelector(".color-swatch.active");
    if (actieveKleur && actieveKleur !== kleuren[0]) kleur = kleurNaam(actieveKleur);
    werkBij();
    if (kwKnoppen.length) {
      Array.prototype.forEach.call(kwKnoppen, function (b) {
        b.addEventListener("click", function () {
          var n = parseFloat(b.dataset.kw);
          kwPerToestel[card.dataset.slug] = n === gekozen ? null : n;
          kiesKw(kwPerToestel[card.dataset.slug]);
        });
      });
      kiesKw(startKw(card.dataset.slug, rtKw(card, true).maten));
    }

    // andere toestellen van hetzelfde merk
    var andere = cards.filter(function (c) {
      return c !== card && c.dataset.brand === merk;
    });
    var zelfde = andere.filter(function (c) {
      return c.dataset.type === card.dataset.type;
    });
    var rest = andere.filter(function (c) {
      return c.dataset.type !== card.dataset.type;
    });
    var toon = zelfde.concat(rest).slice(0, 3);
    if (toon.length) {
      var meer = el("div", "td-meer");
      meer.appendChild(el("h2", null, "Meer van " + merkNaam));
      var grid = el("div", "td-meer-grid");
      toon.forEach(function (c) {
        var a = el("a", "td-mini");
        a.href = "#toestel-" + c.dataset.slug;
        var fi = c.querySelector(".device-photo img");
        if (fi) {
          var i = el("img");
          i.src = fi.getAttribute("src");
          i.alt = "";
          i.loading = "lazy";
          a.appendChild(i);
        }
        var ch3 = c.querySelector("h3");
        a.appendChild(el("b", null, ch3.firstChild ? ch3.firstChild.textContent.trim() : ch3.textContent.trim()));
        a.appendChild(el("span", null, kernen(c).join(" · ")));
        grid.appendChild(a);
      });
      meer.appendChild(grid);
      var alle = el("a", "td-alle", "Alle toestellen van " + merkNaam + " ");
      alle.href = "#toestellen-lijst";
      alle.dataset.merk = merk;
      alle.appendChild(el("span", "ar", "→"));
      meer.appendChild(alle);
      detail.appendChild(meer);
    }
  }

  // kleurknoppen op de detailpagina
  detail.addEventListener("click", function (e) {
    var sw = e.target.closest(".color-swatch");
    if (!sw) return;
    e.preventDefault();
    var img = detail.querySelector(".td-media img");
    if (img) img.setAttribute("src", sw.dataset.src);
    detail.querySelectorAll(".color-swatch").forEach(function (s) {
      s.classList.toggle("active", s === sw);
    });
  });

  // De navigatie (bovenaan dit bestand) vraagt via deze functie of een
  // #toestel-... link bestaat, en laat de detailpagina dan opbouwen.
  // Toestellen die op 10-12-2026 een andere naam kregen (de zakelijke reeksen staan nu apart,
  // zoals bij de groothandel): een oud adres opent de nieuwe pagina.
  var OUDE_NAMEN = {
    "LG Cassette 4-weg CT- en UT-serie": "LG Cassette 4-weg Compact",
    "LG Kanaalunit CL / CM / UM / UB": "LG Kanaalunit low static",
    "LG Plafondmodel UV-serie": "LG Plafondmodel Standaard",
    "Mitsubishi Electric Cassette 4-weg SLZ-M / PLA-M": "Mitsubishi Electric Cassette 4-weg SLZ-M",
    "Mitsubishi Electric Kanaalunit SEZ-M / PEAD-M": "Mitsubishi Electric Kanaalunit SEZ-M",
    "MHI Cassette 4-weg FDTC / FDT": "MHI Cassette 4-weg FDTC Hyper Inverter",
    "MHI Kanaalunit Premium / FDUM / FDU": "MHI Kanaalunit Premium",
    "MHI Plafondmodel FDE": "MHI Plafondmodel FDE Hyper Inverter",
    "Toshiba Cassette 4-weg": "Toshiba Cassette Standaard Digital Inverter",
    "Toshiba Kanaalunit": "Toshiba Kanaalunit Standaard Digital Inverter",
    "LG Standard Plus Smart Inverter Multi · PM05SP / PM15SP": "LG Standard Plus Smart Inverter Multi · PM15SP",
    // niet meer bij de leverancier (Rim, 10-12-2026): een oud adres opent de LG Standard Plus
    "LG Standard 2 MS07ET multi-split binnenunit": "LG Standard Plus DualCool Special P · PZ-serie",
  };
  var oudAdres = {};
  Object.keys(OUDE_NAMEN).forEach(function (oud) {
    if (!bySlug[slug(oud)] && bySlug[slug(OUDE_NAMEN[oud])]) oudAdres[slug(oud)] = slug(OUDE_NAMEN[oud]);
  });
  window.rtToestelInfo = function (id) {
    if (oudAdres[id]) id = oudAdres[id];
    var card = bySlug[id];
    if (!card) return null;
    bouw(card);
    return { page: "toestel", scrollTo: null, hash: "toestel-" + id };
  };

  // rechtstreeks openen of vernieuwen op een #toestel-... adres
  var h = location.hash.replace("#", "");
  if (h.indexOf("toestel-") === 0 && window.goToPage) {
    if (window.rtToestelInfo(h.slice(8))) window.goToPage("toestel", true, h);
    // een adres van een toestel dat niet (meer) bestaat: de pagina Toestellen in plaats van Home (controle 14-12-2026)
    else window.goToPage("toestellen", true, "toestellen");
  }
})();

// =====================================================================
// HOME: ZOEKBALK
// Bovenaan de homepagina. Terwijl de bezoeker typt, verschijnen de best
// passende toestellen (klik = detailpagina van dat toestel). Enter of de
// knop "Zoeken" toont alle resultaten in de lijst op de pagina Toestellen.
// Het zoeken zelf gebeurt in het blok TOESTELLEN: MERK, CATEGORIE EN ZOEKEN.
// =====================================================================
(function () {
  var form = document.getElementById("hz");
  var input = document.getElementById("hz-input");
  var box = document.getElementById("hz-list");
  if (!form || !input || !box || !window.rtZoek) return;
  var MAX = 5;
  var items = [];
  var actief = -1;
  var wacht = null;
  // op een smalle gsm past de volledige tekst niet in het veld
  if (window.matchMedia && window.matchMedia("(max-width: 480px)").matches) input.placeholder = "Zoek een airco of merk";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function naam(card) {
    var cta = card.querySelector(".device-cta");
    return cta && cta.dataset.model ? cta.dataset.model : card.querySelector("h3").textContent.trim();
  }
  // bv. "Wandmodel · 2,0 - 7,1 kW"
  function uitleg(card) {
    var soort = (card.querySelector(".device-brand") || {}).textContent || "";
    soort = soort.replace(/^Airco · /, "");
    soort = soort.charAt(0).toUpperCase() + soort.slice(1);
    // gewone taal (Rim, 10-12-2026): de grootte van de kamer in plaats van het vermogen in kW
    var kw = card.dataset.kwTekst;
    var k = rtKw(card);
    if (k && ["buiten", "monoblock", "mobiel"].indexOf(card.dataset.type) === -1) kw = "tot ongeveer " + Math.round(k.max / 0.09) + "\u00a0m\u00b2";
    return kw ? soort + " · " + kw : soort;
  }

  // via de gewone navigatie naar een adres (#toestel-..., #toestellen-lijst)
  function ga(adres) {
    var a = document.createElement("a");
    a.href = adres;
    a.hidden = true;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  // De resultaten tonen vanaf het zoekveld op Toestellen: zo ziet de bezoeker ook zijn zoekterm.
  function naarResultaten(q) {
    sluit();
    input.blur();
    window.rtToonZoek(q || "");
    ga(q ? "#zoek-toestellen" : "#toestellen");
  }

  function sluit() {
    box.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    actief = -1;
  }
  function markeer() {
    items.forEach(function (a, i) {
      a.classList.toggle("on", i === actief);
      a.setAttribute("aria-selected", i === actief ? "true" : "false");
    });
    if (actief >= 0) input.setAttribute("aria-activedescendant", items[actief].id);
    else input.removeAttribute("aria-activedescendant");
  }

  function toon() {
    var q = input.value.trim();
    box.innerHTML = "";
    items = [];
    actief = -1;
    if (q.length < 2) return sluit();
    var gevonden = window.rtZoek(q);
    gevonden.slice(0, MAX).forEach(function (card, i) {
      var a = el("a", "hz-item");
      a.href = "#toestel-" + card.dataset.slug;
      a.id = "hz-optie-" + i;
      a.setAttribute("role", "option");
      a.setAttribute("aria-selected", "false");
      var foto = card.querySelector(".device-photo img");
      if (foto) {
        var img = el("img");
        img.src = foto.getAttribute("src");
        img.alt = "";
        a.appendChild(img);
      }
      var tx = el("span", "hz-tx");
      tx.appendChild(el("b", null, rtNaam(naam(card))));
      tx.appendChild(el("small", null, uitleg(card)));
      a.appendChild(tx);
      box.appendChild(a);
      items.push(a);
    });
    if (gevonden.length > MAX) {
      var alle = el("a", "hz-alle", "Bekijk alle " + gevonden.length + " resultaten ");
      alle.href = "#zoek-toestellen";
      alle.appendChild(el("span", "ar", "→"));
      box.appendChild(alle);
    } else if (!gevonden.length) {
      var geen = el("div", "hz-geen", "Geen toestel gevonden voor “" + q + "”. ");
      var merken = el("a", null, "Bekijk alle merken");
      merken.href = "#toestellen";
      merken.addEventListener("click", function () {
        window.rtToonZoek("");
      });
      geen.appendChild(merken);
      // Rim onderhoudt en herstelt ook andere merken (zijn antwoord van 24-10-2026).
      // Twee links, zodat het formulier meteen de juiste dienst kiest.
      var ander = el("p", "hz-geen-ook", "Onderhoud of herstelling van een ander merk, zoals Samsung of Fujitsu? Ook dat doet Rim: ");
      [["onderhoud", "onderhoud aanvragen"], ["herstelling", "herstelling aanvragen"]].forEach(function (d, i) {
        var vraag = el("a", null, d[1]);
        vraag.href = "#calculator";
        vraag.addEventListener("click", function (e) {
          e.preventDefault();
          input.blur();
          window.rtGoToOffer(d[0]);
        });
        if (i) ander.appendChild(document.createTextNode(" of "));
        ander.appendChild(vraag);
      });
      ander.appendChild(document.createTextNode("."));
      geen.appendChild(ander);
      box.appendChild(geen);
    }
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  input.addEventListener("input", function () {
    clearTimeout(wacht);
    wacht = setTimeout(toon, 120);
  });
  input.addEventListener("focus", function () {
    // gsm: de zoekbalk bovenaan zetten, zodat de suggesties boven het toetsenbord staan
    if (window.innerWidth <= 640) {
      var y = form.getBoundingClientRect().top + window.scrollY - 90;
      if (Math.abs(window.scrollY - y) > 30) window.scrollTo({ top: y, behavior: "smooth" });
    }
    if (input.value.trim().length >= 2) toon();
  });
  input.addEventListener("keydown", function (e) {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !box.hidden && items.length) {
      e.preventDefault();
      var n = items.length;
      actief = e.key === "ArrowDown" ? (actief + 1) % n : actief <= 0 ? n - 1 : actief - 1;
      markeer();
    } else if (e.key === "Escape" && !box.hidden) {
      e.preventDefault();
      sluit();
    }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (actief >= 0 && items[actief]) items[actief].click();
    else naarResultaten(input.value.trim());
  });

  // klik in de lijst: een toestel opent zijn detailpagina, "alle resultaten" de lijst
  box.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    if (a.classList.contains("hz-alle")) window.rtToonZoek(input.value.trim());
    sluit();
  });
  // voorbeelden onder de zoekbalk
  form.querySelectorAll("[data-q]").forEach(function (b) {
    b.addEventListener("click", function () {
      input.value = b.dataset.q;
      naarResultaten(b.dataset.q);
    });
  });
  // sluiten bij een klik of tik ernaast, of als de focus de zoekbalk verlaat
  document.addEventListener("click", function (e) {
    if (!form.contains(e.target)) sluit();
  });
  form.addEventListener("focusout", function () {
    setTimeout(function () {
      if (!form.contains(document.activeElement)) sluit();
    }, 200);
  });
})();

// =====================================================================
// NEXT LEVEL v3: zachte animaties
//  - blokken met class "rv" schuiven zacht in beeld bij het scrollen
//  - cijfers met data-count tellen op (24 uur, 70 foto's)
//  - "Zo werkt het": de stap die in beeld is, licht op
// Wie in zijn toestel "minder beweging" heeft ingesteld, krijgt alles
// meteen zonder animatie te zien.
// =====================================================================
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("v3-anim");

  var rvObs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          rvObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".rv").forEach(function (el) {
    rvObs.observe(el);
  });

  // De cijfers staan er meteen: een optellende teller toont even "0 merken" (en oogt als een
  // standaard AI-site), dus geen animatie meer (klantenblik, 26-10-2026).
  function countUp(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (end) el.textContent = end;
  }
  var cObs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          countUp(e.target);
          cObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll("[data-count]").forEach(function (el) {
    cObs.observe(el);
  });

  var cards = document.querySelectorAll(".v3-scard");
  var prog = document.querySelectorAll(".v3-prog > div");
  if (cards.length) {
    var sObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var n = e.target.getAttribute("data-step");
          cards.forEach(function (c) {
            c.classList.toggle("on", c === e.target);
          });
          prog.forEach(function (p, i) {
            p.classList.toggle("on", String(i) === n);
          });
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    cards.forEach(function (c) {
      sObs.observe(c);
    });
  }
})();

// =====================================================================
// LEVEND v4: seizoen (koelen/verwarmen), meebewegende lagen, reislijn,
// lichtvlek op kaarten, mini-balk, hulpkaarten en uitleg bij toestellen,
// filterknop op de gsm, foto's groot bekijken, bedankmoment contact.
// Alles is licht en respecteert "minder beweging" op het toestel.
// =====================================================================
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var body = document.body;

  // ---------- seizoen: van mei tot september koelen, anders verwarmen ----------
  var month = new Date().getMonth();
  var mode = month >= 4 && month <= 8 ? "cool" : "warm";
  // de zin onder de kop (Rims keuze van 8-11-2026, vraag 104): in beide seizoenen dezelfde, zonder reclameklank
  var SUB = {
    cool: "Voor een nieuwe airco, onderhoud of een herstelling. Op werkdagen belt Rim u binnen 24\u00a0uur zelf terug en bespreekt hij wat bij uw woning past.",
    warm: "Voor een nieuwe airco, onderhoud of een herstelling. Op werkdagen belt Rim u binnen 24\u00a0uur zelf terug en bespreekt hij wat bij uw woning past.",
  };
  var tempEl = document.getElementById("v4-temp");
  var lblEl = document.getElementById("v4-thlbl");
  var subEl = document.getElementById("v4-sub");
  var tVal = 21,
    tAnim = 0;
  function showTemp(v) {
    // tijdens het lopen met een cijfer na de komma, op het einde een rond getal (16° of 30°)
    var r = Math.round(v * 10) / 10;
    if (tempEl) tempEl.textContent = (r % 1 ? r.toFixed(1).replace(".", ",") : String(r)) + "°";
  }
  function animTemp(from, to) {
    cancelAnimationFrame(tAnim);
    if (reduce || !tempEl) {
      tVal = to;
      showTemp(to);
      return;
    }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1800);
      tVal = from + (to - from) * (1 - Math.pow(1 - p, 3));
      showTemp(tVal);
      if (p < 1) tAnim = requestAnimationFrame(step);
    }
    tAnim = requestAnimationFrame(step);
  }
  function setMode(next, first) {
    mode = next;
    body.classList.toggle("rt-warm", mode === "warm");
    body.classList.toggle("rt-cool", mode === "cool");
    // de wisselende foto's bovenaan kiezen hun reeks (warme of koele foto's) mee
    document.dispatchEvent(new CustomEvent("rt-seizoen", { detail: mode }));
    document.querySelectorAll(".v4-mode button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-m") === mode ? "true" : "false");
    });
    if (lblEl) lblEl.textContent = mode === "warm" ? "Verwarmen tot" : "Koelen vanaf";
    // de toestellen zijn instelbaar van 16 tot 30 graden (Rim, 6-11-2026): koelen loopt naar 16, verwarmen naar 30
    var target = mode === "warm" ? 30 : 16;
    animTemp(first ? (mode === "warm" ? 21 : 24) : tVal, target);
    if (subEl) {
      subEl.classList.add("out");
      setTimeout(
        function () {
          subEl.textContent = SUB[mode];
          subEl.classList.remove("out");
        },
        first ? 0 : 280
      );
    }
  }
  document.querySelectorAll(".v4-mode button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-m") !== mode) setMode(b.getAttribute("data-m"));
    });
  });
  setMode(mode, true);

  // ---------- lagen in de kop bewegen mee met de muis ----------
  var vis = document.getElementById("v4-visual");
  if (vis && fine && !reduce) {
    var hero = vis.closest("section");
    var layers = [
      [".v3-frame", 6],
      [".v3-main-ph", 10],
      [".v4-thermo", 20],
      [".v3-sub-ph", 24],
      [".v3-glass.g1", 28],
      [".v3-glass.g2", 18],
    ]
      .map(function (l) {
        return [vis.querySelector(l[0]), l[1]];
      })
      .filter(function (l) {
        return l[0];
      });
    hero.addEventListener("mousemove", function (e) {
      var r = vis.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) / r.width;
      var y = (e.clientY - r.top - r.height / 2) / r.height;
      layers.forEach(function (l) {
        l[0].style.translate = (-x * l[1]).toFixed(1) + "px " + (-y * l[1]).toFixed(1) + "px";
      });
    });
    hero.addEventListener("mouseleave", function () {
      layers.forEach(function (l) {
        l[0].style.translate = "";
      });
    });
  }

  // ---------- reislijn: de gouden lijn groeit mee bij het scrollen ----------
  var tracks = document.querySelectorAll(".v4-track");
  function drawTracks() {
    var vh = window.innerHeight;
    tracks.forEach(function (track) {
      if (!track.offsetParent) return;
      var fill = track.querySelector(".v4-fill");
      var stops = track.querySelectorAll(".v4-stop");
      var r = track.getBoundingClientRect();
      var len = r.height - 20;
      var prog = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.62 - r.top) / len));
      fill.style.height = prog * len + "px";
      var lineY = r.top + 10 + prog * len;
      stops.forEach(function (st) {
        var sr = st.getBoundingClientRect();
        st.classList.toggle("on", lineY >= sr.top + sr.height * 0.3 && lineY <= sr.bottom + 14);
        st.classList.toggle("past", lineY > sr.bottom + 14);
      });
    });
  }

  // ---------- mini-balk (laptop): na de kop, niet bij het formulier of onderaan ----------
  var mini = document.getElementById("v4-mini");
  function inView(el) {
    if (!el || !el.offsetParent) return false;
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }
  function updateMini() {
    if (!mini) return;
    var first = document.querySelector("section.page-active");
    var past = first && first.getBoundingClientRect().bottom < 60;
    var busy =
      inView(document.getElementById("calculator")) ||
      inView(document.querySelector("section.page-active #lead-form")) ||
      inView(document.querySelector("section.v2-bandsec.page-active")) ||
      inView(document.querySelector("footer"));
    // niet op Toestellen en de toestelpagina's: daar hangt de balk over de kaarten en de knoppen
    var pagina = first ? first.dataset.page : "";
    var show = !!past && !busy && pagina !== "toestellen" && pagina !== "toestel";
    mini.classList.toggle("show", show);
    mini.setAttribute("aria-hidden", show ? "false" : "true");
    var a = mini.querySelector("a");
    if (a) a.tabIndex = show ? 0 : -1;
    // gsm: geen gouden knop "Offerte aanvragen" in de balk onderaan zolang er een formulier in beeld is
    var formulier =
      inView(document.getElementById("calculator")) ||
      inView(document.querySelector("section.page-active #lead-form")) ||
      inView(document.querySelector("section.page-active .pc-vs-lead"));
    document.body.classList.toggle("rt-form-in-beeld", !!formulier);
  }
  // gsm: tijdens het typen de hele balk onderaan weg (ze schuift anders boven het toetsenbord over het veld)
  document.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches("input, textarea, select")) document.body.classList.add("rt-typt");
  });
  document.addEventListener("focusout", function (e) {
    if (e.target.matches && e.target.matches("input, textarea, select")) document.body.classList.remove("rt-typt");
  });
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      drawTracks();
      updateMini();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("hashchange", onScroll);
  window.addEventListener("popstate", onScroll);
  document.addEventListener("click", function () {
    setTimeout(onScroll, 60);
  });
  onScroll();

  // ---------- lichtvlek waar de muis komt ----------
  if (fine) {
    document.querySelectorAll(".v3-tile:not(.big), .service, .device-card, .v4-ctile, .v4-stop").forEach(function (el) {
      el.classList.add("v4-glow");
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });
  }

  // ---------- toestellen: hulpkaart, uitleg bij termen, filterknop op de gsm ----------
  document.querySelectorAll(".brand-block").forEach(function (blk) {
    var grid = blk.querySelector(".devices");
    if (!grid || !grid.querySelector(".device-card")) return; // ook in een klein blok (zakelijk, zonder buitenunit): controle 14-12-2026
    var help = document.createElement("div");
    help.className = "v4-help";
    help.innerHTML =
      '<span class="v3-avatar"><img src="assets/img/rim-reijners.webp" alt="Rim Reijners"></span><h3>Twijfelt u tussen modellen?</h3><p>Rim helpt u kiezen tijdens het gratis plaatsbezoek. Hij kijkt naar uw ruimte, uw isolatie en waar het toestel kan hangen.</p>' +
      '<a class="btn btn-gold btn-sm" href="#calculator" data-start-dienst="nieuw">Offerte aanvragen <span class="ar">&rarr;</span></a>';
    grid.appendChild(help);
    help.querySelector("a").addEventListener("click", function (e) {
      e.preventDefault();
      window.rtGoToOffer("nieuw", "");
    });
  });
  // de hulpkaart maar één keer tonen (bij "alle merken" stond ze zes keer); render() in het
  // blok TOESTELLEN houdt dat bij als de bezoeker een merk kiest
  var helpkaarten = document.querySelectorAll(".v4-help");
  helpkaarten.forEach(function (h, i) {
    h.hidden = i !== helpkaarten.length - 1;
  });
  var TIPS = {
    "SEER / SCOP": "Hoe zuinig het toestel is over een heel seizoen: SEER bij koelen, SCOP bij verwarmen. Hoe hoger, hoe zuiniger.",
    "EER / COP": "Hoe zuinig het toestel is op één moment: EER bij koelen, COP bij verwarmen. Hoe hoger, hoe zuiniger.",
    Energielabel: "Van A+++ (zuinigst) naar lager, apart voor koelen en verwarmen.",
    "Geluidsniveau binnen": "In dB(A). Fluisteren is ongeveer 30 dB(A); de stilste binnenunits op deze site draaien vanaf ongeveer 18 dB(A).",
    "Geluidsniveau buiten": "In dB(A), gemeten aan de buitenunit.",
    // overal dezelfde volgorde (controle 5-11-2026, punt 22)
    Afmetingen: "Breedte × hoogte × diepte, in millimeter.",
    "Afmetingen binnenunit": "Breedte × hoogte × diepte, in millimeter.",
    "Afmetingen buitenunit": "Breedte × hoogte × diepte, in millimeter.",
    Koudemiddel: "Het gas in het toestel waarmee het koelt en verwarmt. R32 is het gangbare koudemiddel in nieuwe toestellen.",
    Koelvermogen: "Hoe sterk het toestel koelt, in kW. Hoe groter de kamer, hoe meer kW u nodig hebt (ongeveer 1 kW per 10 m\u00b2).",
    Verwarmingsvermogen: "Hoe sterk het toestel verwarmt, in kW.",
    "Multi-split": "Meerdere binnenunits (één per kamer) op één buitenunit.",
    "Combineerbaar met": "De binnenunits die op deze buitenunit passen.",
  };
  // ook de tabel op een toestelpagina die al openstond bij het laden (die is opgebouwd vóór deze uitleg bestond)
  document.querySelectorAll(".device-specs > div > span:first-child, .td-specs dt > span:first-child").forEach(function (sp) {
    var t = TIPS[sp.textContent.trim()];
    if (!t) return;
    sp.classList.add("v4-tip");
    sp.setAttribute("tabindex", "0");
    sp.setAttribute("data-tip", t);
    sp.setAttribute("aria-label", sp.textContent.trim() + ": " + t);
  });
  document.querySelectorAll(".td-specs").forEach(function (sp) {
    if (!sp.querySelector(".v4-tip") || sp.querySelector(".td-note")) return;
    var p = document.createElement("p");
    p.className = "td-note";
    p.textContent = "Bij een onderstreept woord staat een korte uitleg: tik of wijs erop.";
    sp.appendChild(p);
  });
  var side = document.querySelector(".toestellen-sidebar");
  if (side) {
    var fb = document.createElement("button");
    fb.type = "button";
    fb.className = "v4-filterbtn";
    fb.setAttribute("aria-expanded", "false");
    fb.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5h18M6 12h12M10 19h4"/></svg>Kies een categorie';
    side.parentNode.insertBefore(fb, side);
    fb.addEventListener("click", function () {
      var open = side.classList.toggle("v4-open");
      fb.setAttribute("aria-expanded", open ? "true" : "false");
      // het paneel stond soms buiten beeld (grote controle 4-11-2026): erheen scrollen
      if (open)
        setTimeout(function () {
          var r = side.getBoundingClientRect();
          if (r.top < 0 || r.top > window.innerHeight * 0.6)
            window.scrollTo({ top: r.top + window.scrollY - 90, behavior: "smooth" });
        }, 60);
    });
  }

  // ---------- contact: bedankmoment na versturen ----------
  window.rtLeadDone = function (naam) {
    var d = document.getElementById("v4-lead-done");
    if (!d) return;
    document.getElementById("v4-lead-title").textContent = naam ? "Bedankt, " + naam : "Bedankt";
    d.hidden = false;
    d.classList.remove("in");
    requestAnimationFrame(function () {
      d.classList.add("in");
    });
  };
  // "Nog een bericht sturen": het bedankvlak weg, zodat het formulier weer bruikbaar is
  var opnieuw = document.getElementById("v4-lead-again");
  if (opnieuw)
    opnieuw.addEventListener("click", function () {
      var d = document.getElementById("v4-lead-done");
      d.hidden = true;
      d.classList.remove("in");
      var st = document.getElementById("form-status");
      if (st) {
        st.textContent = "";
        st.className = "form-status";
      }
      var naamVeld = document.querySelector("#lead-form [name=naam]");
      if (naamVeld) naamVeld.focus();
    });
})();

// =====================================================================
// REALISATIES: FOTO'S PER PLEK (Rim, 9-11-2026, vraag 114: voorstel C "per plek")
// De foto's staan in groepen (<div class="rl-groep">, zie de uitleg in index.html): hoog aan de muur,
// bij de vloer, tegen de gevel, op een plat dak, op het terras en achter de kap.
// Per groep eerst 4 foto's; "Toon alle ..." toont de rest. Een tik op een foto opent ze groot in
// dezelfde viewer als de toestelpagina's (window.rtZoomViewer): inzoomen, vorige/volgende binnen de
// groep, de uitleg onderaan en "Zo'n toestel bij mij? Offerte aanvragen".
// =====================================================================
(function () {
  var groepen = Array.prototype.slice.call(document.querySelectorAll(".rl-groep"));
  if (!groepen.length) return;
  var NAMEN = { daikin: "Daikin", lg: "LG", me: "Mitsubishi Electric", mhi: "MHI", nuova: "Nuova", toshiba: "Toshiba" };
  // eerst één of twee volle rijen: 4 op gsm (2 x 2) en computer (4 naast elkaar), 6 op tablet (2 x 3)
  function eerst() {
    return window.matchMedia("(min-width: 701px) and (max-width: 1000px)").matches ? 6 : 4;
  }

  function tegelsVan(g) {
    return Array.prototype.slice.call(g.querySelectorAll(".rl-tegel"));
  }
  // open = alle foto's van de groep tonen; dicht = enkel de eerste 4
  function zetOpen(g, open) {
    var tegels = tegelsVan(g),
      n = eerst();
    tegels.forEach(function (t, i) {
      t.classList.toggle("rl-later", !open && i >= n);
    });
    var wrap = g.querySelector(".rl-meer-wrap");
    if (wrap) wrap.hidden = tegels.length <= n;
    var b = g.querySelector(".rl-meer");
    if (b) {
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.textContent = open ? "Toon minder" : "Toon alle " + tegels.length + " foto's";
    }
  }

  groepen.forEach(function (g) {
    var tegels = tegelsVan(g);
    if (tegels.length > 4) {
      var wrap = document.createElement("div");
      wrap.className = "rl-meer-wrap";
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn rl-meer";
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true";
        zetOpen(g, open);
        // de focus naar de eerste nieuwe foto, zodat toetsenbord en schermlezer verder kunnen
        if (open && tegels[eerst()]) tegels[eerst()].querySelector(".rl-open").focus({ preventScroll: true });
      });
      wrap.appendChild(b);
      g.appendChild(wrap);
    }
    zetOpen(g, false);

    // groot bekijken: vorige/volgende binnen de groep (ook de foto's die nog niet open staan)
    g.addEventListener("click", function (e) {
      var knop = e.target.closest(".rl-open");
      if (!knop || !window.rtZoomViewer) return;
      var lijst = tegels.map(function (t) {
        var b = t.querySelector(".rl-open");
        var img = b.querySelector("img");
        return {
          src: b.dataset.groot || img.getAttribute("src"),
          alt: img.alt,
          label: NAMEN[t.dataset.merk] || "",
          uitleg: b.dataset.uitleg || img.alt,
          link: b.dataset.toestel || "",
          offerte: true,
        };
      });
      window.rtZoomViewer().open(lijst, tegels.indexOf(knop.closest(".rl-tegel")), knop);
    });
  });

  // gsm, tablet of computer gewisseld (draaien): de groepen die dicht staan opnieuw schikken
  var draai = null;
  window.addEventListener("resize", function () {
    clearTimeout(draai);
    draai = setTimeout(function () {
      groepen.forEach(function (g) {
        var b = g.querySelector(".rl-meer");
        if (!b || b.getAttribute("aria-expanded") !== "true") zetOpen(g, false);
      });
    }, 200);
  });

  // De tegel "Ook achter de kap netjes" op Home linkt naar #aansluitingen = de groep "Achter de kap":
  // die groep dan meteen helemaal open.
  function openAansluitingen() {
    var g = document.getElementById("aansluitingen");
    if (g && g.classList.contains("rl-groep")) zetOpen(g, true);
  }
  document.addEventListener(
    "click",
    function (e) {
      if (e.target.closest && e.target.closest('a[href="#aansluitingen"]')) openAansluitingen();
    },
    true
  );
  if (location.hash === "#aansluitingen") openAansluitingen();
  window.addEventListener("hashchange", function () {
    if (location.hash === "#aansluitingen") openAansluitingen();
  });
})();
