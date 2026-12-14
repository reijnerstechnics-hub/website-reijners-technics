# Reijners Technics – website

Website van [Reijners Technics](mailto:reijnerstechnics@gmail.com): airco's en lucht/lucht-warmtepompen in Dilsen-Stokkem en omgeving.

Het is een statische website (HTML, CSS en JavaScript) zonder build-stap: elke webhost die gewone bestanden kan tonen, werkt.

## Mappen

```
index.html        alle pagina's (home, diensten, toestellen, realisaties, contact)
css/style.css     de volledige opmaak; kleuren en lettertypes staan bovenaan in :root
js/main.js        navigatie, formulieren, carrousels, filters, fotoviewer, animaties
assets/img/       alle foto's, het logo en de merklogo's (logo-<merk>.svg)
```

De pagina's staan allemaal in `index.html`. Het menu toont of verbergt ze (`#diensten`, `#contact`, ...), zodat links en de terugknop gewoon werken.

Sinds 28-10-2026 (Rims keuze) zijn *Over ons* en *Contact* één pagina, *Contact* (`#contact`). Van boven naar onder: de kop, Rim bij zijn werkbus met de vier knoppen (`.ct-top`: Bel Rim, WhatsApp, E-mail, Offerte aanvragen), het verhaal met de quote "Elke plaatsing moet zelf overtuigen." (`.ct-verhaal`, `id="over-ons"`), het team met de kaartjes van Rim en Fabio (`.ct-team`), "Zo gaat het verder" in drie stappen (`.ct-steps`) en de gegevenskaart naast "Waarvoor mag Rim langskomen?" (`.ct-grid`). Er is geen menu-item *Over ons* meer. Oude links naar `#over-ons` werken nog: ze openen de pagina Contact bij het verhaal. De opmaak staat achteraan in `css/style.css` onder "contact: het verhaal en het team".

## Lokaal bekijken

Open de map in een lokale webserver, bijvoorbeeld met de extensie *Live Server* in VS Code (rechtsklik op `index.html` → *Open with Live Server*). Of met Python:

```bash
python -m http.server 8000
```

en ga naar http://localhost:8000.

## Formulieren

Het aanvraagformulier (op de startpagina en in het prijsadvies; de pagina Contact heeft sinds 28-10-2026 geen apart contactformulier meer, maar vier grote knoppen en links naar hetzelfde korte formulier) verstuurt zijn gegevens via [Formspree](https://formspree.io) naar het e-mailadres dat aan het Formspree-formulier gekoppeld is. Het adres van het formulier staat bovenaan het blok *AANVRAGEN VERSTUREN* in `js/main.js`:

```js
var FORMSPREE_URL = "https://formspree.io/f/mdeakpaq";
```

Lukt het versturen niet, dan krijgt de bezoeker een link om de aanvraag via WhatsApp te sturen. Een foutmelding is rood (`--err`) en lege verplichte velden krijgen de klasse `is-leeg` (rode rand) tot de bezoeker typt.

## Homepagina

- **Zoekbalk** bovenaan: zoekt in alle toestellen van de pagina *Toestellen*. Terwijl de bezoeker typt, verschijnen de vijf best passende toestellen (klik = detailpagina); Enter of *Zoeken* toont alle resultaten in de lijst op de pagina *Toestellen*, vanaf het zoekveld. Een vermogen ("3,5" of "3,5 kW") zoekt in de maten uit `data-kw`, niet in de tekst. Sinds 27-10-2026 staat de zoekbalk klein onder de drie keuzeknoppen (Rims keuze "optie 1"), zonder voorbeeldlinks; de werking staat in het blok *HOME: ZOEKBALK* in `js/main.js`. Diensten heeft sinds 28-10-2026 (Rims keuze) drie tegels naast elkaar in het raster `.dn-tegels` (`.dn-tegel`, ids `dienst-nieuw`, `dienst-onderhoud`, `dienst-herstelling`; op gsm onder elkaar), elk met een eigen foto, één zin en één gouden knop. De uitleg per dienst zit achter "Meer over ..." (`.faq-item.dn-meer`, zelfde open- en dichtklappen als de veelgestelde vragen); dat paneel (`.dn-paneel`) klapt op computer en tablet over de volle breedte onder de drie tegels open. De opmaak staat achteraan in `css/style.css` onder "diensten: drie tegels naast elkaar".
- **Wisselende foto's** rechts bovenaan: de `<img class="rot">` in het blok met `data-rotate="5000"` (elke 5 seconden een andere foto; enkel als het vak in beeld is, anders laadt en wisselt er niets). Daar staan eigen foto's van de duurdere modellen (LG Artcool, LG Deluxe H-serie, Daikin Stylish). Met `style="object-position: ..."` kies je welk deel van een foto zichtbaar blijft.
  - Het kleine fotootje ernaast (`#v3-sub-rot`) wisselt mee via `data-rotate-koppel="#v3-sub-rot"`: bij elke binnenunit hoort een buitenunit van hetzelfde merk. Zet er daarom altijd **evenveel** foto's in als in het grote vak, **in dezelfde volgorde**. Anders blijft het kleine fotootje op een verkeerd merk hangen.
  - Het kleine fotootje gebruikt kleine versies van 400 × 300 (`k-<naam>.webp`). Die maak je met `maakKlein([...])` in `voorbeeld/ronde-1/fotos-verwerken.html`.
  - Twee reeksen per seizoen, met `data-seizoen` op elke foto (beide vakken):
    - `warm` geldt van oktober tot april: hout, baksteen en de open haard;
    - `cool` geldt van mei tot september: licht en fris, geen blauwe muren tegen de blauwe achtergrond.
    - De site kiest de reeks volgens de maand, net zoals de tekst "Koelen/Verwarmen". Klikt de bezoeker op Koelen of Verwarmen, dan wisselen de foto's mee (event `rt-seizoen` in `js/main.js`).
    - Elke reeks heeft in beide vakken evenveel foto's, in dezelfde volgorde. De eerste `warm`-foto staat in de HTML met `src` en `class="rot on"`.

## Realisaties

Sinds 9-11-2026 (Rims keuze 114, voorstel C uit `voorbeeld/layouts-2026-11-08/paginas/`) staan de foto's **per plek**, in zes groepen (`div.rl-groep` met een eigen `ul.rl-raster`): hoog aan de muur (`#plek-wand`), laag bij de vloer (`#plek-vloer`), buiten tegen de gevel (`#plek-gevel`), op een plat dak (`#plek-dak`), op het terras of de grond (`#plek-grond`) en achter de kap (`#aansluitingen`). Bovenaan staan springknoppen (`.rl-spring`) naar elke groep. Geen "In de kijker" en geen merkknoppen meer. Elke foto staat er één keer in (74, gelijk met de teller op Home).

- **Tegels**: de uitsnede `rm-...webp` met het toestel in het midden; onder de foto `p.rl-onder` met het merk klein (`.rl-mk`) en de korte beschrijving. Een tik opent de foto groot in de viewer van de toestelpagina's (`window.rtZoomViewer`), met vorige/volgende binnen de groep, de uitleg en "Zo'n toestel bij mij? Offerte aanvragen".
- **Toon alle**: per groep eerst 4 foto's (tablet 6), daaronder "Toon alle N foto's" / "Toon minder". De link "Zo sluiten we aan" op Home (`#aansluitingen`) zet de groep "Achter de kap" open.
- De werking staat in het blok *REALISATIES: FOTO'S PER PLEK* in `js/main.js`, de opmaak achteraan in `css/style.css` onder "REALISATIES PER PLEK".

**Een nieuwe foto toevoegen**

1. Zet de foto als webp in `assets/img/`, liefst liggend 4:3 (bv. `g-n94.webp`, 1200 × 900). Geen foto's met Gree of Olimpia Splendid, geen foto van Rim en Fabio samen (zie `CLAUDE.md`).
2. Voor een grote foto (meer dan ± 40 kB) maak je een kleine versie voor de tegel, `r-<naam>.webp` van 600 × 450, bijvoorbeeld met ffmpeg:
   `ffmpeg -i g-n94.webp -vf scale=600:450:flags=lanczos -c:v libwebp -quality 75 -compression_level 6 r-g-n94.webp`
3. Voeg in `index.html`, in de `<ul class="rl-raster">` van de juiste groep (plek), één regel toe op de plaats waar de foto moet komen (kijk naar een bestaande tegel voor de vorm, met `p.rl-onder`):

```html
<li class="rl-tegel" data-merk="daikin"><button type="button" class="rl-open" data-groot="assets/img/g-n94.webp" data-uitleg="Daikin-wandmodel boven de deur, met de leiding in een wit kanaal."><img src="assets/img/r-g-n94.webp" alt="Daikin-wandmodel boven de deur" width="600" height="450" loading="lazy" decoding="async"><span class="rl-merk" aria-hidden="true">Daikin</span></button></li>
```

   - `data-merk`: `daikin`, `lg`, `me` (Mitsubishi Electric), `mhi`, `nuova` of `toshiba`; leeg (`data-merk=""`, en dan zonder merk in `p.rl-onder`) als er geen merk te zien is;
   - `data-uitleg`: wat er op de foto te zien is, enkel wat echt klopt (geen gemeente of toestelnaam die je niet zeker weet);
   - `alt`: een korte beschrijving van de foto;
   - `data-groot` enkel als de tegel de kleine versie `r-...` toont; zonder kleine versie zet je de foto zelf in `src`, met haar eigen `width` en `height`;
   - `data-toestel="#toestel-..."` (mag): dan staat in de grote weergave "Bekijk dit toestel".
4. Pas op Home de teller aan (`data-count`, "foto's van eigen plaatsingen"): het aantal tegels, nu 74.

## Toestellen

Op de pagina *Toestellen* kiest de bezoeker eerst een merk (of zoekt op naam), daarna in de linkerkolom het vermogen dat hij nodig heeft en/of een soort toestel. Tijdens een zoekopdracht staat boven de lijst wat hij zocht, met de knop *Alle toestellen tonen*, en tonen de merktegels het aantal gevonden per merk; een merk kiezen wist de zoekterm. De filter *Vermogen* heeft aaneensluitende maten ("tot 2,5 kW · tot 28 m²", "3,5 kW · 28-39 m²", ...), zodat ook een kleine kamer ergens past. De hulpkaart "Twijfelt u tussen modellen?" staat één keer, in het laatste zichtbare merkblok. Elk toestel is één kaart (`<div class="device-card">`) in het blok van zijn merk in `index.html` (`#toestellen-daikin`, `#toestellen-lg`, ...). Uit diezelfde kaart maakt de site ook de detailpagina (`#toestel-<naam>`), dus een toestel staat maar op één plaats.

**Zijbalk "Assortiment" en energielabel (Rim, 14-12-2026: "maak dit na ... bij ieder merk staat een ander assortiment").** Bij één gekozen merk toont de linkerkolom (`.cat-list`, opgebouwd in `render()` in `js/main.js`, blok *ASSORTIMENT EN ENERGIELABEL*) drie groepen `.cat-groep`:
- **Assortiment** (`.cat-boom`): "Alle toestellen", dan per soort (`.cat-btn`, bv. Wandmodellen) de reeksen van dat merk (`.reeks-btn`, één per kaart, met het aantal tegels). De naam komt uit de `<h3>` van de kaart, het kleine regeltje uit `.device-sub`. Een reeks kiezen zet `state.reeks` (het nummer van de kaart); nog eens tikken zet ze af. Een nieuwe kaart verschijnt dus vanzelf in de zijbalk. Bij "alle merken samen" en tijdens het zoeken blijft het de lijst *Soort toestel*.
- **Hoe groot is uw kamer?** (ongewijzigd, `.kw-btn`).
- **Energielabel bij koelen** en **bij verwarmen** (`.label-btn`, vakjes waarvan u er meerdere kunt aanvinken; `state.lk` en `state.lv`). Het label komt per vermogen uit `js/toestel-typen.js`; een groep verschijnt enkel als er in de keuze toestellen met een label zijn. De aantallen naast de vakjes tellen de tegels die u krijgt als u dat vakje aanvinkt.

Boven de lijst staat `.lijst-stand`: het aantal toestellen ("31 toestellen van LG") en elke keuze als knopje met een kruisje (`.stand-chip`), plus "Wis alle keuzes" bij meer dan één keuze. Een ander merk, een andere soort in de balk of een nieuwe zoekopdracht wist de reeks en de labels (`wisKeuzes()`). Op gsm en tablet zit alles achter de knop *Filter* (toont de keuze of "2 keuzes"); een label aanvinken laat het paneel open, de knop "Toon ... toestellen" (`.cat-toon`) sluit het. De opmaak staat achteraan in `css/style.css` onder *ASSORTIMENT EN ENERGIELABEL*.

**Opbouw van een tegel (Rim, 14-12-2026, zoals in de lijst van de leverancier).** `maakTegel()` in `js/main.js` zet onder de foto: klein de typenaam van dat vermogen uit `js/toestel-typen.js` (`.kwt-art`; zonder typenaam de reeks uit `.device-sub` of de soort), dan vet de naam met merk en vermogen (`.kwt-naam`, "LG DualCool 2,5 kW"), dan de grootte van de kamer (`.kwt-kamer-maat`, op de plaats waar bij de leverancier de prijs staat), het energielabel en 3-fase (`.kwt-weet`) en de kleuren. Bij "Meerdere kamers" staat de soort (`.kwt-soort`) er altijd boven, omdat daar alle soorten in één blok staan. Geen prijs en geen knop: de hele tegel is de link.

**Indeling sinds 10-12-2026 (Rims keuze, zoals bij zijn groothandel Nova Air; voorbeelden in `voorbeeld/toestellen-2026-12-08/`):**

- Bovenaan staat de zoekbalk, daaronder de **balk met vier keuzes** (`.soort-balk`): *Eén kamer* (single-split: wand- en vloermodellen), *Meerdere kamers* (multi-split), *Zakelijk* (cassette, kanaalunit, plafond- en zuilmodel, en kaarten met "(commercieel)" in `.device-brand`) en *Zonder buitenunit* (monoblock en mobiel). Daarna kiest de bezoeker een merk; de merktegels tonen het aantal toestellen in de gekozen soort en een merk zonder toestellen in die soort valt weg. De regels staan in `inSoort` in `js/main.js`. Tijdens het zoeken telt de balk niet mee: zoeken gaat altijd door alle toestellen.
- **Een tegel per vermogen:** in de lijst krijgt elk toestel één tegel per maat uit `data-kw` ("Comfora 2,5 kW", "Comfora 3,5 kW" ...), gemaakt door `maakTegel` in `js/main.js`. De kaart `.device-card` blijft de bron (voor de tegels en de detailpagina) maar is in de lijst zelf niet meer zichtbaar. Een tik op een tegel opent de toestelpagina met dat vermogen al gekozen. Buitenunits en toestellen met enkel een bereik krijgen één tegel. Een nieuwe maat toevoegen = de maat bijzetten in `data-kw`.
- **Meerdere kamers:** per buitenunit-reeks een blok (`.ms-blok`) met stap 1 de binnenunits die erop passen (per vermogen een tegel, label "Binnenunit", met een eigen foto van enkel de binnenunit: `assets/img/b-<slug>.webp`, 600 x 450, zonder buitenunit, afstandsbediening of witte rand, uitgesneden uit de echte merkfoto met `voorbeeld/multi-fotos-2026-12-10/maak.py`; de lijst `BINNEN_EIGEN` in `js/main.js` zegt welke toestellen er een hebben, een nieuw toestel zonder valt terug op de foto "Vooraanzicht" of "Binnenunit" uit `js/toestel-media.js`) en stap 2 de buitenunit met de maten per aantal kamers. De systemen en hun maten staan in **`js/multi.js`** (`RT_MULTI`); de koppeling is `data-systeem="<id>"` op de kaart van elke binnenunit en van de buitenunit (meerdere id's met een spatie). Gelden als multi-binnenunit andere maten dan als single, zet ze dan in `data-kw-multi`. Staat op de kaart een rij *Multi-split* die niet met "op een" begint (bv. "CT-serie ook als multi-split binnenunit ..."), dan krijgt het toestel in deze lijst één tegel met die zin, zonder maten.
- De keuzehulp (`#prijs`) staat nu onder de toestellen.

Een kaart heeft vier kenmerken:

- `data-brand`: `daikin`, `lg`, `me` (Mitsubishi Electric), `mhi` (Mitsubishi Heavy Industries), `nuova` of `toshiba`;
- `data-type`: de soort toestel
  - split-airco (binnen- én buitenunit): `wand`, `vloer`, `cassette`, `kanaal`, `plafond`, `zuil`
  - zonder buitenunit: `monoblock`, `mobiel`
  - losse buitenunit voor multi-split: `buiten`
- `data-category`: `single` (één kamer met een eigen buitenunit), `multi` (binnenunit voor een multi-split), `single multi` (allebei) of leeg;
- `data-kw`: de vermogens in kW waarin het toestel bestaat, gescheiden door een spatie (bv. `2,0 2,5 3,5 5,0`), of een bereik als er geen vaste maten zijn (bv. `2,5-14,0`). Daaruit maakt de site het kW-blok op de kaart en de detailpagina ("tot 7,1 kW" met elke maat als knopje) en de filter *Vermogen* in de linkerkolom (2,5 / 3,5 / 5 / 7 kW of meer dan 7,5 kW).

Een nieuwe kaart mag overal in het merkblok staan: `js/main.js` zet de kaarten zelf per soort onder elkaar (lijst `RT_SOORTEN`) en voegt de zin "Voor 1 kamer, ..." toe. Het label op de foto ("Binnen- + buitenunit", "Binnenunit", "Zonder buitenunit" of "Buitenunit") staat sinds 14-12-2026 niet meer op de tegels (Rims vraag); de code maakt het nog wel op de kaart zelf, maar `maakTegel` toont het niet. Losse buitenunits staan niet bij "Alle toestellen" maar in hun eigen categorie; bij het zoeken komen ze wel mee.

De naam van de detailpagina komt uit `data-model` van de knop *Offerte voor dit model*. De rijen van `device-specs` verschijnen op de detailpagina; de kaart in de lijst toont er zelf de kerngegevens uit (het label uit *Energielabel*, het geluid uit *Geluidsniveau binnen*).

Een nieuw merk: een merkblok met kaarten, een tegel in `.merk-keuze` met het logo in `assets/img/logo-<merk>.svg`, een link in het menu onder *Toestellen*, en de naam en het logo in `RT_MERKEN` en `RT_LOGOS` bovenaan het blok *TOESTELLEN: MERK, CATEGORIE EN ZOEKEN* in `js/main.js`.

### Gewone taal bij het tonen (14-12-2026)

De ondertitel van een kaart (`.device-sub`) en de naam in `data-model` houden het woord "multi-split": de code herkent er de binnen- en buitenunits aan en de adressen (`#toestel-...`) hangen ervan af. **Pas die twee niet aan.** Bij het tonen vervangt `rtGewoon()` in `js/main.js` het woord ("buitenunit voor meerdere kamers", "binnenunit voor meerdere kamers"): op de tegels, in de titel van de toestelpagina, in de technische gegevens (de regel "Multi-split" heet er "Meerdere kamers") en onder de foto's. `rtNaam()` doet hetzelfde voor de naam van een toestel en laat ook "monoblock" weg: in het venster met de woonkamer, bij "Gekozen toestel" in het formulier, in het bericht via WhatsApp of e-mail en in de zoeksuggesties op Home. Het label boven de naam (`.device-brand`) en de beschrijving (`.device-desc`) staan wel in gewone taal in `index.html` zelf. `rtRegelNaam()` en `rtWaarde()` schrijven de regels uit de technische fiches netjes ("Jaarlijks verbruik", "dB(A)", "binnenunit", altijd "wifi"); de bestanden in `assets/data/specs/` blijven zoals de scripts ze maken.

### Gegevens van de leverancier (Rim, 10-12-2026)

Rim: "neem alle specificaties van alle toestellen over zoals ze staan bij Nova Air / Comfycool ... zet alles zoals Nova Air dat heeft, enkel de toestellen, niet de bouw van de website". Het aanbod (modellen, vermogens, single/multi/zakelijk, 3-fase, kleuren, typenamen) en alle technische regels komen sindsdien uit de openbare productlijsten van de leverancier: Nova Air voor LG, Mitsubishi Electric, Mitsubishi Heavy, Toshiba en Nuova, Comfycool voor Daikin (en als aanvulling per artikelnummer). **Zonder prijzen** en zonder de naam van de leverancier op de site ("volgens de leverancier").

- **Kaarten (`index.html`)**: `data-kw` = de vermogens als set, `data-kw-multi` = de vermogens als losse binnenunit voor multi-split (enkel als ze verschillen), `data-kw-fase3` = ook in 3-fase, `data-kw-fase3-enkel` = enkel in 3-fase, `data-media-van` = toont de extra foto's van een verwante reeks, `data-geen-kamer` = nieuw wandmodel zonder woonkamerfoto's (op 10-12-2026 heeft elk wandmodel ze; een nieuw model krijgt het kenmerk vanzelf tot zijn naam in `KAMER_KLAAR` van `kaarten.py` staat en in `KAMER_NIEUW` de naam van zijn foto's). De zakelijke reeksen staan elk apart, zoals bij de leverancier (bv. "Cassette 4-weg FDT Hyper Inverter" en "... Micro Inverter"). De regels in `.device-specs` (Verwarmingsvermogen, Energielabel, Geluidsniveau, Afmetingen ...) zijn de waarden van de kleinste set bij de leverancier, met "(model x kW)" erbij.
- **`js/toestel-typen.js`** (`RT_TYPEN[slug]`): per vermogen de typenaam, het energielabel bij koelen en (sinds 14-12-2026) het energielabel bij verwarmen, als set (`s`) en als multi-binnenunit (`m`). De filters op energielabel in de zijbalk gebruiken ze. De tegels tonen ze, samen met "ook 3-fase" of "enkel 3-fase".
- **`assets/data/specs/<slug>.json`**: per toestel elke uitvoering (`rol` set of binnen, `kw`, `kleur`, `f3`, `type`, `r` = alle regels). De toestelpagina laadt dit bestand pas bij het openen (XMLHttpRequest) en toont onder "Specificaties" het blok **"Alle gegevens per vermogen"** (`.td-lev` in `bouw()` in `js/main.js`): knoppen per vermogen (ze kiezen ook het vermogen bovenaan), een keuzelijst "Uitvoering" (set of losse binnenunit, kleur, 1- of 3-fase) en alle regels. Heeft de leverancier geen fiche van een uitvoering, dan staat er dat Rim de gegevens bij de offerte bezorgt.
- **Niet met de hand aanpassen**: de drie onderdelen hierboven worden gemaakt door de scripts in `voorbeeld/nova-air-2026-12-10/` (buiten git): `haal.py` (downloadt de productlijsten, zonder prijsvelden), `norm.py` en `reeksen.py` (welk artikel bij welk toestel hoort), `maak.py` (maakt `uit/modellen.json`, `uit/specs/` en `uit/logboek.md` met wat is weggelaten omdat de bronnen elkaar tegenspreken) en `kaarten.py <map van de site>` (zet alles in `index.html`, `js/prijzen.js`, `js/toestel-typen.js` en `assets/data/specs/`; vertrekt altijd van commit `fac4649`, dus latere handwijzigingen aan de kaarten horen in het script). Verslag van wat op de kaarten veranderde: `uit/kaarten-verslag.md`.
- **Opgelet sinds 10-12-2026 ('s avonds):** `index.html` bevat handwijzigingen buiten de kaarten (de teksten in gewone taal en het versienummer). `kaarten.py` rechtstreeks op de map van de site draaien zou die overschrijven. Draai het script daarom altijd naar een proefmap (`python kaarten.py ../.. <proefmap>`) en neem enkel het bestand over dat u nodig hebt (op 14-12-2026 zo gedaan voor `js/toestel-typen.js`), of zet de handwijzigingen eerst in het script.
- **Niet overgenomen**: prijzen, de verkoopteksten van de leverancier, duosplit-pakketten, toebehoren, losse zakelijke binnenunits, oudere LG-binnenunits (PC, S-ET) en merken die Rim niet voert. De multi-split buitenunits (`js/multi.js`) kwamen al overeen met de leverancier.
- Oude adressen van samengevoegde kaarten (bv. `#toestel-mhi-cassette-4-weg-fdtc-fdt`) openen de nieuwe pagina (`OUDE_NAMEN` in `js/main.js`).

**Regels van de controle (10-12-2026)**, allemaal in `maak.py`, `norm.py` en `kaarten.py`:

- Staat in een blok van de leverancier het koelvermogen van een heel ander vermogen (meer dan 20 % ernaast), dan blijft het hele blok weg (het is van een ander toestel gekopieerd). Ligt het er dichtbij, dan blijft enkel die regel weg.
- Een energielabel moet passen bij SEER (koelen) of SCOP (verwarmen). Verschillen twee bronnen, dan beslist het cijfer; past geen van beide, dan blijft het label weg. Boven 12 kW bestaat geen energielabel. Twee verschillende SEER- of SCOP-waarden in één uitvoering: allemaal weg.
- 3-fase wordt in de naam en in de typenaam gezocht; "-3ph" achteraan een typenaam valt weg (het staat apart bij de uitvoering).
- `KW_ANDERS` (vermogen in de naam dat niet klopt met de eigen fiche), `BINNEN_NIET` (maten die pas na navraag als multi-binnenunit op de site komen) en `SCHRAP` (losse regels die aantoonbaar fout zijn) in `maak.py`; `TEKST` en `WEG_RIJ` (teksten op de kaarten) in `kaarten.py`. Een nieuwe fout bij de leverancier komt in een van die lijsten, niet met de hand in `index.html`.
- Schrijfwijze: geen punt achteraan, een spatie voor A, V, Hz, m en W, geen onzichtbare tekens; regels over zelfplaatsing, artikelnummer, levering en dergelijke worden niet overgenomen.
- Proefdraai zonder de site te wijzigen: `python kaarten.py ../.. <andere map>`. De versies van voor de controle staan als `*-voor-controle.py` en `uit-voor-controle/` in dezelfde map.

## Keuzehulp (vroeger prijsadvies)

**Sinds 6-11-2026 staan er geen prijzen voor toestellen of plaatsingen op de site** (Rim: "de prijs wordt besproken na het plaatsbezoek"; later komt er misschien een eigen groothandel met een prijslijst voor bedrijven). Zet nergens opnieuw een bedrag. Enkel onderhoud (€ 100 tot € 150 excl. btw) staat er nog (Rims keuze, vraag 100).

Bovenaan de pagina *Toestellen* (`#prijs`) beantwoordt de klant drie vragen: hoeveel kamers, hoe groot elke kamer is en wat hij het belangrijkst vindt. Daarna krijgt hij drie toestellen naast elkaar die bij zijn wens passen, **de voordeligste eerst** (zonder naam erboven en zonder dat het erbij staat: Rims keuzes van 14-12-2026; de zin erboven is "Op basis van uw antwoorden denken wij dat deze toestellen het best bij u passen. Het toestel dat wij u aanraden, is al aangeduid. ..."), elk met merk, model, foto, opstelling en vermogen, zonder bedrag. De klant kiest een voorstel en laat zijn naam, telefoonnummer en gemeente achter.

**Welke toestellen bij welke wens (Rim, 14-12-2026: "bij iedere optie de juiste toestellen ... niet bij mooi design een Nuova"):**

- *Zo voordelig mogelijk*: de drie voordeligste instapmodellen voor de kamers van de klant, hoogstens één per merk (meestal Nuova Infinity, LG DualCool WZ en dan Daikin Sensira, Mitsubishi Electric MSZ-HR of MHI ZSP; kandidaten: Nuova Infinity, Premium en Stellar, LG DualCool WZ en EZ, Mitsubishi Electric MSZ-HR, MHI ZSP, Toshiba Yukai, Daikin Sensira en FTXF);
- *Beste prijs-kwaliteit*: LG Standard Plus, Mitsubishi Electric MSZ-AY, Daikin Perfera (Rims indeling van 29-10-2026);
- *Extra stil en zuinig*: enkel Mitsubishi Electric en Daikin: MSZ-AY, Perfera, MSZ-LN Diamond;
- *Mooi design*: enkel designmodellen van LG, Mitsubishi Electric en Daikin: LG Artcool Mirror, MSZ-EF, Daikin Stylish. Nooit een instapmodel en nooit Nuova.

De volgorde (wie eerst staat) hangt af van het aantal kamers en hun grootte, omdat bij meerdere kamers ook de buitenunit meetelt. Ze is voor alle 209 combinaties (1 tot 6 kamers, vier groottes) uitgerekend met de prijslijst van de groothandel; **op de site staat enkel de volgorde, nooit een bedrag**. Het script en de lijst staan buiten de site en buiten git in `voorbeeld/keuzehulp-2026-12-14/` (`maak-keuze.py --schrijf` vervangt het blok `wensen` in `js/prijzen.js`; bovenaan dat script staat per wens welke toestellen meedoen). Daikin staat bij de groothandel zonder prijs (nagekeken op 14-12-2026, Rims vraag 168): voor Daikin geldt Rims eigen regel van 27-10-2026, de prijs van de winkel voor particulieren van dezelfde groothandel, exclusief btw. Daardoor staat de Daikin Perfera bij "Extra stil en zuinig" meestal na de Mitsubishi Electric MSZ-LN Diamond. Let op: `kaarten.py` (zie "Gegevens van de leverancier") schrijft `js/prijzen.js` opnieuw vanuit een oude versie; neem dat bestand daar nooit van over zonder daarna `maak-keuze.py --schrijf` te draaien.

**Grootte van de kamer (Rim, 14-12-2026, vraag 163: "ja voor de zekerheid maar niet overdrijven"):** bij "Gemiddeld, 15 tot 25 m²" rekent de keuzehulp met 25 m² en stelt ze dus een toestel van 2,5 kW voor (vroeger 20 m² en 2,0 kW, wat voor een kamer van 23 tot 25 m² te krap is). Klein (12 m²), groot (32 m²) en heel groot (48 m²) zijn niet veranderd. `SIZES` in `js/prijscalculator.js` en in `voorbeeld/keuzehulp-2026-12-14/maak-keuze.py` moeten altijd gelijk zijn; na een wijziging `maak-keuze.py --schrijf` opnieuw draaien. "Meer over dit toestel" opent het toestel met de voorgestelde maat al gekozen; na het versturen verandert de keuze niet meer.

`js/prijzen.js` (de naam is gebleven) bevat geen bedragen meer:

- `wensen`: de knoppen bij "Wat vindt u het belangrijkst?" en per wens `kandidaten` (de toestellen die bij die wens horen), `volgorde` (per combinatie van kamers welke drie de keuzehulp toont en in welke volgorde; de sleutel is de groottes van klein naar groot, bv. `"m-m-l"`, en `""` geldt voor alle andere) en `voorstel` (welk van de drie vooraf gekozen staat);
- `niveaus`: de drie plaatsen; de titel staat niet op de site en gaat enkel mee in de aanvraag naar Rim;
- `toestellen`: per model de bestaande maten (`maten`: per vermogen `[set, losse binnenunit]`, 1 = bestaat, null = niet);
- `multi`: de multi-split buitenunits (poorten en vermogen). Per voorstel kiest de keuzehulp zelf de opstelling (meerdere kamers op één buitenunit als het toestel dat kan, de kleinste buitenunit die past).

Het oude script `voorbeeld/prijslijst/maak-prijzen.ps1` **niet meer gebruiken**: dat zet de prijzen terug. De werking staat in `js/prijscalculator.js`. Foto en uitleg komen van de toestelkaarten; een toestel in `prijzen.js` hoort bij de kaart met dezelfde `data-model`. De toestelpagina's, de kaarten in de lijst en de tabel "Welk vermogen heb ik nodig?" tonen geen richtprijs meer.

### Vermogen kiezen op de toestelpagina

Bestaat een toestel in meer dan één maat, dan zijn de maten in het kW-blok van de detailpagina knoppen (`kwBlok` en `kiesKw` in `js/main.js`). Kiest de bezoeker een maat, dan:

- staat onder de knoppen voor hoe groot een kamer die maat ongeveer is;
- licht die rij op in de tabel "Welk vermogen heb ik nodig?";
- gaat het vermogen mee in de offerte ("Gekozen toestel: Daikin Perfera (3,5 kW)"), in de WhatsApp-tekst en in de e-mail.

Nog eens op dezelfde maat tikken zet de keuze af. Een tik op een maat op een kaart in de lijst opent het toestel met die maat al gekozen. Staat de filter *Vermogen* aan, dan staat op de kaarten de passende maat donker en kiest de detailpagina die maat zelf (`rtKwVoorKeuze`). De keuze per toestel blijft bewaard tot de pagina herladen wordt, ook na de terugknop.

### Toestel bekijken: foto's, inzoomen en video

Elke toestelfoto op de detailpagina opent een viewer (`zoomViewer` in `js/main.js`): inzoomen met het muiswiel, knijpen of een dubbeltik, slepen om te verschuiven, knoppen + en −, pijltjes voor de volgende foto. Extra foto's per toestel staan in `js/toestel-media.js` (`RT_MEDIA`, sleutel = `data-model`): `fotos` (webp 1000 × 1000, `assets/img/t-<slug>-<n>.webp`, met een kort label zoals "Klep open" of "Buitenunit") en `video` (de officiële merkvideo op YouTube: `youtube`-id, titel, kanaal). De miniaturen wisselen de hoofdfoto; de video laadt pas als de bezoeker op afspelen tikt (youtube-nocookie). De bronnen per foto staan in `voorbeeld/media/` (buiten git).

Tikt de bezoeker een kleur aan, dan gaat die ook mee, bv. "Daikin Emura (zwart, 3,5 kW)". Op een toestelpagina vragen ook de knop *Offerte aanvragen* bovenaan en de balk onderaan op de gsm een offerte voor dat toestel. Elders beginnen die knoppen een gewone aanvraag, zonder toestel.

### Zie dit toestel in een woonkamer (js/woonkamer.js)

Op de toestelpagina van elk wandmodel opent de kaart "Zie dit toestel in een woonkamer" (`.td-kamer` in `js/main.js`) een venster met de binnenunit op ware grootte aan de muur van een woonkamer in zes stijlen: Licht, Modern, Zand, Groen, Warm en Donker (`assets/img/kamer-<stijl>.webp`, 2336 × 1752). De kamers zijn met Higgsfield gemaakt (gpt_image_2_5): licht, donker en warm op 3-11-2026 (daarna op 4-11-2026 met de upscaler van Higgsfield 4× vergroot), modern, zand en groen op 4-11-2026 rechtstreeks op 2K, met de lichte kamer als voorbeeld zodat de zetel overal op dezelfde plek staat. De bronnen staan in `voorbeeld/woonkamer-2026-11-03/` en `-04/` (buiten git).

- **Scherpe binnenunits (Rim, 4-11-2026: "zo scherp als in de boekjes", en later die dag: "die witte rand moet weg en veel scherper").** Voor elk wandmodel en elke kleur is de beste rechte productfoto (zelfde keuze als `besteFoto`: "In <kleur>", "Vooraanzicht", "Klep dicht", "Binnenunit", anders de kleur- of kaartfoto) met Higgsfield vergroot naar 4096 px (2 credits per foto, 52 foto's) en bewaard op 2000 px in `voorbeeld/woonkamer-2026-11-04/bron-2000/<slug>.png` (buiten git). Het programma `voorbeeld/woonkamer-2026-11-04/knip.py` (Python, enkel Pillow) knipt ze uit: de achtergrond is alles wat bijna wit is en aan de rand vastzit, het bovenste grote stuk is de binnenunit, en de lichte zweem die de AI-vergroting rond het toestel laat (6 tot 10 px) wordt echt doorzichtig (per pixel: hoeveel lichter dan het binnenste van het toestel, en het wit wordt uit de kleur gehaald); losse stipjes gaan weg, de rand wordt een tikje zacht, een licht onscherp-masker, dan verkleinen naar 1600 px. Resultaat: `assets/img/wk-<slug>.webp` (1600 px breed, doorzichtige achtergrond). De tabel `KNIP` in `js/woonkamer.js` koppelt "model|kleur" (de kleur zoals op het bolletje) aan het bestand. Ontbreekt een bestand, dan knipt de site de gewone productfoto zelf (minder scherp, met de oude methode uit `js/zicht.js`). Nieuw toestel of nieuwe kleur: de foto vergroten, als 2000 px PNG in `bron-2000/` zetten, de slug in `knip-lijst.json` zetten, `python -I knip.py <slug>` draaien en de regel aan `KNIP` toevoegen. (De oude hulppagina `knip.html` werkte met de methode van de site en liet de zweem staan.)
- **Echte foto per toestel en kamer (Rims keuze van 4-11-2026 's avonds: "fotorealistisch per kamer").** Voor elk wandmodel en elke kleur (52) en elke kamer (6) staat een fotorealistisch beeld in `assets/img/wkf-<slug>-<kamer>.webp` (1600 x 1200, 312 stuks, 44 MB): het toestel hangt op dezelfde plek als in de geplakte versie, maar met echt licht, schaduw en spiegeling, gemaakt met Higgsfield (Nano Banana 2.1, 2K, 2 credits per beeld, 624 credits in totaal; het toestel met de geplakte uitsnede als beeld 1 en de productfoto als beeld 2). De site toont die foto als ze bestaat (`laadFoto` in `js/woonkamer.js`); slepen kan dan niet (de plek staat vast), de uitleg zegt "Zo hangt hij in deze kamer, op ware grootte." Bestaat ze niet (nieuw toestel), dan tekent de site de uitsnede zoals hieronder en kan de klant wel slepen. Nieuw toestel: `voorbeeld/woonkamer-2026-11-04/foto/maak-invoer.py` maakt de invoerbeelden en prompts, daarna uploaden en genereren via de Higgsfield-MCP (zie `jobs.py`, `maak-batch.py`) en `maak-webp.py` zet de uitkomst om. De 312 bronbeelden (PNG, 2400 x 1792) staan in `voorbeeld/woonkamer-2026-11-04/foto/uit/` (buiten git).
- **Rechte vooraanzichten voor toestellen zonder rechte merkfoto (4-11-2026).** Tien toestellen (Toshiba Haori en Shorai Edge, MHI ZSP, ZS Premium en ZSX Diamond Hyper in alle kleuren, LG DualCool WZ) bestaan alleen schuin gefotografeerd. Met Higgsfield (Nano Banana 2.1, 2K, prompt "orthographic front elevation", 2 credits) is uit de schuine foto een recht vooraanzicht gemaakt: `voorbeeld/woonkamer-2026-11-04/foto/recht.py haal <slug>=<url>` bewaart het in `foto/recht/` en als `bron-2000/<slug>.png` (vierkant 2000 px), waarna `knip.py <slug>` de uitsnede en `maak-invoer.py` de invoerbeelden vernieuwt. Nieuw toestel zonder rechte foto: dezelfde weg.
- **Scherp op het scherm.** De canvas krijgt precies zoveel pixels als ze op het scherm inneemt, maal de pixeldichtheid (tot 3x), en de uitsnede wordt in stappen gehalveerd tot ze hoogstens dubbel zo groot is als nodig (`knipVoor` in `js/woonkamer.js`). Vroeger tekende de site op 2336 px en verkleinde de browser dat via CSS, wat wazig en korrelig oogde.
- **Slepen.** De klant sleept het toestel met de vinger of de muis naar de plek die hij wil (ook met de pijltjestoetsen: 2 cm per tik, 10 cm met Shift). De grootte blijft de ware grootte (Rims keuze: niet verkleinen of vergroten). De plek blijft dezelfde bij het wisselen van kamer of kleur. "Zet terug in het midden" zet het toestel op de vaste plek (`PLEK`: x, y als deel van de foto; schaal `m` = deel van de fotobreedte per meter, gemeten aan de zetel van ± 2,2 m; 0,9 m als breedte van het toestel, de Artcool Gallery 0,6 m in `BREEDTE_PER_MODEL`).
- Heeft het toestel kleurbolletjes, dan kan de klant in het venster van kleur wisselen. Knop "Offerte voor dit model" gaat naar het formulier met het toestel, de kleur en het vermogen ingevuld. Geen bewaar- of deelknop en geen tweede binnenunit (Rims keuzes van 4-11-2026; later uit te breiden).

### Plan uw plaatsing (js/zicht.js, geparkeerd tot december 2026)

Op elke toestelpagina opent de kaart "Plan uw plaatsing bij u thuis" (`.td-kamer`, gebouwd in `js/main.js`) een venster waarin de klant in vier stappen zijn eigen plaatsingsplan maakt (Rims keuzes van 3-11-2026), met twee tabbladen: **Met eigen foto's** en **In een 3D-huis**.

1. **Binnenunit(s).** Per kamer (tot 3, voor een multi-split; "+ Kamer", nog eens tikken op de kamer wisselt de naam). Op een foto van de muur sleept de klant de binnenunit (uit de productfoto geknipt: alles wat wit is en aan de rand vastzit wordt doorzichtig; de meeste kaartfoto's tonen een set, het bovenste grote stuk is de binnenunit). In het 3D-huis sleept hij een schim van de binnenunit op de muur waar ze aan de binnenkant komt. Een cassette, kanaal- of plafondunit en een losse buitenunit krijgen enkel de kamernamen.
2. **Buitenunit.** Op een foto van de gevel: slepen, en kiezen hoe hij staat (muurbeugel, balk op de grond, plat dak, anders; de beugel of balk wordt mee getekend). In het 3D-huis volgt de montage uit de plek: tegen een muur = muurbeugel, op de grond = balk, op het platte dak van de aanbouw = balk. Voor de buitenunit gebruikt de site de foto met label "Buitenunit" uit `js/toestel-media.js`, anders het onderste stuk van de kaartfoto, anders de losse buitenunit van het merk (`MERK_BUITEN`).
3. **Leiding en goot.** Op de foto tikt de klant per kamer de doorvoer en de hoekpunten aan; het laatste stuk loopt naar de buitenunit. In het 3D-huis tekent de site de goot zelf: van de doorvoer verticaal naar de hoogte van de buitenunit, dan langs de muren (met hoekpunten) ernaartoe, bij een plat dak ook over het dak. Kleur: wit, bruin, zwart, antraciet. Geschatte lengte (op de foto geschaald op de breedte van de buitenunit, 0,85 m) met de zin "5 m leiding zit in de richtprijs; meer rekenen we na het plaatsbezoek". Per kamer kan "Geen goot zichtbaar" (leiding binnenin).
4. **Overzicht.** Het lijstje plus één beeld met alle foto's (of het 3D-beeld) onder elkaar. "Stuur naar Rim" opent op een gsm het deelmenu (WhatsApp) met dat beeld; op een computer wordt het bewaard en opent WhatsApp met de tekst. "Neem op in mijn offerteaanvraag" zet het lijstje in `window.rtPlan`: het formulier toont het onder het gekozen toestel (`#calc-plan`), stuurt het mee als veld `plaatsingsplan` (ook in de aanvulling) en in de WhatsApp-tekst van de aanvraag.

De foto's blijven in de browser: niets gaat naar een server tot de klant zelf deelt. three.js (r128, cdnjs) laadt pas als de klant het 3D-huis opent; het huis (voorgevel, zijgevel, aanbouw met plat dak), de texturen en de buitenunit zijn in code getekend. Zodra het 3D-model van de buitenunit uit Higgsfield klaar is: het GLB-bestand in `assets/3d/` zetten en de naam in `MODEL_3D` bovenaan `js/zicht.js` invullen (`laadModel` vervangt dan de getekende unit).

## Reviews

De pagina `#reviews` (menu: Reviews) toont de reviews van het Google-bedrijfsprofiel van Reijners Technics.

- **Inhoud:** enkel `assets/data/reviews.json` (`score`, `aantal`, `bijgewerkt` en per review `naam`, `sterren`, `datum` als JJJJ-MM-DD, `tekst`, `antwoord` en `fotos`: de foto's die de klant bij zijn review plaatste, als `assets/img/rev-<naam>-<n>.webp` (1200 breed) met een kleine `-k.webp`; een tik opent ze in de fotoviewer). `js/reviews.js` tekent daaruit de score, de sterren en de kaarten (12 per keer, daarna "Toon meer reviews"; bij minder dan 3 reviews één smalle kolom). Reviews letterlijk overnemen: nooit verzinnen, inkorten of herschrijven. De prijsaanduiding die Google soms bij een review toont, komt niet op de site (geen prijzen).
- **Knoppen:** "Schrijf een review op Google" (`https://search.google.com/local/writereview?placeid=ChIJCdgXrd-Ito8ReUS_xt11DDs`) en "Bekijk ons profiel op Google". Het kenmerk van het profiel (place id) is `ChIJCdgXrd-Ito8ReUS_xt11DDs`.
- **Automatisch bijwerken (Rims keuze van 25-11-2026: de volledige koppeling):** via de Google Business Profile API, die alle reviews van het eigen profiel geeft. Google moet de toegang eerst goedkeuren (aanvraag "Application for Basic API Access"; voorwaarden: profiel minstens 60 dagen geverifieerd en actief, een website bij het profiel, een project in Google Cloud). Na de goedkeuring komt er een dagelijkse taak op GitHub die `assets/data/reviews.json` bijwerkt. Tot dan wordt het bestand met de hand bijgewerkt vanaf het profiel op Google.
- Het bestand staat onder `assets/`, zodat de upload naar Combell (`.github/workflows/deploy-combell.yml`, kopieert `css`, `js` en `assets`) het meeneemt.

## Voor Google

- `robots.txt` en `sitemap.xml` (enkel het echte adres: de #-adressen zijn voor Google geen pagina's), `site.webmanifest` en de iconen in `assets/img/` (`favicon-32.png`, `icoon-192.png`, `icoon-512.png`, `apple-touch-icon.png`) plus `favicon.ico`.
- In de `<head>` van `index.html`: de canonical, Open Graph en Twitter-cards (deelfoto `assets/img/deelfoto-reijners-technics.jpg`, 1200 × 630) en de structured data (JSON-LD, HVACBusiness + WebSite) met enkel gegevens uit `CLAUDE.md`. Nakijken na het online zetten: https://search.google.com/test/rich-results.
- `404.html` toont Vercel zelf bij een onbestaand adres. `vercel.json` zet drie veilige headers.
- **Eigen domein:** sinds 25-11-2026 is `https://reijnerstechnics.be` het echte adres voor Google: het staat in `index.html` (head, commentaar EIGEN DOMEIN), `sitemap.xml` en `robots.txt`. Het vercel.app-adres toont dezelfde site en wijst via de canonical naar reijnerstechnics.be.

## Online zetten

Upload de volledige map naar de webhost, zodat `index.html` in de hoofdmap staat. Laat weg wat enkel voor het werken aan de site dient: `.git`, `.claude`, `CLAUDE.md` en `voorbeeld`. Werkt ook met Netlify, Vercel, Cloudflare Pages of GitHub Pages zonder extra instellingen.

De site staat op twee adressen:

- **Vercel** (`website-reijners-technics.vercel.app`): gaat vanzelf online bij elke push naar `main`.
- **Combell** (`https://reijnerstechnics.be`, het echte adres): met de hand starten op GitHub, Actions > "Deploy Reijners Technics to Combell" > Run workflow (of `gh workflow run deploy-combell.yml --ref main`). De taak verstuurt enkel de bestanden die veranderd zijn sinds de vorige upload en haalt verwijderde bestanden ook op de server weg; de server onthoudt de versie in `.laatste-upload`. De pagina's (`index.html`, `404.html`) gaan als laatste. "volledig" aanvinken verstuurt alles opnieuw (ongeveer 8 minuten); het veld "vanaf" is enkel voor de allereerste keer.
- Bij elke wijziging die online gaat: verhoog `?v=...` bij `css/style.css` en de scripts in `index.html` (commentaar VERSIE), anders toont de browser van een terugkerende bezoeker nog de oude opmaak.

## Team van agents (Claude Code)

`CLAUDE.md` is het projectgeheugen: wat het bedrijf doet, de huisstijl, de toon en de vaste werkwijze (eerst een voorbeeld, pas online na akkoord). In `.claude/agents/` staat het team dat aan de site werkt: de `projectleider` (hoofdagent die de anderen aanstuurt), `ux-adviseur`, `ui-ontwerper`, `seo-specialist`, `toestellenbeheerder`, `tekstschrijver` en `tester`. Open een nieuwe Claude Code-sessie in deze map om ze te gebruiken; vraag gewoon wat je wilt veranderen, of noem een agent bij naam.

## AI-chat

De chatknop werkt alleen in de versie die bij Claude gepubliceerd is. Op een eigen host blijft hij automatisch verborgen.
