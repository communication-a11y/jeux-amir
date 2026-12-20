// Enregistre les phrases manquantes (voix du Mac), assemble sons.js, met la version à jour.
// Pour remplacer une phrase par une vraie voix : déposer ../voix/<nom>.m4a (noms dans ../voix/liste.txt) et relancer.
import fs from "node:fs"; import crypto from "node:crypto"; import os from "node:os"; import { execFile } from "node:child_process"; import { promisify } from "node:util";
const run = promisify(execFile), dir = new URL("./", import.meta.url).pathname, voix = dir + "../voix/", VOIX = process.env.VOIX || "Thomas";
fs.mkdirSync(voix, { recursive: true });
const [P0, NUS] = new Function(fs.readFileSync(dir + "donnees.js", "utf8") + ";return [PHRASES, MOTS.map(m=>m.n.replace(/^(le |la |l')/,''))]")();
const PHRASES = [...new Set(P0.concat(NUS))], nus = new Set(NUS);
// Une lettre ou un mot dit tout seul est mal articulé par la voix du Mac (P, T, K, « pain »…) : on les place dans une courte phrase.
const LET = { E: "euh", "É": "é", "Ë": "euh, tréma", T: "[[slnc 120]] té" };
const PAUSE = /^(tortue|tomate|lit|nez|manchot)$/; // une courte pause évite que le mot se colle au précédent
const mot = m => "C'est le mot " + (PAUSE.test(m) ? "[[slnc 120]] " : "") + m + ".";
const dit = t => /^lettre:/.test(t) ? "C'est la lettre " + (LET[t.slice(7)] || t.slice(7)) + "." : /^mot:/.test(t) ? mot(t.slice(4).toLowerCase()) : nus.has(t) ? mot(t) : t.replace(/(lettre )([A-Z])\./, (_, a, l) => a + (LET[l] ? (l === "E" ? ", " : "") + LET[l] : l) + ".");
const nom = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) + "-" + crypto.createHash("md5").update(t).digest("hex").slice(0, 4);
const file = [...PHRASES]; 
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
  while (file.length) { const t = file.shift(), f = voix + nom(t); if (fs.existsSync(f + ".m4a")) continue;
    await run("say", ["-v", VOIX, "-r", "150", "-o", f + ".aiff", "[[slnc 180]] " + dit(t) + " [[slnc 120]]"]);
    await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "40000", "-c", "1", f + ".aiff", f + ".m4a"]); fs.unlinkSync(f + ".aiff"); }
}));
// Voix clonée : utilisée seulement si toutes les phrases existent, pour ne jamais mélanger deux voix.
const clone = dir + "../voix-clonee/prises/", manque = PHRASES.filter(t => !fs.existsSync(clone + nom(t) + ".wav")), complet = !manque.length;
if (complet) { const r = [...PHRASES]; await Promise.all(Array.from({ length: 4 }, async () => { while (r.length) { const f = clone + nom(r.shift());
  if (!fs.existsSync(f + ".m4a") || fs.statSync(f + ".m4a").mtimeMs < fs.statSync(f + ".wav").mtimeMs) await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", "-c", "1", f + ".wav", f + ".m4a"]); } })); }
console.log(complet ? "Voix clonée" : "Voix du Mac (voix clonée : il manque " + manque.length + " phrases)");
const S = {}; for (const t of PHRASES) S[t] = fs.readFileSync((complet ? clone : voix) + nom(t) + ".m4a").toString("base64");
const v = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
fs.writeFileSync(dir + "sons.js", `window.VERSION="${v}";window.SONS=${JSON.stringify(S)};`);
fs.writeFileSync(voix + "liste.txt", PHRASES.map(t => nom(t) + ".m4a\t" + t).join("\n"));
fs.writeFileSync(dir + "sw.js", fs.readFileSync(dir + "sw.template.js", "utf8").replace("__VERSION__", v));
console.log(PHRASES.length + " phrases, " + Math.round(fs.statSync(dir + "sons.js").size / 1024) + " Ko, version " + v);
