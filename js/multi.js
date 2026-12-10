// =====================================================================
// MULTI-SPLIT: WELKE BINNENUNITS PASSEN OP WELKE BUITENUNIT (Rim, 10-12-2026)
// Voor de keuze "Meerdere kamers" op de pagina Toestellen (blok TOESTELLEN:
// MERK EN CATEGORIE in js/main.js). Elk systeem is één buitenunit-reeks met
// de binnenunits die erop passen.
//
// - De koppeling met de kaarten staat in index.html: elke binnenunit die als
//   multi-split kan, heeft data-systeem="<id>"; de kaart van de buitenunit
//   heeft hetzelfde id (meerdere id's met een spatie ertussen).
// - maten: [aantal kamers (poorten), koelvermogen in kW, typenaam]. Zonder
//   typenaam (Toshiba) staat enkel het vermogen op de knop.
// - past: de naam van de buitenunit in de regel "Past op de ..." op de kaart.
// - hoort: eigen zin onder de titel (anders een standaardzin).
// Bron: de rijen "Combineerbaar met" en "Multi-split" op de kaarten en de
// indeling van de leverancier (Nova Air); Daikin uit de typenamen van de
// MXM- en MXF-reeks. Geen prijzen in dit bestand.
// =====================================================================
var RT_MULTI = [
  {
    id: "daikin-mxm",
    merk: "daikin",
    titel: "Daikin MXM-serie",
    past: "Daikin MXM-buitenunit",
    maten: [[2, "4,0", "2MXM40"], [2, "5,0", "2MXM50"], [2, "6,8", "2MXM68"], [3, "4,0", "3MXM40"], [3, "5,2", "3MXM52"], [3, "6,8", "3MXM68"], [4, "6,8", "4MXM68"], [4, "8,0", "4MXM80"], [5, "9,0", "5MXM90"]],
  },
  {
    id: "daikin-mxf",
    merk: "daikin",
    titel: "Daikin Sensira multi (voordelig, 2 kamers)",
    past: "Daikin 2MXF40A-buitenunit",
    maten: [[2, "4,0", "2MXF40A"]],
  },
  {
    id: "lg-multi-f",
    merk: "lg",
    titel: "LG Multi F",
    past: "LG Multi F-buitenunit",
    maten: [[2, "4,1", "MU2R15"], [2, "4,7", "MU2R17"], [3, "5,3", "MU3R19"], [3, "6,2", "MU3R21"], [4, "7,0", "MU4R25"], [4, "7,9", "MU4R27"], [5, "8,8", "MU5R30"], [5, "11,2", "MU5R36"]],
  },
  {
    id: "me-mxz-f",
    merk: "me",
    titel: "Mitsubishi Electric MXZ-F",
    past: "Mitsubishi Electric MXZ-F-buitenunit",
    maten: [[2, "4,2", "MXZ-2F42VF"], [2, "5,3", "MXZ-2F53VF"], [3, "5,4", "MXZ-3F54VF"], [3, "6,8", "MXZ-3F68VF"], [4, "7,2", "MXZ-4F72VF"], [4, "8,0", "MXZ-4F80VF"], [4, "8,3", "MXZ-4F83VF"], [5, "10,2", "MXZ-5F102VF"], [6, "12,0", "MXZ-6F120VF"], [6, "12,2", "MXZ-6F122VF"]],
  },
  {
    id: "me-mxz-ha",
    merk: "me",
    titel: "Mitsubishi Electric MSZ-HR multi (instapreeks)",
    past: "Mitsubishi Electric MXZ-HA-buitenunit",
    hoort: "Deze buitenunits zijn enkel voor MSZ-HR-binnenunits.",
    maten: [[2, "4,0", "MXZ-2HA40VF"], [2, "5,0", "MXZ-2HA50VF"], [3, "5,0", "MXZ-3HA50VF"]],
  },
  {
    id: "mhi-scm",
    merk: "mhi",
    titel: "Mitsubishi Heavy SCM-serie",
    past: "Mitsubishi Heavy SCM-buitenunit",
    maten: [[2, "4,0", "SCM40"], [2, "4,5", "SCM45"], [3, "5,0", "SCM50"], [3, "6,0", "SCM60"], [4, "7,1", "SCM71"], [4, "8,0", "SCM80"], [5, "10,0", "SCM100"]],
  },
  {
    id: "nuova-infinity",
    merk: "nuova",
    titel: "Nuova Infinity AI Smart",
    past: "Nuova Infinity AI Smart-buitenunit",
    maten: [[2, "5,0", "CINF-MS050"], [3, "6,8", "CINF-MS068"], [3, "8,0", "CINF-MS080"], [4, "10,0", "CINF-MS100"], [5, "12,5", "CINF-MS125"]],
  },
  {
    id: "nuova-mso",
    merk: "nuova",
    titel: "Nuova Premium en Stellar",
    past: "Nuova MSO-buitenunit",
    maten: [[2, "5,0", "2P-MSO50"], [3, "8,0", "3P-MSO80"], [4, "10,5", "4P-MSO100"], [5, "13,5", "5P-MSO140"]],
  },
  {
    id: "toshiba-multi",
    merk: "toshiba",
    titel: "Toshiba multi-split",
    past: "Toshiba multi-split buitenunit",
    maten: [[2, "4,0", ""], [2, "5,2", ""], [3, "5,2", ""], [3, "7,5", ""], [4, "8,0", ""], [5, "10,0", ""]],
  },
];
