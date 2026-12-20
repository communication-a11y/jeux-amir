/* Contenu de l'appli d'Amir (moyenne section). Toute phrase dite est listée dans PHRASES, lue par build.mjs. */
var PRENOM = "Amir";
/* e = image, n = mot avec article, s = syllabes orales (0 = ambigu, non utilisé), r = rime, d = premier son */
var MOTS = [
  { e: "🐱", n: "le chat", s: 1, r: "a" }, { e: "🐶", n: "le chien", s: 1 }, { e: "🐘", n: "l'éléphant", s: 3, r: "an" },
  { e: "🐰", n: "le lapin", s: 2, r: "in", d: "l" }, { e: "🐺", n: "le loup", s: 1, r: "ou", d: "l" }, { e: "🦁", n: "le lion", s: 0, d: "l" },
  { e: "🐑", n: "le mouton", s: 2, r: "on", d: "m" }, { e: "🐮", n: "la vache", s: 1, d: "v" }, { e: "🐟", n: "le poisson", s: 2, r: "on", d: "p" },
  { e: "🐦", n: "l'oiseau", s: 2, r: "o" }, { e: "🐢", n: "la tortue", s: 2, d: "t" }, { e: "🐍", n: "le serpent", s: 2, r: "an", d: "s" },
  { e: "🐭", n: "la souris", s: 2, r: "i", d: "s" }, { e: "🐜", n: "la fourmi", s: 2, r: "i", d: "f" }, { e: "🐌", n: "l'escargot", s: 3, r: "o" },
  { e: "🐼", n: "le panda", s: 2, r: "a", d: "p" }, { e: "🦉", n: "le hibou", s: 2, r: "ou" }, { e: "🐝", n: "l'abeille", s: 2, d: "a" },
  { e: "🦋", n: "le papillon", s: 3, r: "on", d: "p" }, { e: "🐊", n: "le crocodile", s: 3 }, { e: "🐔", n: "la poule", s: 1, d: "p" },
  { e: "✈️", n: "l'avion", s: 0, r: "on", d: "a" }, { e: "🚗", n: "la voiture", s: 2, d: "v" }, { e: "🚲", n: "le vélo", s: 2, r: "o", d: "v" },
  { e: "🚀", n: "la fusée", s: 2, r: "é", d: "f" }, { e: "⛵", n: "le bateau", s: 2, r: "o", d: "b" }, { e: "🚚", n: "le camion", s: 0, r: "on" },
  { e: "🏠", n: "la maison", s: 2, r: "on", d: "m" }, { e: "🎈", n: "le ballon", s: 2, r: "on", d: "b" }, { e: "🔑", n: "la clé", s: 1, r: "é" },
  { e: "🎩", n: "le chapeau", s: 2, r: "o" }, { e: "🔨", n: "le marteau", s: 2, r: "o", d: "m" }, { e: "👶", n: "le bébé", s: 2, r: "é", d: "b" },
  { e: "👟", n: "la chaussure", s: 2 }, { e: "🛏️", n: "le lit", s: 1, r: "i", d: "l" }, { e: "📖", n: "le livre", s: 1, d: "l" },
  { e: "🍌", n: "la banane", s: 2, d: "b" }, { e: "🍍", n: "l'ananas", s: 3, d: "a" }, { e: "🍅", n: "la tomate", s: 2, d: "t" },
  { e: "🍋", n: "le citron", s: 2, r: "on", d: "s" }, { e: "🍞", n: "le pain", s: 1, r: "in", d: "p" }, { e: "🍕", n: "la pizza", s: 2, r: "a", d: "p" },
  { e: "🥕", n: "la carotte", s: 2 }, { e: "🍓", n: "la fraise", s: 1, d: "f" }, { e: "🎂", n: "le gâteau", s: 2, r: "o" },
  { e: "🌳", n: "l'arbre", s: 1, d: "a" }, { e: "🌸", n: "la fleur", s: 1, d: "f" }, { e: "🌙", n: "la lune", s: 1, d: "l" },
  { e: "☀️", n: "le soleil", s: 2, d: "s" }, { e: "⭐", n: "l'étoile", s: 2 }, { e: "☂️", n: "le parapluie", s: 3, r: "i", d: "p" },
  { e: "✋", n: "la main", s: 1, r: "in", d: "m" }, { e: "👃", n: "le nez", s: 1, r: "é" }, { e: "👂", n: "l'oreille", s: 2 }
];
/* Mots à écrire. img : emoji ou couleur de drapeau ; niv : longueur et pièges */
var MOTS_CASES = [
  { m: "LION", e: "🦁", niv: 1 }, { m: "BLEU", c: "#1f5fbf", niv: 1 }, { m: "VERT", c: "#2a8f4f", niv: 1 }, { m: "NOIR", c: "#222222", niv: 1 },
  { m: "LOUP", e: "🐺", niv: 1 }, { m: "AMIR", e: "👦🏾", niv: 1 }, { m: "PAIN", e: "🍞", niv: 1 }, { m: "VÉLO", e: "🚲", niv: 1 },
  { m: "LAPIN", e: "🐰", niv: 2 }, { m: "PANDA", e: "🐼", niv: 2 }, { m: "ROUGE", c: "#d7263d", niv: 2 }, { m: "JAUNE", c: "#f2b705", niv: 2 },
  { m: "HIBOU", e: "🦉", niv: 2 }, { m: "POULE", e: "🐔", niv: 2 }, { m: "NOËL", e: "🎄", niv: 2 }, { m: "RENARD", e: "🦊", niv: 2 },
  { m: "CADEAU", e: "🎁", niv: 3 }, { m: "HÉRISSON", e: "🦔", niv: 3 }, { m: "ÉCUREUIL", e: "🐿️", niv: 3 }, { m: "MANCHOT", e: "🐧", niv: 3 },
  { m: "MOUTON", e: "🐑", niv: 3 }, { m: "CHAPEAU", e: "🎩", niv: 3 }
];
/* lettres qui se ressemblent en minuscule */
var PROCHES = { h: "nbek", n: "hpum", p: "nqbr", e: "hrac", r: "enpt", o: "uace", u: "onvm", b: "dphq", d: "bqap", q: "pdgb", m: "nuhw", a: "oedc", g: "qjyp", i: "ljt", l: "itf", t: "lfi", f: "tlj", c: "eoa", s: "zce", k: "hxt", j: "igl", v: "uyw", w: "vmu", x: "kvz", y: "vgj", z: "sxn", "é": "eha", "ë": "eac" };
var ALPHABET = { A: ["avion", "✈️"], B: ["ballon", "🎈"], C: ["cadeau", "🎁"], D: ["dauphin", "🐬"], E: ["éléphant", "🐘"], F: ["fleur", "🌸"], G: ["gâteau", "🎂"],
  H: ["hibou", "🦉"], I: ["île", "🏝️"], J: ["journal", "📰"], K: ["koala", "🐨"], L: ["lion", "🦁"], M: ["mouton", "🐑"], N: ["nez", "👃"], O: ["oiseau", "🐦"],
  P: ["panda", "🐼"], Q: ["quatre", "4️⃣"], R: ["renard", "🦊"], S: ["soleil", "☀️"], T: ["tortue", "🐢"], U: ["usine", "🏭"], V: ["vélo", "🚲"], W: ["wagon", "🚃"],
  X: ["taxi", "🚕"], Y: ["yeux", "👀"], Z: ["zèbre", "🦓"] };
var COULEURS = [["rouge", "#d7263d"], ["bleu", "#1f5fbf"], ["jaune", "#f2b705"], ["vert", "#2a8f4f"], ["orange", "#ef7a1a"], ["violet", "#7b3fa0"]];
var FORMES = ["rond", "carré", "triangle", "rectangle"];
var LETTRES = {
  A: ["M50 10 L20 110", "M50 10 L80 110", "M31 74 L69 74"],
  B: ["M27 10 L27 110", "M27 10 C80 8 80 58 27 58", "M27 58 C92 56 92 112 27 110"],
  C: ["M80 30 C62 0 18 8 18 60 C18 112 62 120 80 90"],
  D: ["M25 10 L25 110", "M25 10 C98 10 98 110 25 110"],
  E: ["M28 10 L28 110", "M28 10 L76 10", "M28 59 L66 59", "M28 110 L76 110"],
  F: ["M28 10 L28 110", "M28 10 L76 10", "M28 59 L66 59"],
  G: ["M80 30 C62 0 18 8 18 60 C18 112 74 122 80 84 L80 66 L54 66"],
  H: ["M22 10 L22 110", "M78 10 L78 110", "M22 60 L78 60"],
  I: ["M50 10 L50 110"],
  J: ["M64 10 L64 82 C64 116 30 118 24 88"],
  K: ["M26 10 L26 110", "M76 10 L27 64", "M42 49 L78 110"],
  L: ["M30 10 L30 110", "M30 110 L78 110"],
  M: ["M16 110 L16 10", "M16 10 L50 72 L84 10", "M84 10 L84 110"],
  N: ["M22 110 L22 10", "M22 10 L78 110", "M78 110 L78 10"],
  O: ["M50 10 C8 10 8 110 50 110 C92 110 92 10 50 10"],
  P: ["M28 10 L28 110", "M28 10 C90 8 90 64 28 62"],
  Q: ["M50 10 C8 10 8 110 50 110 C92 110 92 10 50 10", "M58 84 L84 114"],
  R: ["M28 10 L28 110", "M28 10 C88 8 88 62 28 60", "M46 60 L80 110"],
  S: ["M76 28 C64 2 24 6 25 34 C27 64 76 54 77 86 C76 118 30 118 20 90"],
  T: ["M50 10 L50 110", "M18 10 L82 10"],
  U: ["M22 10 L22 74 C22 122 78 122 78 74 L78 10"],
  V: ["M18 10 L50 110 L82 10"],
  W: ["M10 10 L30 110 L50 34 L70 110 L90 10"],
  X: ["M22 10 L78 110", "M78 10 L22 110"],
  Y: ["M20 10 L50 60", "M80 10 L50 60 L50 110"],
  Z: ["M22 10 L78 10 L22 110 L78 110"]
};
var CHIFFRES = {
  1: ["M32 36 L56 10 L56 110"],
  2: ["M24 36 C24 0 78 0 75 38 C73 62 30 85 22 110 L80 110"],
  3: ["M25 24 C42 0 78 8 73 35 C69 55 52 56 44 56 C62 56 84 64 79 87 C72 116 34 116 22 94"],
  4: ["M58 10 L18 78 L86 78", "M64 50 L64 112"],
  5: ["M34 10 L30 52 C50 40 80 50 78 80 C76 114 36 116 22 96", "M34 10 L76 10"],
  6: ["M70 12 C40 25 22 55 24 82 C27 120 78 118 78 82 C78 50 35 48 25 78"],
  7: ["M22 10 L80 10 L42 110"],
  8: ["M70 30 C64 2 28 6 30 32 C33 58 76 58 76 86 C74 118 24 118 24 86 C24 58 68 58 70 30"],
  9: ["M74 38 C70 2 26 4 26 38 C26 70 70 70 74 38 C76 70 70 94 50 110"]
};
/* vb : largeur du dessin ; de / a : images de départ et d'arrivée ; niv : niveau */
var CHEMINS = [
  { niv: 1, de: "🐝", a: "🌸", p: "M24 60 L176 60" }, { niv: 1, de: "🐭", a: "🏠", p: "M30 30 L170 90" },
  { niv: 1, de: "🐦", a: "🌳", p: "M30 92 L170 28" }, { niv: 1, de: "🚗", a: "⛽", p: "M24 80 C70 80 130 40 176 40" },
  { niv: 1, de: "🐌", a: "🍓", p: "M24 84 C50 10 150 10 176 84" }, { niv: 1, de: "🐟", a: "🐚", p: "M24 36 C50 110 150 110 176 36" },
  { niv: 2, de: "🐰", a: "🥕", p: "M20 88 C20 30 72 30 72 88 C72 30 126 30 126 88 C126 30 180 30 180 88" },
  { niv: 2, de: "⛵", a: "🏠", p: "M20 60 C40 10 56 10 72 60 C88 110 104 110 124 60 C140 10 160 10 180 60" },
  { niv: 2, de: "🐜", a: "🍞", p: "M20 92 L52 30 L84 92 L116 30 L148 92 L180 30" },
  { niv: 2, de: "🐢", a: "🌊", p: "M22 34 C22 96 74 96 74 34 C74 96 126 96 126 34 C126 96 178 96 178 34" },
  { niv: 2, de: "🚲", a: "🌴", p: "M22 94 L70 94 L70 32 L130 32 L130 94 L178 94" },
  { niv: 3, de: "🦋", a: "🌸", p: "M18 88 C70 88 72 24 50 24 C28 24 30 88 82 88 C134 88 132 24 110 24 C88 24 92 88 182 88" },
  { niv: 3, de: "🐭", a: "🍪", p: "M18 94 L42 94 L42 32 L74 32 L74 94 L106 94 L106 32 L138 32 L138 94 L182 94" },
  { niv: 3, de: "🐍", a: "🥚", p: "M100 12 C30 12 30 112 100 112 C158 112 158 34 104 34 C62 34 62 88 100 88 C126 88 124 60 102 60" },
  { niv: 3, de: "✈️", a: "☁️", p: "M18 94 C60 94 80 30 100 30 C124 30 124 70 100 70 C76 70 76 30 100 30 C130 30 150 60 182 24" }
];
var PHRASES = (function () {
  var p = ["Les lettres.", "Tracer.", "Les nombres.", "Les mots et les sons.", "Bravo !", "Oui, c'est ça !", "Très bien !", "Bien joué !", "Essaie encore.",
    "Suis le chemin avec ton doigt.", "Commence au point vert.", "Combien y en a-t-il ?", "Où y en a-t-il le plus ?", "Où y en a-t-il le moins ?",
    "Quel nombre manque ?", "Qu'est-ce qui vient après ?", "Combien de syllabes entends-tu ?", "Qu'est-ce qui rime avec", "Qu'est-ce qui commence comme",
    "Écris ton prénom, " + PRENOM + ".", "Bravo " + PRENOM + " ! Tu as pêché un nouvel animal.", "Bonjour " + PRENOM + " ! Choisis une pirogue.",
    "Ça, c'est", "Cherche", "Trouve la même lettre en minuscule.", "Remplis les cases.", "Touche toutes les lettres.", "Dis le nom de cette lettre, puis touche-la.",
    "Touche une lettre pour l'entendre.", "Combien de points ?", "Voici ta mission. Trois petits jeux.", "Un jeu de fini !", "Mission finie ! Bravo " + PRENOM + " !"];
  var i, k;
  for (i = 1; i <= 10; i++) p.push("Touche le " + i + ".", "Mets " + i + (i > 1 ? " poissons" : " poisson") + " dans la pirogue.", String(i));
  for (k in CHIFFRES) p.push("Trace le chiffre " + k + ".");
  for (k in LETTRES) p.push("Trace la lettre " + k + ".", "Touche la lettre " + k + ".");
  for (k in ALPHABET) p.push("lettre:" + k, (k === "X" ? "comme dans " : "comme ") + ALPHABET[k][0]);
  p.push("lettre:É", "lettre:Ë");
  MOTS_CASES.forEach(function (x) { p.push("mot:" + x.m); });
  for (i = 1; i <= 6; i++) p.push("Touche le dé qui montre " + i + ".");
  MOTS.forEach(function (m) { p.push(m.n, "Touche " + m.n + "."); });
  FORMES.forEach(function (f) { COULEURS.forEach(function (c) { p.push("Touche le " + f + " " + c[0] + "."); }); });
  return p;
})();
