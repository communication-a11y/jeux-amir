/* Appli d'Amir : petits jeux de moyenne section, tout à la voix et au doigt. */
"use strict";
var CLE = "amir-exercices-v1";
var app = document.getElementById("app");
var JEUX = [
  { id: "jumelles", dom: 0, nom: "Les lettres jumelles", txt: "H h", nb: 5, q: qJumelle },
  { id: "cases", dom: 0, nom: "Remplir les cases", txt: "▢▢▢", nb: 3, q: qCases },
  { id: "lettres-mot", dom: 0, nom: "Les lettres du mot", txt: "lion", nb: 3, q: qLettresMot },
  { id: "lettres", dom: 0, nom: "Trouver la lettre", txt: "M", nb: 5, q: qTrouveLettre },
  { id: "dire", dom: 0, nom: "Dire la lettre", ic: "🗣️", nb: 5, q: qDire, libre: true },
  { id: "alphabet", dom: 0, nom: "L'alphabet", txt: "ABC", nb: 1, q: qAlphabet, libre: true },
  { id: "prenom", dom: 0, nom: "Mon prénom", txt: PRENOM.toUpperCase(), nb: 2, q: qPrenom },
  { id: "chemins", dom: 1, nom: "Les chemins", ic: "🐝", nb: 4, q: qChemin },
  { id: "lettres-trace", dom: 1, nom: "Écrire les lettres", txt: "A", nb: 4, q: qLettre },
  { id: "chiffres-trace", dom: 1, nom: "Écrire les chiffres", txt: "3", nb: 4, q: qChiffre },
  { id: "reconnaitre", dom: 2, nom: "Trouver le nombre", txt: "5", nb: 5, q: qNombre, niv0: 2 },
  { id: "compter", dom: 2, nom: "Compter", ic: "🍓", nb: 5, q: qCompter, niv0: 2 },
  { id: "des", dom: 2, nom: "Les dés", ic: "🎲", nb: 5, q: qDe },
  { id: "pirogue", dom: 2, nom: "Remplir la pirogue", ic: "🐟", nb: 4, q: qPirogue, niv0: 2 },
  { id: "plus-moins", dom: 2, nom: "Plus ou moins", ic: "🎈", nb: 5, q: qPlus },
  { id: "manque", dom: 2, nom: "Le nombre qui manque", txt: "1 ? 3", nb: 5, q: qManque },
  { id: "suites", dom: 2, nom: "Les suites", txt: "●▲●", nb: 5, q: qSuite },
  { id: "formes", dom: 2, nom: "Formes et couleurs", txt: "■", nb: 5, q: qForme },
  { id: "mots", dom: 3, nom: "Les mots", ic: "🐘", nb: 5, q: qMot },
  { id: "syllabes", dom: 3, nom: "Les syllabes", ic: "👏", nb: 5, q: qSyllabe },
  { id: "rimes", dom: 3, nom: "Les rimes", ic: "🎵", nb: 4, q: qRime },
  { id: "premier-son", dom: 3, nom: "Le premier son", ic: "👂", nb: 4, q: qSon }
];
var DOMAINES = [
  { nom: "Les lettres", c: "#1f5fbf", b: "#ffffff", ic: "A a" },
  { nom: "Tracer", c: "#d7263d", b: "#f2b705", ic: "✏️" },
  { nom: "Les nombres", c: "#2a8f4f", b: "#ffffff", ic: "1 2 3" },
  { nom: "Les mots et les sons", c: "#f2b705", b: "#1f5fbf", ic: "👂" }
];
var MER = ["🐠", "🐟", "🐡", "🐙", "🐬", "🐳", "🐢", "🐚", "🦀", "🦐", "🦑", "🐋"];

/* ---------- mémoire ---------- */
var etat = { niv: {}, suite: {}, journal: [], mer: [], conf: {}, missions: [] };
try { etat = Object.assign(etat, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} }
function niveau(j) { return etat.niv[j.id] || j.niv0 || 1; }

/* ---------- outils ---------- */
function h(tag, attrs) {
  var el = document.createElement(tag), k, i;
  for (k in attrs || {}) {
    if (attrs[k] == null) continue;
    if (k === "html") el.innerHTML = attrs[k]; else if (k === "text") el.textContent = attrs[k];
    else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
    else el.setAttribute(k, attrs[k]);
  }
  for (i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c) el.appendChild(c); });
  return el;
}
function hasard(n) { return Math.floor(Math.random() * n); }
function entre(a, b) { return a + hasard(b - a + 1); }
function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = hasard(i + 1), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
/* tire un élément sans répéter ceux déjà vus dans la partie */
function tirer(liste, cle) {
  var r = liste.filter(function (x) { return partie.vus.indexOf(cle(x)) < 0; });
  if (!r.length) { partie.vus = []; r = liste; }
  var x = r[hasard(r.length)]; partie.vus.push(cle(x)); return x;
}
function nombresAutour(n, max, combien) {
  var t = []; for (var i = 1; i <= max; i++) if (i !== n) t.push(i);
  t = melanger(t).sort(function (a, b) { return Math.abs(a - n) - Math.abs(b - n); }).slice(0, combien + 1);
  return melanger(melanger(t).slice(0, combien).concat(n));
}

/* ---------- voix ---------- */
var ctx = null, source = null, jeton = 0, tampons = {};
function audio() {
  if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function taire() { jeton++; if (source) { try { source.stop(); } catch (e) {} source = null; } }
/* dire(["phrase", "mot", …], avant(i), fin) : enchaîne les enregistrements */
function dire(liste, fin, avant) {
  taire(); var moi = jeton, i = 0; liste = [].concat(liste);
  (function suivant() {
    if (moi !== jeton) return;
    if (i >= liste.length) { if (avant) avant(-1); if (fin) fin(); return; }
    var t = liste[i]; if (avant) avant(i); i++;
    jouer(t, moi, function () { setTimeout(suivant, 180); });
  })();
}
function jouer(t, moi, fin) {
  var c = audio(), b64 = (window.SONS || {})[t], fait = false;
  function ok() { if (!fait) { fait = true; fin(); } }
  if (!b64) console.warn("Son manquant : " + t);
  if (!c || !b64) { setTimeout(ok, 700); return; }
  function lire(buf) {
    if (moi !== jeton) return;
    source = c.createBufferSource(); source.buffer = buf; source.connect(c.destination); source.onended = ok; source.start(0);
    setTimeout(ok, buf.duration * 1000 + 400); // filet si le son est bloqué
  }
  if (tampons[t]) return lire(tampons[t]);
  var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  c.decodeAudioData(u.buffer, function (buf) { tampons[t] = buf; lire(buf); }, ok);
}

/* ---------- dessins ---------- */
function pirogue(c, b) {
  return '<svg viewBox="0 0 400 130" aria-hidden="true"><path d="M6 14 C60 62 340 62 394 14 C380 84 330 118 270 118 L130 118 C70 118 20 84 6 14Z" fill="' + c + '"/>' +
    '<path d="M16 42 C80 84 320 84 384 42 C380 52 376 60 370 68 C300 100 100 100 30 68 C24 60 20 52 16 42Z" fill="' + b + '"/>' +
    [90, 145, 200, 255, 310].map(function (x) { var y = 78 - Math.pow((x - 200) / 110, 2) * 8 + 4; return '<path d="M' + (x - 13) + ' ' + y + ' l13 -11 l13 11 l-13 11z" fill="' + c + '"/>'; }).join("") +
    '<path d="M6 14 C60 62 340 62 394 14" fill="none" stroke="#16313d" stroke-width="5" stroke-linecap="round"/></svg>';
}
function forme(f, coul) {
  var d = { "rond": '<circle cx="50" cy="50" r="38"/>', "carré": '<rect x="14" y="14" width="72" height="72"/>', "triangle": '<path d="M50 12 L90 84 L10 84Z"/>', "rectangle": '<rect x="6" y="27" width="88" height="46"/>' };
  return '<svg class="forme" viewBox="0 0 100 100" fill="' + coul + '">' + d[f] + "</svg>";
}
function groupe(e, n) {
  var s = '<span class="groupe' + (n > 6 ? " serre" : "") + '">';
  for (var i = 0; i < n; i++) s += '<span class="objet">' + e + "</span>";
  return s + "</span>";
}

/* ---------- écrans ---------- */
function barre(retour, consigne) {
  return h("header", { class: "barre" },
    h("button", { class: "rond", "aria-label": "Retour", onclick: retour, html: '<svg viewBox="0 0 24 24"><path d="M15 4 L7 12 L15 20"/></svg>' }),
    h("p", { class: "consigne", id: "consigne", text: consigne || "" }),
    h("button", { class: "rond son", id: "redire", "aria-label": "Réécouter", html: '<svg viewBox="0 0 24 24"><path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4Z M16.5 8.5 C18.5 10.5 18.5 13.5 16.5 15.5 M19 6 C22.5 9.5 22.5 14.5 19 18"/></svg>' }));
}
function ecran(classe) { app.innerHTML = ""; app.className = classe; window.scrollTo(0, 0); }
function accueil() {
  partie = null; mission = null; taire(); ecran("accueil");
  var mer = h("div", { class: "mer", "aria-hidden": "true" });
  etat.mer.slice(-24).forEach(function (a, i) {
    mer.appendChild(h("span", { text: a, style: "left:" + (4 + (i * 37) % 90) + "%;top:" + (6 + (i * 23) % 84) + "%;animation-delay:-" + (i * 0.7) + "s" }));
  });
  var appui, parent = h("button", { class: "parent", text: "Parents" });
  function debut() { parent.classList.add("appui"); appui = setTimeout(espaceParent, 1500); }
  function stop() { parent.classList.remove("appui"); clearTimeout(appui); }
  parent.addEventListener("pointerdown", debut); ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { parent.addEventListener(e, stop); });
  app.appendChild(h("div", { class: "ciel" },
    h("h1", { text: "Bonjour " + PRENOM + " !", onclick: function () { dire("Bonjour " + PRENOM + " ! Choisis une pirogue."); } }), parent));
  app.appendChild(h("button", { class: "mission", onclick: lancerMission }, h("span", { class: "soleil", text: "☀️" }), h("span", { text: "Ma mission du jour" }), h("span", { class: "fait-j", text: etat.missions.indexOf(jour()) >= 0 ? "✔" : "" })));
  app.appendChild(h("div", { class: "flotte" }, mer, DOMAINES.map(function (d, i) {
    return h("button", { class: "pirogue p" + i, onclick: function () { domaine(i, true); } },
      h("span", { class: "charge", text: d.ic }), h("span", { class: "coque", html: pirogue(d.c, d.b) }), h("span", { class: "nom", text: d.nom }));
  })));
}
function domaine(i, parler) {
  partie = null; mission = null; ecran("domaine d" + i);
  app.appendChild(barre(accueil, DOMAINES[i].nom));
  document.getElementById("redire").onclick = function () { dire(DOMAINES[i].nom + "."); };
  app.appendChild(h("div", { class: "jeux" }, JEUX.filter(function (j) { return j.dom === i; }).map(function (j) {
    var n = niveau(j);
    return h("button", { class: "jeu", onclick: function () { lancer(j); } },
      h("span", { class: "vignette" + (j.txt ? " txt" : "") + (j.txt && j.txt.length > 2 ? " long" : ""), text: j.txt || j.ic }), h("span", { class: "nom", text: j.nom }),
      h("span", { class: "points", "aria-label": "Niveau " + n, html: [1, 2, 3].map(function (k) { return '<i class="' + (k <= n ? "plein" : "") + '"></i>'; }).join("") }));
  })));
  if (parler) dire(DOMAINES[i].nom + ".");
}

/* ---------- déroulement d'une partie ---------- */
var partie = null;
function jour() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function lancer(j) { partie = { jeu: j, i: 0, bons: 0, vus: [], niv: niveau(j), nb: mission ? Math.min(3, j.nb) : j.nb, duree: 0 }; question(); }
/* mission : trois jeux très courts, un de lettres, un de nombres, un de tracé ou de sons ; le moins réussi passe d'abord */
var mission = null;
function bilan(j) { var t = etat.journal.filter(function (x) { return x.j === j.id; }).slice(-3), b = 0, n = 0; t.forEach(function (x) { b += x.b; n += x.t; }); return n ? b / n : 0.5; }
function moinsJoue(ids) {
  var l = melanger(ids.map(function (id) { return JEUX.filter(function (j) { return j.id === id; })[0]; })), hier = etat.journal.slice(-3).map(function (x) { return x.j; });
  function note(j) { return bilan(j) + (hier.indexOf(j.id) >= 0 ? 1 : 0); } // pas deux fois de suite le même jeu
  return l.sort(function (x, y) { return note(x) - note(y); })[0];
}
function lancerMission() {
  mission = { k: 0, jeux: [moinsJoue(["jumelles", "cases", "lettres-mot", "lettres"]), moinsJoue(["reconnaitre", "compter", "des", "pirogue", "manque"]), moinsJoue(["lettres-trace", "chemins", "chiffres-trace", "syllabes", "rimes", "premier-son"])] };
  etapeMission("Voici ta mission. Trois petits jeux.");
}
function etapeMission(phrase) {
  var m = mission; ecran("fin etape");
  app.appendChild(h("div", { class: "etapes" }, m.jeux.map(function (j, i) { return h("span", { class: i < m.k ? "plein" : i === m.k ? "ici" : "", text: i < m.k ? "🐟" : String(i + 1) }); })));
  app.appendChild(h("button", { class: "gros", text: "C'est parti", onclick: function () { lancer(m.jeux[m.k]); } })); dire(phrase);
}
function question() {
  var p = partie, j = p.jeu; p.rate = 0; p.fini = false; p.t0 = Date.now(); ecran("partie");
  app.appendChild(barre(function () { taire(); if (mission) accueil(); else domaine(j.dom); }));
  p.zone = h("div", { class: "zone " + j.id }); app.appendChild(p.zone);
  var pas = ""; for (var k = 0; k < p.nb; k++) pas += '<i class="' + (k < p.i ? "plein" : k === p.i ? "ici" : "") + '"></i>';
  app.appendChild(h("div", { class: "avance", html: pas }));
  j.q(p.niv);
}
/* affiche la consigne et la dit ; son peut différer du texte affiché */
function consigne(texte, sons, avant) {
  document.getElementById("consigne").textContent = texte;
  var p = partie; p.redire = function () { dire(sons || texte, null, avant); };
  document.getElementById("redire").onclick = p.redire; p.redire();
}
function reussi(phrase) {
  var p = partie; if (p.fini) return; p.fini = true; if (!p.rate) p.bons++; p.duree += Math.min(180, (Date.now() - p.t0) / 1000);
  var felicite = ["Bravo !", "Oui, c'est ça !", "Très bien !", "Bien joué !"][hasard(4)];
  dire(phrase ? [phrase, felicite] : felicite, function () {
    if (partie !== p) return;
    p.i++; if (p.i < p.nb) question(); else finPartie();
  });
}
function rate() { var p = partie; p.rate++; dire("Essaie encore.", function () { if (partie === p && !p.fini) p.redire(); }); }
/* cartes à choisir : [{html, bon, dit}] */
function choix(liste, classe) {
  var boite = h("div", { class: "choix n" + liste.length + " " + (classe || "") }), p = partie, bon;
  liste.forEach(function (c) {
    var b = h("button", { class: "carte", html: c.html, "data-bon": c.bon ? "1" : null });
    if (c.bon) bon = b;
    b.onclick = function () {
      if (p.fini || b.classList.contains("non")) return;
      if (c.bon) { b.classList.add("oui"); reussi(c.dit); }
      else { b.classList.add("non"); if (c.lettre) confusion(c.voulue, c.lettre); else rate(); if (p.rate >= 2) bon.classList.add("aide"); }
    };
    boite.appendChild(b);
  });
  p.zone.appendChild(boite); return boite;
}
function finPartie() {
  var p = partie, j = p.jeu, reussite = p.bons / p.nb;
  etat.journal.push({ d: jour(), j: j.id, n: p.niv, b: p.bons, t: p.nb, s: Math.round(p.duree / p.nb) }); etat.journal = etat.journal.slice(-400);
  etat.suite[j.id] = reussite >= 0.8 ? (etat.suite[j.id] || 0) + 1 : 0;
  if (etat.suite[j.id] >= 2 && p.niv < 3 && !j.libre) { etat.niv[j.id] = p.niv + 1; etat.suite[j.id] = 0; } // deux bonnes parties de suite → niveau suivant
  if (mission && ++mission.k < mission.jeux.length) { sauver(); return etapeMission("Un jeu de fini !"); }
  var finie = !!mission; if (finie) etat.missions.push(jour());
  var a = MER[etat.mer.length % MER.length]; etat.mer.push(a); sauver();
  ecran("fin");
  app.appendChild(h("div", { class: "prise" }, h("span", { class: "animal", text: a }), h("span", { class: "coque", html: pirogue(DOMAINES[j.dom].c, DOMAINES[j.dom].b) })));
  if (finie) app.appendChild(h("div", { class: "suite" }, h("button", { class: "gros", text: "Fini !", onclick: accueil })));
  else app.appendChild(h("div", { class: "suite" },
    h("button", { class: "gros", text: "Rejouer", onclick: function () { lancer(j); } }),
    h("button", { class: "gros second", text: "Autre jeu", onclick: function () { domaine(j.dom); } })));
  dire(finie ? "Mission finie ! Bravo " + PRENOM + " !" : "Bravo " + PRENOM + " ! Tu as pêché un nouvel animal.");
}

/* ---------- tracer ---------- */
function tracer(traits, large, opt) {
  var p = partie, NS = "http://www.w3.org/2000/svg", W = large ? 200 : 100, tol = large ? 15 : 14;
  var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " 120"); svg.setAttribute("class", "trace");
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; }
  traits.forEach(function (d) { el("path", { d: d, class: "fond" }); });
  traits.forEach(function (d) { el("path", { d: d, class: "pointille" }); });
  var faits = traits.map(function (d) { return el("path", { d: d, class: "fait" }); });
  if (opt && opt.a) { var m = faits[0], f = m.getPointAtLength(m.getTotalLength()); var ta = el("text", { x: f.x, y: f.y, class: "image" }); ta.textContent = opt.a; }
  var depart = el("circle", { r: opt && opt.de ? 0 : 6.5, class: "depart" }), mobile = opt && opt.de ? el("text", { class: "image" }) : null;
  if (mobile) mobile.textContent = opt.de;
  p.zone.appendChild(svg);
  var n = 0, pos = 0, L = 0, actif = false, dernier = null;
  function placer() {
    var pt = faits[n].getPointAtLength(pos); depart.setAttribute("cx", pt.x); depart.setAttribute("cy", pt.y);
    if (mobile) { mobile.setAttribute("x", pt.x); mobile.setAttribute("y", pt.y); }
    faits[n].style.strokeDasharray = pos + " 2000"; faits[n].style.opacity = pos > 0 ? 1 : 0;
  }
  function trait() { L = faits[n].getTotalLength(); pos = 0; placer(); }
  faits.forEach(function (f) { f.style.opacity = 0; }); trait();
  function point(e) { var r = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(r); }
  /* avance le long du chemin tant que le doigt en reste proche ; on ne peut pas sauter un morceau */
  function avancer(q) {
    var meilleur = -1, dmin = tol;
    for (var s = pos; s <= Math.min(L, pos + 16); s += 1) { var c = faits[n].getPointAtLength(s), d = Math.hypot(c.x - q.x, c.y - q.y); if (d < dmin) { dmin = d; meilleur = s; } }
    if (meilleur > pos) { pos = meilleur; placer(); }
    if (pos >= L - 5) {
      pos = L; placer(); faits[n].style.strokeDasharray = "none";
      if (n + 1 < traits.length) { n++; actif = false; trait(); } else { actif = false; depart.style.display = "none"; svg.classList.add("complet"); reussi(); }
    }
  }
  svg.addEventListener("pointerdown", function (e) { if (p.fini) return; audio(); actif = true; dernier = point(e); try { svg.setPointerCapture(e.pointerId); } catch (x) {} avancer(dernier); e.preventDefault(); });
  svg.addEventListener("pointermove", function (e) {
    if (!actif || p.fini) return; var q = point(e), pas = Math.max(1, Math.ceil(Math.hypot(q.x - dernier.x, q.y - dernier.y) / 4)), a = dernier;
    for (var i = 1; i <= pas && actif; i++) avancer({ x: a.x + (q.x - a.x) * i / pas, y: a.y + (q.y - a.y) * i / pas });
    dernier = q;
  });
  ["pointerup", "pointercancel"].forEach(function (t) { svg.addEventListener(t, function () { actif = false; }); });
}
function qChemin(n) {
  var c = tirer(CHEMINS.filter(function (x) { return x.niv === n; }), function (x) { return x.p; });
  tracer([c.p], true, c); consigne("Suis le chemin avec ton doigt.");
}
var LETTRES_NIV = ["ILTEFH", "AMIRVNXZ", "COUDPBRSJGQKYW"];
function qLettre(n) {
  var l = tirer(LETTRES_NIV[n - 1].split(""), String);
  tracer(LETTRES[l]); consigne("Trace la lettre " + l + ".", partie.i ? null : ["Trace la lettre " + l + ".", "Commence au point vert."]);
}
function qChiffre(n) {
  var c = tirer([[1, 4, 7], [1, 2, 3, 4, 7], [2, 3, 5, 6, 8, 9]][n - 1], String);
  tracer(CHIFFRES[c]); consigne("Trace le chiffre " + c + ".", partie.i ? null : ["Trace le chiffre " + c + ".", "Commence au point vert."]);
}

/* ---------- nombres ---------- */
var OBJETS = ["🍓", "🍌", "🐟", "🎈", "⭐", "🐢", "🍋", "🚗", "🌸", "⚽"];
var MAXI = [0, 4, 6, 10];
function suiteNombres(max, min) { var t = []; for (var i = min || 1; i <= max; i++) t.push(i); return t; }
function cartesNombres(n, max, nb, dit) { return nombresAutour(n, max, nb).map(function (x) { return { html: '<b class="chiffre">' + x + "</b>", bon: x === n, dit: dit ? String(n) : null }; }); }
function qCompter(niv) {
  var n = tirer(suiteNombres(MAXI[niv], niv > 1 ? 2 : 1), String), p = partie, e = OBJETS[hasard(OBJETS.length)];
  var g = h("div", { class: "a-compter", html: groupe(e, n) }), k = 0; p.zone.appendChild(g);
  // toucher un objet le marque et dit le nombre : on compte avec le doigt
  [].forEach.call(g.querySelectorAll(".objet"), function (o) { o.onclick = function () { if (p.fini || o.classList.contains("vu")) return; o.classList.add("vu"); dire(String(++k)); }; });
  choix(cartesNombres(n, MAXI[niv], niv > 1 ? 3 : 2, true), "ligne"); consigne("Combien y en a-t-il ?");
}
function qNombre(niv) {
  var n = tirer(suiteNombres(MAXI[niv]), String);
  choix(cartesNombres(n, MAXI[niv], [2, 3, 5][niv - 1])); consigne("Touche le " + n + ".");
}
function qPirogue(niv) {
  var n = tirer(suiteNombres([0, 3, 6, 10][niv], niv > 1 ? 2 : 1), String), p = partie, total = n + entre(2, 3), i;
  var bord = h("div", { class: "bord" }), eau = h("div", { class: "eau" });
  for (i = 0; i < total; i++) (function () { var o = h("button", { class: "poisson", text: "🐟", onclick: function () { if (p.fini) return; (o.parentNode === eau ? bord : eau).appendChild(o); } }); eau.appendChild(o); })();
  p.zone.appendChild(h("div", { class: "barque" }, bord, h("span", { class: "coque", html: pirogue("#1f5fbf", "#f2b705") })));
  p.zone.appendChild(eau);
  p.zone.appendChild(h("button", { class: "gros valide", "aria-label": "J'ai fini", html: '<svg viewBox="0 0 24 24"><path d="M4 13 L10 19 L20 6"/></svg>', onclick: function () { if (p.fini) return; if (bord.children.length === n) reussi(); else rate(); } }));
  consigne("Mets " + n + (n > 1 ? " poissons" : " poisson") + " dans la pirogue.");
}
function de(n) {
  var P = { 1: [[50, 50]], 2: [[28, 72], [72, 28]], 3: [[26, 74], [50, 50], [74, 26]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [28, 50], [28, 76], [72, 24], [72, 50], [72, 76]] };
  return '<svg class="de" viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="16" fill="#fff" stroke="#16313d" stroke-width="4"/>' + P[n].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9" fill="#16313d"/>'; }).join("") + "</svg>";
}
function qDe(niv) {
  var n;
  if (niv === 2) { n = tirer([1, 2, 3, 4, 5, 6], String); choix(nombresAutour(n, 6, 3).map(function (x) { return { html: de(x), bon: x === n }; })); partie.zone.insertBefore(h("b", { class: "chiffre seul", text: n }), partie.zone.firstChild); return consigne("Touche le dé qui montre " + n + "."); }
  n = niv === 1 ? tirer([1, 2, 3, 4, 5, 6], String) : tirer([4, 5, 6, 7, 8, 9, 10], String);
  var a = niv === 1 ? n : entre(Math.max(1, n - 6), Math.min(6, n - 1));
  partie.zone.appendChild(h("div", { class: "des-rang", html: de(a) + (a < n ? de(n - a) : "") }));
  choix(cartesNombres(n, niv === 1 ? 6 : 10, 3, true), "ligne"); consigne("Combien de points ?");
}
function qPlus(niv) {
  var plus = niv === 1 || hasard(2) === 0, a, b, e = OBJETS[hasard(OBJETS.length)];
  if (niv === 1) { a = entre(1, 2); b = a + entre(3, 4); } else if (niv === 2) { a = entre(1, 5); b = a + entre(2, 3); } else { a = entre(3, 8); b = a + entre(1, 2); }
  choix(melanger([{ html: groupe(e, a), bon: !plus }, { html: groupe(e, b), bon: plus }]), "grands");
  consigne(plus ? "Où y en a-t-il le plus ?" : "Où y en a-t-il le moins ?");
}
function qManque(niv) {
  var long = niv === 1 ? 3 : 4, max = [0, 5, 7, 10][niv], d = tirer(suiteNombres(max - long + 1), String), trou = niv === 1 ? long - 1 : hasard(long), n = d + trou;
  var f = h("div", { class: "frise" }); for (var i = 0; i < long; i++) f.appendChild(h("span", { class: i === trou ? "trou" : "", text: i === trou ? "?" : d + i }));
  partie.zone.appendChild(f); choix(cartesNombres(n, max, niv > 1 ? 3 : 2, true), "ligne"); consigne("Quel nombre manque ?");
}
function qSuite(niv) {
  var motif = [["AB"], ["AAB", "ABB"], ["ABC", "AABB"]][niv - 1]; motif = motif[hasard(motif.length)];
  var c = melanger(COULEURS).slice(0, 3), f = melanger(FORMES.slice(0, 3)), img = {}; ["A", "B", "C"].forEach(function (k, i) { img[k] = forme(f[i], c[i][1]); });
  var long = motif.length * 2 + hasard(motif.length), fr = h("div", { class: "frise suites-f" });
  for (var i = 0; i < long; i++) fr.appendChild(h("span", { html: img[motif[i % motif.length]] }));
  fr.appendChild(h("span", { class: "trou", text: "?" })); partie.zone.appendChild(fr);
  var bon = motif[long % motif.length], cles = niv === 1 ? ["A", "B"] : ["A", "B", "C"];
  choix(melanger(cles).map(function (k) { return { html: img[k], bon: k === bon }; }), "ligne"); consigne("Qu'est-ce qui vient après ?");
}
function qForme(niv) {
  var cs = COULEURS.slice(0, [4, 5, 6][niv - 1]), fs = FORMES.slice(0, niv === 1 ? 3 : 4), tout = [];
  fs.forEach(function (f) { cs.forEach(function (c) { tout.push({ f: f, c: c }); }); });
  var x = tirer(tout, function (t) { return t.f + t.c[0]; }), autres = melanger(tout.filter(function (t) { return t !== x; }));
  // au niveau 1 les leurres changent tout ; ensuite ils partagent la forme ou la couleur
  autres = autres.filter(function (t) { var meme = t.f === x.f || t.c === x.c; return niv === 1 ? !meme : meme; }).slice(0, niv === 1 ? 2 : 3);
  choix(melanger(autres.concat(x)).map(function (t) { return { html: forme(t.f, t.c[1]), bon: t === x }; })); consigne("Touche le " + x.f + " " + x.c[0] + ".");
}

/* ---------- mots et sons ---------- */
function cle(m) { return m.n; }
function image(m) { return '<span class="mot">' + m.e + "</span>"; }
function qMot(niv) {
  var m = tirer(MOTS, cle), l = melanger(MOTS.filter(function (x) { return x !== m; })).slice(0, [2, 3, 5][niv - 1]);
  choix(melanger(l.concat(m)).map(function (x) { return { html: image(x), bon: x === m }; })); consigne("Touche " + m.n + ".");
}
function modele(m) { partie.zone.appendChild(h("button", { class: "modele", html: image(m), "aria-label": m.n, onclick: function () { if (!partie.fini) dire(m.n); } })); }
function qSyllabe(niv) {
  var m = tirer(MOTS.filter(function (x) { return niv === 1 ? x.s === 1 || x.s === 3 : x.s > 0; }), cle); modele(m);
  choix((niv === 1 ? [1, 3] : [1, 2, 3]).map(function (k) { return { html: '<span class="mains">' + new Array(k + 1).join("<span>👏</span>") + "</span>", bon: k === m.s }; }), "ligne");
  consigne("Combien de syllabes entends-tu ?", ["Combien de syllabes entends-tu ?", m.n.replace(/^(le |la |l')/, "")]);
}
/* pour les sons, chaque image est nommée à voix haute pendant qu'elle s'allume */
function qParSon(champ, phrase, niv) {
  var m = tirer(MOTS.filter(function (x) { return x[champ] && MOTS.some(function (y) { return y !== x && y[champ] === x[champ]; }); }), cle);
  var bon = melanger(MOTS.filter(function (x) { return x !== m && x[champ] === m[champ]; }))[0];
  var faux = melanger(MOTS.filter(function (x) { return x[champ] && x[champ] !== m[champ]; })).slice(0, niv === 1 ? 1 : niv === 2 ? 2 : 3);
  modele(m); var l = melanger(faux.concat(bon));
  var b = choix(l.map(function (x) { return { html: image(x), bon: x === bon, dit: x.n }; }), "ligne");
  consigne(phrase + " " + m.n + " ?", [phrase, m.n].concat(l.map(cle)), function (i) { [].forEach.call(b.children, function (c, k) { c.classList.toggle("dite", k === i - 2); }); });
}
function qRime(niv) { qParSon("r", "Qu'est-ce qui rime avec", niv); }
function qSon(niv) { qParSon("d", "Qu'est-ce qui commence comme", niv); }

/* ---------- lettres ---------- */
function nomLettre(l) { return "lettre:" + l.toUpperCase(); }
function vignetteMot(x) { return x.c ? '<svg class="drapeau" viewBox="0 0 100 100"><path d="M22 8 L34 96" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/><path d="M23 12 C44 2 62 24 90 12 L84 52 C62 64 46 42 28 54Z" fill="' + x.c + '"/></svg>' : '<span class="mot">' + x.e + "</span>"; }
/* erreur de lettre : on nomme celle qu'il a touchée, puis celle qu'il cherche */
function confusion(voulue, prise, apres) {
  var p = partie, k = voulue + ">" + prise; p.rate++; etat.conf[k] = (etat.conf[k] || 0) + 1; sauver();
  var v = voulue.toUpperCase();
  dire([nomLettre(prise), LETTRES[v] ? "Touche la lettre " + v + "." : nomLettre(voulue)], apres);
}
function pieges(l, n) { return melanger((PROCHES[l] || "aeo").split("").filter(function (x) { return /[a-z]/.test(x); }).slice(0, Math.max(n, 3))).slice(0, n); }
/* les lettres qu'il confond reviennent plus souvent */
function lettreATravailler(liste) {
  var poids = []; liste.forEach(function (l) { var n = 1; for (var k in etat.conf) if (k.charAt(0) === l) n += Math.min(3, etat.conf[k]); while (n--) poids.push(l); });
  return tirer(poids, String);
}
function qJumelle(niv) {
  var l = lettreATravailler(["hnpeou", "hnpeourbdai", "abcdefghijklmnopqrstuvwxyz"][niv - 1].split(""));
  partie.zone.appendChild(h("button", { class: "modele", html: '<b class="chiffre">' + l.toUpperCase() + "</b>", onclick: function () { if (!partie.fini) dire(nomLettre(l)); } }));
  choix(melanger(pieges(l, niv === 1 ? 2 : 3).concat(l)).map(function (x) { return { html: '<b class="chiffre">' + x + "</b>", bon: x === l, dit: nomLettre(l), lettre: x, voulue: l }; }), "ligne");
  consigne("Trouve la même lettre en minuscule.", partie.i ? nomLettre(l) : ["Trouve la même lettre en minuscule.", nomLettre(l)]);
}
function qTrouveLettre(niv) {
  var t = ["amirhnpeo", "amirhnpeoubdlst", "abcdefghijklmnopqrstuvwxyz"][niv - 1].split(""), l = lettreATravailler(t), maj = niv === 1;
  choix(melanger(pieges(l, [2, 3, 3][niv - 1]).concat(l)).map(function (x) { return { html: '<b class="chiffre">' + (maj ? x.toUpperCase() : x) + "</b>", bon: x === l, lettre: x, voulue: l }; }));
  consigne("Touche la lettre " + l.toUpperCase() + ".", "Touche la lettre " + l.toUpperCase() + "."); document.getElementById("consigne").textContent = "Touche la lettre que tu entends.";
}
/* modèle en majuscules, cases vides dessous, étiquettes en minuscules */
function remplir(modele, lot, entete, phrase, sons) {
  var p = partie, i = 0, ratesIci = 0, haut = h("div", { class: "rang modele-r" }), bas = h("div", { class: "rang cases-r" }), boite = h("div", { class: "etiquettes" }), bs = [];
  modele.split("").forEach(function (l) { haut.appendChild(h("span", { text: l })); bas.appendChild(h("span", {})); });
  function ici() { [].forEach.call(haut.children, function (c, k) { c.className = k === i ? "ici" : ""; }); [].forEach.call(bas.children, function (c, k) { c.className = k < i ? "posee" : k === i ? "ici" : ""; }); }
  if (entete) p.zone.appendChild(entete);
  p.zone.appendChild(h("div", { class: "mot-cases", style: "--n:" + modele.length }, haut, bas));
  melanger(lot).forEach(function (l) {
    var b = h("button", { class: "etiquette", text: l }); bs.push(b); boite.appendChild(b);
    b.onclick = function () {
      if (p.fini || b.disabled) return;
      var v = modele.charAt(i).toLowerCase();
      if (l.toLowerCase() === v) {
        bas.children[i].textContent = l; b.disabled = true; i++; ratesIci = 0; bs.forEach(function (x) { x.classList.remove("aide"); }); ici();
        if (i === modele.length) reussi(nomLettre(l)); else dire(nomLettre(l));
      } else {
        b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue"); confusion(v, l.toLowerCase());
        if (++ratesIci >= 2) bs.filter(function (x) { return !x.disabled && x.textContent.toLowerCase() === v; })[0].classList.add("aide");
      }
    };
  });
  p.zone.appendChild(boite); ici(); consigne(phrase, sons);
}
function qCases(niv) {
  var x = tirer(MOTS_CASES.filter(function (y) { return y.niv === niv; }), function (y) { return y.m; }), m = x.m.toLowerCase(), lot = m.split(""), n = 0;
  melanger(lot.slice()).forEach(function (l) { pieges(l, 3).forEach(function (q) { if (n < niv - 1 && lot.indexOf(q) < 0) { lot.push(q); n++; } }); });
  remplir(x.m, lot, h("button", { class: "petite-image", html: vignetteMot(x), onclick: function () { if (!partie.fini) dire("mot:" + x.m); } }), "Remplis les cases.", ["Remplis les cases.", "mot:" + x.m]);
}
function qPrenom(niv) {
  var maj = PRENOM.toUpperCase(), lot = (niv === 1 ? maj : PRENOM.toLowerCase()).split(""); if (niv === 3) lot = lot.concat(["n", "e"]);
  remplir(maj, lot, null, "Écris ton prénom, " + PRENOM + ".");
}
function qLettresMot(niv) {
  var x = tirer(MOTS_CASES.filter(function (y) { return y.niv === niv; }), function (y) { return y.m; }), m = x.m.toLowerCase(), p = partie, reste = m.length, lot = m.split("").map(function (l) { return [l, true]; });
  var intrus = []; m.split("").forEach(function (l) { pieges(l, 3).forEach(function (q) { if (m.indexOf(q) < 0 && intrus.indexOf(q) < 0) intrus.push(q); }); });
  melanger(intrus).slice(0, niv + 1).forEach(function (q) { lot.splice(hasard(lot.length + 1), 0, [q, false]); });
  var boite = h("div", { class: "etiquettes" });
  p.zone.appendChild(h("button", { class: "petite-image", html: vignetteMot(x), onclick: function () { if (!p.fini) dire("mot:" + x.m); } }));
  p.zone.appendChild(h("p", { class: "mot-modele", text: m }));
  lot.forEach(function (c) {
    var b = h("button", { class: "etiquette", text: c[0], onclick: function () {
      if (p.fini || b.disabled) return;
      if (c[1]) { b.disabled = true; b.classList.add("bonne"); if (--reste === 0) reussi(nomLettre(c[0])); else dire(nomLettre(c[0])); }
      else { b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue"); p.rate++; dire([nomLettre(c[0]), "Essaie encore."]); if (p.rate >= 2) b.classList.add("non"); }
    } }); boite.appendChild(b);
  });
  p.zone.appendChild(boite); consigne("Touche toutes les lettres du mot " + m + ".", ["Touche toutes les lettres.", "mot:" + x.m]);
}
/* il dit la lettre à voix haute, puis la touche pour entendre le bon nom */
function qDire(niv) {
  var l = lettreATravailler(["amirhnpeou", "amirhnpeoubdlstcv", "abcdefghijklmnopqrstuvwxyz"][niv - 1].split("")), L = l.toUpperCase(), a = ALPHABET[L], p = partie;
  var b = h("button", { class: "grande-lettre" }, h("b", { text: niv === 1 ? L : L + " " + l }), h("span", { class: "mot", text: "" }));
  b.onclick = function () { if (p.fini) return; b.lastChild.textContent = a[1]; p.fini = true; p.bons++; p.duree += (Date.now() - p.t0) / 1000;
    dire([nomLettre(L), (L === "X" ? "comme dans " : "comme ") + a[0], nomLettre(L)], function () { if (partie !== p) return; p.i++; if (p.i < p.nb) question(); else finPartie(); }); };
  p.zone.appendChild(b); consigne("Dis le nom de cette lettre, puis touche-la.", p.i ? [] : null);
}
function qAlphabet() {
  var g = h("div", { class: "alphabet" });
  Object.keys(ALPHABET).forEach(function (L) { var b = h("button", {}, h("b", { text: L }), h("span", { text: L.toLowerCase() })); b.onclick = function () { [].forEach.call(g.children, function (x) { x.className = ""; }); b.className = "ici"; dire([nomLettre(L), (L === "X" ? "comme dans " : "comme ") + ALPHABET[L][0]]); }; g.appendChild(b); });
  partie.zone.appendChild(g); app.lastChild.style.display = "none"; consigne("Touche une lettre pour l'entendre.");
}

/* ---------- espace parents ---------- */
function espaceParent() {
  taire(); ecran("parents"); app.appendChild(barre(accueil, "Espace parents")); document.getElementById("redire").style.visibility = "hidden";
  app.appendChild(h("p", { class: "note", text: "Le niveau monte après deux parties de suite réussies à 80 % du premier coup. Vous pouvez aussi le choisir ici." }));
  var cf = Object.keys(etat.conf).sort(function (a, b) { return etat.conf[b] - etat.conf[a]; }).slice(0, 6);
  app.appendChild(h("p", { class: "note", text: "Missions terminées : " + etat.missions.length + ". " + (cf.length ? "Lettres le plus souvent confondues : " + cf.map(function (k) { return k.charAt(2) + " à la place de " + k.charAt(0) + " (" + etat.conf[k] + " fois)"; }).join(", ") + "." : "Aucune confusion de lettres enregistrée pour l'instant.") }));
  JEUX.filter(function (j) { return j.id !== "alphabet"; }).forEach(function (j) {
    var t = etat.journal.filter(function (x) { return x.j === j.id; }), d = t.slice(-5), b = 0, n = 0; d.forEach(function (x) { b += x.b; n += x.t; });
    var bilan = !t.length ? "Pas encore joué" : t.length + (t.length > 1 ? " parties" : " partie") + (j.dom === 1 || j.libre ? "" : ", " + Math.round(100 * b / n) + " % du premier coup") + ", " + Math.round(d.reduce(function (s, x) { return s + (x.s || 0); }, 0) / d.length) + " s par question";
    app.appendChild(h("div", { class: "ligne-jeu" }, h("div", {}, h("strong", { text: j.nom }), h("small", { text: bilan })),
      h("div", { class: "niveaux" }, [1, 2, 3].map(function (k) {
        return h("button", { class: k === niveau(j) ? "choisi" : "", "aria-label": j.nom + ", niveau " + k, text: String(k), onclick: function () { etat.niv[j.id] = k; etat.suite[j.id] = 0; sauver(); var y = window.pageYOffset; espaceParent(); window.scrollTo(0, y); } });
      }))));
  });
  app.appendChild(h("p", { class: "note", text: "Version " + (window.VERSION || "") }));
}
accueil();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
