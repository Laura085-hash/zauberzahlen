/* Test automatico: DOM finto in Node, gioca tutte le sessioni di tutti i giochi a tutti i livelli.
   Verifica: nessun crash, ogni sessione arriva alla ricompensa, dopo un errore NON viene mai
   rivelata la risposta (nessun .choice.correct, il tastierino non mostra il numero giusto),
   compare un suggerimento e non si avanza.
   Uso:  node tests/run.js */
"use strict";
var fs = require("fs"), path = require("path"), assert = require("assert");
var ROOT = path.join(__dirname, "..");

/* ---------- DOM finto ---------- */
function Txt(d) { this.data = String(d); this.nodeType = 3; this.parentNode = null; }
Object.defineProperty(Txt.prototype, "textContent", { get: function () { return this.data; } });

function Node(tag) {
  this.tag = String(tag).toLowerCase(); this.tagName = this.tag.toUpperCase(); this.nodeType = 1;
  this.childNodes = []; this.parentNode = null; this.attrs = {}; this._cls = []; this.style = {};
  this.listeners = {}; this.hidden = false; this.value = "";
}
Node.prototype = {
  get children() { return this.childNodes.filter(function (n) { return n.nodeType === 1; }); },
  get firstChild() { return this.childNodes[0] || null; },
  appendChild: function (n) { if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = this; this.childNodes.push(n); return n; },
  removeChild: function (n) { var i = this.childNodes.indexOf(n); if (i < 0) throw new Error("removeChild: not a child"); this.childNodes.splice(i, 1); n.parentNode = null; return n; },
  get className() { return this._cls.join(" "); },
  set className(v) { this._cls = String(v).split(/\s+/).filter(Boolean); },
  get classList() {
    var self = this;
    return {
      add: function () { for (var i = 0; i < arguments.length; i++) if (self._cls.indexOf(arguments[i]) < 0) self._cls.push(arguments[i]); },
      remove: function () { for (var i = 0; i < arguments.length; i++) { var k = self._cls.indexOf(arguments[i]); if (k >= 0) self._cls.splice(k, 1); } },
      toggle: function (c) { var k = self._cls.indexOf(c); if (k >= 0) { self._cls.splice(k, 1); return false; } self._cls.push(c); return true; },
      contains: function (c) { return self._cls.indexOf(c) >= 0; }
    };
  },
  setAttribute: function (k, v) { if (k === "class") this.className = v; else this.attrs[k] = String(v); },
  getAttribute: function (k) { return k === "class" ? this.className : (k in this.attrs ? this.attrs[k] : null); },
  get textContent() { return this.childNodes.map(function (c) { return c.textContent; }).join(""); },
  set textContent(v) { this.childNodes.forEach(function (c) { c.parentNode = null; }); this.childNodes = []; if (v != null && v !== "") this.appendChild(new Txt(v)); },
  set innerHTML(v) { this.textContent = v; },
  addEventListener: function (t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); },
  removeEventListener: function (t, fn) { var l = this.listeners[t] || []; var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); },
  dispatch: function (t, ev) { ev = ev || { type: t, target: this, preventDefault: function () {}, key: "" }; (this.listeners[t] || []).slice().forEach(function (fn) { fn(ev); }); },
  click: function () { this.dispatch("click"); },
  focus: function () {},
  get offsetWidth() { return 100; },
  all: function () { var out = []; (function walk(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 1) { out.push(c); walk(c); } }); })(this); return out; },
  querySelectorAll: function (sel) {
    var chain = sel.trim().split(/\s+/).map(parseCompound);
    return this.all().filter(function (n) { return matchChain(n, chain, chain.length - 1); });
  },
  querySelector: function (sel) { return this.querySelectorAll(sel)[0] || null; }
};
function parseCompound(s) {
  var c = { tag: null, cls: [], attrs: [] };
  var m = s.match(/^[a-z]+/i); if (m) c.tag = m[0].toLowerCase();
  var re = /\.([\w-]+)|\[([\w-]+)="([^"]*)"\]/g, x;
  while ((x = re.exec(s))) { if (x[1]) c.cls.push(x[1]); else c.attrs.push([x[2], x[3]]); }
  return c;
}
function matches(n, c) {
  if (c.tag && n.tag !== c.tag) return false;
  for (var i = 0; i < c.cls.length; i++) if (n._cls.indexOf(c.cls[i]) < 0) return false;
  for (var j = 0; j < c.attrs.length; j++) if (n.getAttribute(c.attrs[j][0]) !== c.attrs[j][1]) return false;
  return true;
}
function matchChain(n, chain, idx) {
  if (!matches(n, chain[idx])) return false;
  if (idx === 0) return true;
  var p = n.parentNode;
  while (p && p.nodeType === 1) { if (matchChain(p, chain, idx - 1)) return true; p = p.parentNode; }
  return false;
}

var appNode = new Node("div"), fxNode = new Node("div"), body = new Node("body"), html = new Node("html");
body.appendChild(appNode); body.appendChild(fxNode);
var store = {};
global.window = global;
global.document = {
  createElement: function (t) { return new Node(t); },
  createElementNS: function (ns, t) { return new Node(t); },
  createTextNode: function (d) { return new Txt(d); },
  getElementById: function (id) { return id === "app" ? appNode : id === "fx" ? fxNode : null; },
  body: body, documentElement: html, title: ""
};
global.localStorage = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
try { Object.defineProperty(global, "navigator", { value: {}, configurable: true }); } catch (e) {}
global.location = { protocol: "file:" };
global.addEventListener = function () {}; global.removeEventListener = function () {};
global.confirm = function () { return true; };

/* timer finti, deterministici */
var timers = [], now = 0, tid = 0;
global.setTimeout = function (fn, ms) { timers.push({ fn: fn, at: now + (ms || 0), id: ++tid }); return tid; };
global.clearTimeout = function (id) { timers = timers.filter(function (t) { return t.id !== id; }); };
function flush() {
  var guard = 0;
  while (timers.length && guard++ < 10000) {
    timers.sort(function (a, b) { return a.at - b.at || a.id - b.id; });
    var t = timers.shift(); now = t.at; t.fn();
  }
}

/* ---------- carica l'app ---------- */
["js/i18n.js", "js/storage.js", "js/audio.js", "js/ui.js",
 "js/games/subitizing.js", "js/games/fives.js", "js/games/bonds.js", "js/games/addition.js", "js/games/subtraction.js",
 "js/games/tens.js", "js/games/hundred.js", "js/games/neighbours.js", "js/games/numberline.js", "js/games/patterns.js",
 "js/games/wall.js", "js/games/triangle.js",
 "js/games/plus100.js", "js/games/minus100.js", "js/games/complete.js", "js/games/always100.js", "js/games/double.js", "js/games/francs.js", "js/games/times.js", "js/games/compare.js",
 "js/games/diktat.js", "js/games/words.js", "js/games/diktatfull.js", "js/games/maps.js", "js/games/grammar.js", "js/games/herbst.js", "js/games/wege.js", "js/games/wald.js", "js/games/winter.js", "js/games/spell11.js", "js/games/lesen.js", "js/games/nomen.js", "js/parent.js", "js/report.js", "js/app.js"
].forEach(function (f) { (new Function(fs.readFileSync(path.join(ROOT, f), "utf8")))(); });

var spoken = [];
MM.audio.speak = function (text, lang) { spoken.push({ text: String(text), lang: lang || MM.i18n.voiceLang() }); };
MM.audio.speakSyllables = function () {};   // le sillabe non sono la parola da scrivere

// ultimo round generato (per sapere cosa digitare sul tastierino)
var lastRound = null;
Object.keys(MM.games).forEach(function (id) {
  var orig = MM.games[id].makeRound;
  MM.games[id].makeRound = function () { lastRound = orig.apply(this, arguments); return lastRound; };
});

/* ---------- helper ---------- */
function setLevel(id, level) {
  var data = JSON.parse(store["mm.v1"] || "{}"); data.skills = data.skills || {};
  data.skills[id] = { level: level, attempts: 0, correct: 0, recent: [], recall: { c: 0, t: 0 }, count: { c: 0, t: 0 }, sessions: 0 };
  store["mm.v1"] = JSON.stringify(data);
}
function solvedCells() { return appNode.querySelectorAll(".pack .prow.ok").length + appNode.querySelectorAll(".dtable .dcell.ok").length; }
function dotsDone() { return appNode.querySelectorAll(".progress-dots i.on").length + appNode.querySelectorAll(".progress-dots i.late").length; }
function num(s) { var m = String(s).match(/\d+/); return m ? parseInt(m[0], 10) : null; }
function lastGerman() { for (var i = spoken.length - 1; i >= 0; i--) if (spoken[i].lang === "de-DE") return spoken[i].text; return null; }

var stats = { wrong: 0, rounds: 0, sessions: 0 };
var LEVELS = { subitizing: 5, fives: 4, bonds: 4, addition: 5, subtraction: 5, tens: 5, hundred: 5, wall: 4, triangle: 4,
               patterns: 5, numberline: 5, neighbours: 4, plus100: 5, minus100: 5, complete: 5, always100: 5, double: 5, francs: 5, times: 5, compare: 5,
               diktat: 5, words: 5, diktatfull: 5, maps: 5, grammar: 5, herbst: 5, wegeplus: 5, wegeminus: 5, wald: 5,
               winter: 5, winterprobe: 1, spell11: 5, lesen: 5, nomen: 5, nomenprobe: 1 };
var N_GAMES = Object.keys(LEVELS).length;

function expectWrongFeedback(before, where) {
  var hint = appNode.querySelector(".hint");
  assert.ok(hint && !hint.hidden && hint.textContent.length > 4, where + ": manca il suggerimento dopo l'errore");
  assert.ok(hint.textContent.indexOf("{") < 0, where + ": segnaposto non sostituito nel suggerimento: " + hint.textContent);
  assert.strictEqual(appNode.querySelectorAll(".choice.correct").length, 0, where + ": RIVELATA la risposta giusta dopo un errore!");
  assert.strictEqual(dotsDone(), before, where + ": avanzato dopo un errore");
  stats.wrong++;
}

function typeNumpad(np, v) {
  String(v).split("").forEach(function (d) { np.querySelector('.np-key[data-k="' + d + '"]').click(); });
  np.querySelector(".np-ok").click();
}

function drive(id, level) {
  setLevel(id, level); spoken = []; timers = []; lastRound = null;
  MM.app.runSession(id);
  var where = id + " L" + level, guard = 0, lastSig = "", same = 0, lastNumpad = null, lastSolved = -1, lastMarked = null;
  while (!appNode.querySelector(".reward")) {
    flush();
    if (appNode.querySelector(".reward")) break;
    if (guard++ > 4000) throw new Error(where + ": troppe iterazioni");
    var before = dotsDone();

    // 1) scelte a bottoni
    var free = appNode.querySelectorAll(".choice").filter(function (b) { return !b.classList.contains("wrong") && !b.classList.contains("correct"); });
    if (free.length) {
      var b = free[Math.floor(Math.random() * free.length)];
      b.click();
      if (b.classList.contains("wrong")) expectWrongFeedback(before, where);
      continue;
    }
    // 1a) righe da toccare (Immer 100: "die leichteste zuerst")
    var prows = appNode.querySelectorAll(".prow.tappable");
    if (prows.length) {
      var pr = prows[Math.floor(Math.random() * prows.length)]; pr.click();
      if (pr.classList.contains("wrong")) expectWrongFeedback(before, where);
      else assert.ok(pr.querySelector(".mark").textContent === "⭐", where + ": riga leichte non marcata");
      continue;
    }
    // 1aa) carte del Rechenweg (Plus-/Minus-Wege): ogni scelta è valida, poi si risolve a passi
    var wcards = appNode.querySelectorAll(".way-card");
    if (wcards.length) {
      wcards[Math.floor(Math.random() * wcards.length)].click();
      assert.ok(lastRound.answers && lastRound.answers.length >= 1 && /^w_/.test(lastRound.topic) && lastRound.topic !== "w_frei", where + ": Rechenweg senza passi");
      assert.strictEqual(appNode.querySelectorAll(".way-card").length, 0, where + ": carte ancora visibili dopo la scelta");
      continue;
    }
    // 1b) tastierino numerico: prima un numero sbagliato, poi quello giusto.
    //     Round a più passi (Päckchen, tabelle): round.answers in ordine, avanzamento = celle .ok
    var np = appNode.querySelector(".numpad");
    if (np) {
      var solved = solvedCells(), multi = !!lastRound.answers;
      var ans = multi ? lastRound.answers[solved] : lastRound.ans;
      assert.ok(typeof ans === "number" && ans >= 1 && ans <= 200, where + ": risposta fuori range " + ans);
      if (np !== lastNumpad || solved !== lastSolved) {
        typeNumpad(np, ans === 100 ? 99 : ans + 1);
        expectWrongFeedback(before, where);
        assert.notStrictEqual(np.querySelector(".np-display").textContent, String(ans), where + ": il tastierino mostra la risposta");
        assert.strictEqual(solvedCells(), solved, where + ": cella avanzata dopo un errore");
        lastNumpad = np; lastSolved = solved;
      } else {
        typeNumpad(np, ans);
        if (multi && solved + 1 < lastRound.answers.length) assert.strictEqual(solvedCells(), solved + 1, where + ": passo giusto non accettato: " + ans);
        else assert.strictEqual(dotsDone(), before + 1, where + ": risposta giusta non accettata: " + ans);
      }
      continue;
    }
    // 2) scrittura (Diktat)
    var inp = appNode.querySelector(".typein");
    if (inp) {
      var check = appNode.querySelector(".check");
      var hasAnswer = lastRound && typeof lastRound.answer === "string";
      var S = hasAnswer ? lastRound.answer : lastGerman(); assert.ok(S, where + ": nessuna parola tedesca pronunciata");
      var target = S;
      var sent = hasAnswer ? null : appNode.querySelector(".sentence");
      if (sent) {
        var spans = sent.children; var p0 = spans[0].textContent, rest = spans[2].textContent;
        target = S.slice(p0.length, S.length - rest.length);
        assert.ok(target && S.indexOf(target) >= 0, where + ": parola mancante non ricavabile");
      }
      // (silent: la parola da scrivere NON va pronunciata – Mehrzahl, Begleiter, zusammengesetzte Nomen)
      if (hasAnswer && lastRound.silent && !lastRound.say) assert.ok(!spoken.some(function (x) { return x.text === target; }), where + ": la soluzione viene pronunciata: " + target);
      if (hasAnswer && !lastRound.silent) assert.ok(spoken.some(function (x) { return x.text.indexOf(target) >= 0; }), where + ": la parola da scrivere non viene pronunciata: " + target);
      // prima sbaglio apposta (minuscola / lettere sbagliate), poi scrivo giusto
      inp.value = target.toLowerCase() === target ? "xyz" : target.toLowerCase(); check.click();
      expectWrongFeedback(before, where);
      assert.ok(appNode.querySelector(".diff") || appNode.querySelector(".hint"), where + ": nessun feedback visivo sull'errore");
      // Nomen, compito con due immagini: dopo l'errore compaiono le due parole (non la soluzione)
      if (lastRound.reveal) assert.ok(appNode.querySelector(".nm-plus").textContent.indexOf(lastRound.reveal[0][1]) >= 0 &&
                                      appNode.querySelector(".nm-plus").textContent.indexOf(lastRound.answer) < 0, where + ": parole delle immagini non mostrate dopo l'errore");
      inp.value = target; check.click();
      assert.ok(dotsDone() === before + 1 || appNode.querySelector(".reward") || timers.length, where + ": risposta giusta non accettata: " + target);
      continue;
    }
    // 2a) Lese-Training: letto ad alta voce → «Fertig gelesen», poi arriva la domanda
    var rd = appNode.querySelector(".read-done");
    if (rd && !rd.hidden) {
      assert.strictEqual(appNode.querySelectorAll(".choice").length, 0, where + ": domanda visibile prima di aver letto");
      rd.click();
      assert.ok(rd.hidden && appNode.querySelectorAll(".choice").length >= 3, where + ": dopo «Fertig gelesen» manca la domanda");
      assert.ok(/\d+ Wörter in \d+ s · \d+\/min$/.test(lastRound.q), where + ": tempo di lettura non registrato: " + lastRound.q);
      continue;
    }
    // 2b) Nomen-Detektiv: parole da toccare nella frase. Prima niente, poi una in più / una in meno, poi giusto.
    var ntoks = appNode.querySelectorAll(".nm-tok");
    if (ntoks.length && !appNode.querySelector(".nm-solved")) {
      var nchk = appNode.querySelector(".nm-check"), want = lastRound.marks;
      assert.ok(nchk && want && want.length >= 1 && ntoks.length === lastRound.shown.length, where + ": frase da marcare incompleta");
      var setMarks = function (list) {
        ntoks.forEach(function (b, i) { if (b.classList.contains("on") !== (list.indexOf(i) >= 0)) b.click(); });
      };
      var noSolution = function () {
        assert.strictEqual(appNode.querySelectorAll(".nm-solved").length, 0, where + ": frase risolta mostrata dopo un errore");
        var h = appNode.querySelector(".hint").textContent;
        lastRound.marks.forEach(function (i) {
          if (!lastRound.toks[i].noun) return;
          var w = lastRound.toks[i].text.replace(/[.,!?]+$/, "");
          assert.ok(h.indexOf(w) < 0, where + ": il suggerimento nomina la parola da trovare: " + w + " / " + h);
        });
      };
      if (lastRound !== lastMarked) {
        lastMarked = lastRound;
        nchk.click(); expectWrongFeedback(before, where); noSolution();                 // niente marcato
        var other = -1; for (var q = 0; q < ntoks.length; q++) if (want.indexOf(q) < 0) { other = q; break; }
        if (other >= 0) { setMarks(want.concat([other])); nchk.click(); expectWrongFeedback(before, where); noSolution(); }   // una di troppo
        if (want.length > 1) { setMarks(want.slice(1)); nchk.click(); expectWrongFeedback(before, where); noSolution(); }     // una in meno
        continue;
      }
      setMarks(want); nchk.click();
      assert.ok(appNode.querySelector(".nm-solved") && dotsDone() === before + 1, where + ": frase giusta non accettata: " + lastRound.shown.join(" "));
      continue;
    }
    // 3) costruzione (Kraft der 5 / Zehner legen)
    var chk = appNode.querySelector(".check");
    if (chk) {
      var n = num(appNode.querySelector(".prompt").textContent);
      chk.click(); expectWrongFeedback(before, where);             // vuoto = sbagliato
      var bb = appNode.querySelectorAll(".build-btns .btn");
      if (bb.length) { for (var i = 0; i < Math.floor(n / 10); i++) bb[0].click(); for (var j = 0; j < n % 10; j++) bb[1].click(); }
      else { var cells = appNode.querySelectorAll(".cell.tappable"); for (var k = 0; k < n; k++) cells[k].click(); }
      chk.click();
      continue;
    }
    // 4) creature sulla linea dei numeri
    var marks = appNode.querySelectorAll(".nline .mark.tappable").filter(function (m) { return !m.classList.contains("dim") && !m.classList.contains("ok"); });
    if (marks.length) {
      var m = marks[Math.floor(Math.random() * marks.length)]; m.click();
      if (m.classList.contains("dim")) expectWrongFeedback(before, where);
      continue;
    }
    if (!timers.length) {
      var sig = appNode.textContent;
      if (sig === lastSig && ++same > 3) throw new Error(where + ": bloccato, niente da fare.\n" + sig.slice(0, 400));
      lastSig = sig;
    }
  }
  stats.sessions++;
  var rw = appNode.querySelector(".reward");
  assert.ok(rw, where + ": nessuna schermata ricompensa");
}

/* ---------- generazione: invarianti ---------- */
function genChecks() {
  var lvl = LEVELS;
  var SIGN = { "<": -1, "=": 0, ">": 1 };
  Object.keys(lvl).forEach(function (id) {
    for (var L = 1; L <= lvl[id]; L++) for (var i = 0; i < 400; i++) {
      var r = MM.games[id].makeRound(L, i % 6);
      if (id === "plus100" || id === "minus100" || id === "complete" || id === "double" || id === "times") {
        assert.ok(r.ans >= 1 && r.ans <= 100 && r.ans === Math.floor(r.ans), id + " L" + L + " range " + r.ans);
        assert.ok(r.hint && r.hint.length > 8, id + " hint");
      }
      if (id === "plus100") assert.strictEqual(r.a + r.b, r.ans, "plus100");
      if (id === "minus100") assert.strictEqual(r.a - r.b, r.ans, "minus100");
      if (id === "times") assert.strictEqual(r.a * r.b, r.ans, "times");
      if (id === "compare") assert.strictEqual(SIGN[r.ans], Math.sign(r.l.v - r.r.v), "compare " + r.l.text + " " + r.r.text);
      if (id === "words") { assert.ok(r.word && r.word.syl.join("") === r.word.w, "words syl " + r.word.w); if (r.mode === "sentence") assert.ok(r.sentence.indexOf(r.word.w) >= 0, "words sentence"); if (r.mode === "article") assert.ok(r.word.art, "article"); }
      if (id === "maps") {
        assert.ok(r.q && r.q.indexOf("{") < 0 && r.hint && r.hint.length > 8 && r.ans, "maps round " + r.q);
        assert.strictEqual(r.topic, ["compass", "symbol", "dir", "places", "town"][(i % 6) % 5], "maps topic order");
        if (r.opts) assert.ok(r.opts.indexOf(r.ans) >= 0, "maps answer in options " + r.q);
        if (r.kind === "map") {
          var keys = [r.center, r.other].concat(r.extra.map(function (x) { return x.key; })), dirs = r.extra.map(function (x) { return x.dir; });
          assert.strictEqual(keys.filter(function (k, j) { return keys.indexOf(k) === j; }).length, keys.length, "maps distinct places");
          assert.ok(dirs.indexOf(r.dir) < 0, "maps extra not on target");
        }
        if (r.kind === "grid") {
          var hit = Object.keys(r.cells).filter(function (k) { return r.cells[k].n === r.ans; });
          assert.strictEqual(hit.length, 1, "grid target unique");
          var pos = hit[0].split(",").map(Number), c0 = r.start[0], r0 = r.start[1];
          var m = r.q.match(/go (north-east|north-west|south-east|south-west|north|south|east|west) (\d)/gi);
          m.forEach(function (mv) { var mm = /go (\S+) (\d)/i.exec(mv), d = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"].indexOf(mm[1].toLowerCase());
            var st = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][d]; c0 += st[0] * +mm[2]; r0 += st[1] * +mm[2]; });
          assert.ok(c0 === pos[0] && r0 === pos[1], "grid walk lands on target: " + r.q);
          assert.ok(!r.cells[r.start[0] + "," + r.start[1]], "grid start empty");
        }
        if (r.kind === "street") assert.ok(r.q.indexOf("{") < 0 && r.traps.indexOf(r.ans) < 0, "street traps");
        if (r.kind === "spell") assert.ok(r.opts.length >= 3 && r.opts.slice(1).indexOf(r.ans) < 0, "spell variants");
        assert.ok(r.hint.indexOf(r.ans) < 0 || r.kind === "rose" || r.ans.length < 3, "maps hint reveals answer: " + r.hint);
      }
      if (id === "grammar") {
        assert.ok(r.q && r.q.indexOf("{") < 0 && r.hint && r.hint.length > 8 && r.ans, "grammar round " + r.q);
        assert.strictEqual(r.topic, ["class", "adj", "verb", "noun", "contr"][(i % 6) % 5], "grammar topic order");
        assert.ok(r.opts.indexOf(r.ans) >= 0, "grammar answer in options " + r.q);
        assert.ok(r.opts.filter(function (o) { return o !== r.ans; }).length >= 1, "grammar distractors " + r.q);
        assert.ok(r.hint.indexOf(r.ans) < 0 || r.ans.length < 3, "grammar hint reveals answer: " + r.ans + " / " + r.hint);
        if (r.kind === "find") assert.ok(r.sentence.indexOf(r.ans) >= 0, "grammar find in sentence");
      }
      if (id === "wald") {
        assert.strictEqual(r.topic, MM.wald.TOPICS[(i % 6) % 10], "wald topic order");
        assert.ok(r.q && r.q.indexOf("{") < 0 && r.q.indexOf("undefined") < 0, "wald q " + r.q);
        var low = function (x) { return String(x).toLowerCase(); };
        if (r.kind === "order") {
          assert.ok(r.items.length >= 3 && r.hints.length === r.items.length - 1 && new Set(r.items).size === r.items.length, "wald order " + r.q);
          r.hints.forEach(function (h, j) {
            var name = low(r.items[j]).replace(/^\S+ /, "").replace(/\.$/, "");
            assert.ok(h.length > 8 && (name.length < 4 || low(h).indexOf(name) < 0), "wald order hint reveals: " + name + " / " + h);
          });
        } else {
          assert.ok(r.opts.indexOf(r.ans) >= 0 && new Set(r.opts).size === r.opts.length, "wald options " + r.q + " " + r.opts);
          assert.ok(r.n >= 2 && r.opts.length >= r.n, "wald n " + r.q);
          assert.ok(r.hint && r.hint.length > 8, "wald hint " + r.q);
          var bare = low(r.ans).replace(/^(der|die|das|den|mit der|mit dem|im|in einem|aus) /, "").replace(/\.$/, "");
          assert.ok(bare.length < 3 || low(r.hint).indexOf(bare) < 0, "wald hint reveals answer: " + r.ans + " / " + r.hint);
          if (r.kind === "label") assert.ok(MM.wald.LABELS[r.part][0] === r.ans, "wald label");
        }
      }
      if (id === "diktatfull") assert.strictEqual(r.sentence, MM.diktat.SENTENCES[i % 6], "diktatfull order");
      if (id === "herbst") {
        var hw = r.word;
        assert.ok(hw && hw.art && hw.pic && hw.syl.join("") === hw.w, "herbst word " + (hw && hw.w));
        assert.ok(MM.herbst.PLAN[L].indexOf(r.mode) >= 0, "herbst mode " + r.mode + " at L" + L);
        assert.strictEqual(r.mode, MM.herbst.PLAN[L][(i % 6) % MM.herbst.PLAN[L].length], "herbst mode order");
        hw.gaps.forEach(function (g) {
          assert.strictEqual(hw.w.slice(g[0], g[0] + g[1]), g[2][0], "herbst gap " + hw.w + " @" + g[0]);
          assert.strictEqual(new Set(g[2]).size, g[2].length, "herbst gap options unique " + hw.w);
        });
        if (r.mode === "gap") { assert.ok(hw.gaps.indexOf(r.gap) >= 0, "herbst gap in word"); assert.strictEqual(r.answer, r.gap[2][0], "herbst gap answer"); }
        else assert.strictEqual(r.answer, hw.w, "herbst answer");
        var vs = MM.herbst.variants(hw, 2);
        assert.ok(vs.length === 2 && vs[0] !== vs[1] && vs.indexOf(hw.w) < 0, "herbst variants " + hw.w + " " + vs);
      }
      if (id === "winter" || id === "winterprobe") {
        var ww = r.word;
        assert.ok(ww && ww.pic && ww.syl.join("") === ww.w, id + " word " + (ww && ww.w));
        if (id === "winter") assert.strictEqual(r.mode, MM.winter.PLAN[L][(i % 6) % MM.winter.PLAN[L].length], "winter mode order");
        else assert.strictEqual(r.mode, "blind", "winterprobe mode");
        ww.gaps.forEach(function (g) {
          assert.strictEqual(ww.w.slice(g[0], g[0] + g[1]), g[2][0], "winter gap " + ww.w + " @" + g[0]);
          assert.strictEqual(new Set(g[2]).size, g[2].length, "winter gap options unique " + ww.w);
        });
        if (r.mode === "gap") { assert.ok(ww.gaps.indexOf(r.gap) >= 0, "winter gap in word"); assert.strictEqual(r.answer, r.gap[2][0], "winter gap answer"); }
        else assert.strictEqual(r.answer, ww.w, "winter answer");
        var wv = MM.winter.variants(ww, 2);
        assert.ok(wv.length === 2 && wv[0] !== wv[1] && wv.indexOf(ww.w) < 0, "winter variants " + ww.w + " " + wv);
      }
      if (id === "spell11") {
        assert.strictEqual(r.topic, ["mean", "pattern", "spell", "write", "mix"][(i % 6) % 5], "spell11 topic order");
        assert.ok(r.q && r.q.indexOf("{") < 0 && r.q.indexOf("undefined") < 0, "spell11 q " + r.q);
        if (r.answer) {
          assert.ok(r.word && r.answer === r.word.w && ["merk", "hear", "hearsent"].indexOf(r.kind) >= 0, "spell11 write " + r.kind);
          assert.strictEqual(r.kind, L <= 2 ? "merk" : (L === 3 ? "hear" : "hearsent"), "spell11 write kind at L" + L);
        } else {
          assert.ok(r.opts.indexOf(r.ans) >= 0 && new Set(r.opts).size === r.opts.length, "spell11 options " + r.q + " " + r.opts);
          assert.ok(r.n >= 3 && r.opts.length >= r.n, "spell11 n " + r.q + " " + r.opts);
          assert.ok(r.hint && r.hint.length > 8, "spell11 hint " + r.q);
          if (r.kind !== "gap") assert.ok(r.hint.toLowerCase().indexOf(String(r.ans).toLowerCase()) < 0, "spell11 hint reveals answer: " + r.ans + " / " + r.hint);
          if (r.kind === "rhyme") assert.ok(r.opts.indexOf(r.cue) < 0, "spell11 rhyme cue among options " + r.cue);
          if (r.topic === "spell") assert.ok(L <= 3 && r.kind === "choose", "spell11 choose only up to L3");
        }
      }
      if (id === "lesen") {
        assert.strictEqual(r.mode, MM.lesen.PLAN[L][(i % 6) % MM.lesen.PLAN[L].length], "lesen mode order");
        assert.ok(r.opts.indexOf(r.ans) >= 0 && new Set(r.opts).size === r.opts.length && r.opts.length >= 3, "lesen options " + r.q + " " + r.opts);
        if (r.mode === "blitz") assert.ok(r.ms >= 400 && r.ms <= 1600 && r.group.indexOf(r.word) >= 0, "lesen blitz");
        else {
          assert.ok(r.text.length > 20 && r.n >= 8 && r.ask && /\?$/.test(r.ask), "lesen read " + r.q);
          var lowT = r.text.toLowerCase();   // almeno una parola della risposta sta nel testo
          assert.ok(String(r.ans).toLowerCase().replace(/\.$/, "").split(" ").some(function (x) { return x.length >= 3 && lowT.indexOf(x.slice(0, 4)) >= 0; }),
                    "lesen: la risposta non sta nel testo: " + r.ans + " / " + r.text);
          assert.strictEqual(r.cover, L >= 4, "lesen cover");
        }
      }
      if (id === "wegeplus" || id === "wegeminus") {
        var P = id === "wegeplus", f = function (a, b) { return P ? a + b : a - b; };
        assert.strictEqual(r.kind, MM.wege.PLAN[(i % 6) % MM.wege.PLAN.length], "wege plan order");
        assert.ok(r.q && r.q.length <= 48 && r.q.indexOf("undefined") < 0 && r.q.indexOf("NaN") < 0, "wege q " + r.q);
        if (r.kind === "zehner") {
          assert.strictEqual(r.tasks.length, 2, "wege zehner pair");
          assert.strictEqual(r.tasks.filter(function (k) { return k.cross; }).length, 1, "wege zehner: genau eine mit Übergang " + r.q);
          r.tasks.forEach(function (k, j) {
            assert.strictEqual(k.ans, f(k.a, k.b), "wege zehner ans");
            assert.ok(k.z >= 1 && k.z <= 9 && k.ans >= 11 && k.ans <= 99 && k.b >= 1 && k.b <= 9, "wege zehner range " + r.q);
            assert.strictEqual(k.cross, P ? (k.a % 10) + k.b >= 10 : (k.a % 10) < k.b, "wege zehner cross " + r.q);
            assert.strictEqual(r.answers[2 * j], k.z); assert.strictEqual(r.answers[2 * j + 1], k.ans);
          });
        } else if (r.kind === "tripel") {
          assert.strictEqual(r.rows.length, 3, "wege tripel rows");
          r.rows.forEach(function (w, j) {
            assert.strictEqual(w.ans, f(r.a, w.b), "wege tripel ans"); assert.strictEqual(r.answers[j], w.ans);
            assert.ok(w.ans >= 1 && w.ans <= 140 && w.b >= 1, "wege tripel range " + r.q);
          });
          assert.strictEqual(r.rows[2].b, r.z + r.e, "wege tripel: die dritte ist beides");
          if (!P || L === 1) r.rows.forEach(function (w) { assert.ok(w.ans <= 99, "wege tripel bis 100 " + r.q); });
        } else if (r.kind === "leicht") {
          assert.ok(r.rows.length === (L >= 3 ? 4 : 3) && r.order.length === r.rows.length && r.easyIdx === r.order[0], "wege leicht rows");
          assert.strictEqual(r.rows[r.easyIdx].b % 10, 0, "wege leicht: die leichte ist ein glatter Zehner");
          assert.strictEqual(r.rows.filter(function (w) { return w.b % 10 === 0; }).length, 1, "wege leicht: nur eine glatte " + r.q);
          assert.strictEqual(new Set(r.rows.map(function (w) { return w.b; })).size, r.rows.length, "wege leicht distinct " + r.q);
          r.rows.forEach(function (w) {
            assert.strictEqual(w.ans, f(w.a, w.b), "wege leicht ans"); assert.ok(w.ans >= 1 && w.ans <= 99 && w.b >= 1, "wege leicht range " + r.q);
            if (w.ref !== null) assert.ok(r.rows.some(function (x) { return x.b === w.ref; }), "wege leicht ref im Päckchen " + r.q);
          });
          r.order.forEach(function (ix, k) { assert.strictEqual(r.answers[k], r.rows[ix].ans, "wege leicht answers order"); });
        } else {
          assert.strictEqual(r.ans, f(r.a, r.b), "wege weg ans");
          assert.ok(r.ans >= 11 && r.ans <= 99 && r.a >= 11 && r.b >= 11 && r.a <= 99 && r.b <= 99, "wege weg range " + r.q);
          assert.strictEqual(r.cross, P ? (r.a % 10) + (r.b % 10) >= 10 : (r.a % 10) < (r.b % 10), "wege weg cross flag " + r.q);
          if ((i % 6) % 5 === 4) assert.ok(r.cross, "wege: 5. Runde mit Übergang");
          if ((i % 6) % 5 === 3 && L <= 2) assert.ok(!r.cross, "wege: 4. Runde ohne Übergang");
          var wys = MM.wege.waysFor(r, L);
          assert.ok(wys.length >= 2 && wys.indexOf("schritt") >= 0 && wys.indexOf("bild") >= 0, "wege ways " + wys);
          assert.strictEqual(wys.indexOf("kopf") >= 0, L >= 4, "wege: im Kopf erst ab Stufe 4");
          wys.forEach(function (w) {
            var st = MM.wege.steps(r, w);
            assert.ok(st.length >= 1 && st.length <= 3, "wege steps " + w);
            assert.strictEqual(st[st.length - 1].ans, r.ans, "wege " + w + " endet beim Ergebnis " + r.q);
            st.forEach(function (s) {
              assert.ok(s.ans >= 1 && s.ans <= 109 && s.ans === Math.floor(s.ans), "wege step range " + w + " " + r.q + " → " + s.ans);
              assert.ok(s.hint && s.hint.length > 8 && s.hint.indexOf("{") < 0, "wege hint " + w + ": " + s.hint);
              var pp = s.parts;   // jede Zeile ist eine richtige kleine Rechnung
              assert.strictEqual(pp[1] === "+" ? pp[0] + pp[2] : pp[0] - pp[2], s.ans, "wege step calc " + w + ": " + pp.join(" "));
              assert.ok(pp[0] >= 1 && pp[2] >= 1, "wege step operands " + w + ": " + pp.join(" "));
            });
          });
        }
      }
      assert.ok(r && typeof r === "object", id + " makeRound");
      if (id === "wall") { assert.ok(r.steps.length > 0 && r.steps.length === Object.keys(r.hidden).length, "wall steps"); assert.ok(r.rows[r.rows.length - 1][0] <= 100, "wall top"); }
      if (id === "triangle") assert.strictEqual(r.steps.length, Object.keys(r.hidden).length, "triangle steps");
      if (id === "patterns" && r.mode === "num") r.seq.forEach(function (v) { assert.ok(v >= 0 && v <= 100, "pattern range " + v); });
      if (id === "neighbours") r.steps.forEach(function (s) { assert.ok(s.v >= 0 && s.v <= 100, "neighbour range"); });
      if (id === "numberline" && r.mode !== "board") assert.ok(r.n >= r.lo && r.n <= r.hi, "numberline range");
      if (id === "hundred") assert.ok(r.ans >= 0 && r.ans <= 100, "hundred range " + r.ans);
      if (id === "tens") assert.ok(r.n >= 0 && r.n <= 99, "tens range");
      if (id === "always100") {
        assert.ok(r.rows.length >= 3 && r.answers.length === r.rows.length && r.order.length === r.rows.length, "always100 rows");
        r.rows.forEach(function (w) { assert.ok(w.a >= 0 && w.a <= 99 && w.a + w.ans === 100, "always100 " + w.a); });
        r.answers.forEach(function (v) { assert.ok(v >= 1 && v <= 100, "always100 ans " + v); });
        if (r.kind === "easy") { assert.strictEqual(r.rows[r.easyIdx].a % 10, 0, "always100 easy is a ten"); assert.strictEqual(r.order[0], r.easyIdx, "always100 easy first"); }
        else if (r.pattern) { var st = r.rows[1].a - r.rows[0].a; r.rows.forEach(function (w, j) { if (j) assert.strictEqual(w.a - r.rows[j - 1].a, st, "always100 pattern"); }); }
        if (L <= 4) r.rows.forEach(function (w) { assert.strictEqual(w.form, "plus", "always100 form"); });
      }
      if (id === "francs") {
        if (r.kind === "table") {
          assert.strictEqual(r.tops.length, r.answers.length, "francs table");
          r.tops.forEach(function (n, j) {
            assert.strictEqual(r.answers[j], r.mode === "double" ? 2 * n : n / 2, "francs table " + n);
            assert.ok(r.answers[j] >= 1 && r.answers[j] <= 100 && r.answers[j] === Math.floor(r.answers[j]), "francs range " + r.answers[j]);
            if (j) assert.strictEqual(n - r.tops[j - 1], r.step, "francs step");
          });
        } else {
          assert.ok(r.ans >= 1 && r.ans <= 100 && r.ans === Math.floor(r.ans), "francs story range " + r.ans);
          assert.ok(r.text.length > 20 && r.hint.length > 8 && r.text.indexOf("{") < 0 && r.hint.indexOf("{") < 0, "francs text " + r.text);
          if (L === 3) assert.ok(r.form === "double" || r.form === "half", "francs L3 forms");
          if (r.form === "double") assert.strictEqual(r.ans, 2 * r.n, "francs double");
          if (r.form === "half" || r.form === "reverse") assert.strictEqual(r.ans, r.n / 2, "francs half");
          if (r.form === "together") assert.strictEqual(r.ans, 3 * r.n, "francs together");
          if (r.form === "halfTogether") assert.strictEqual(r.ans, r.n + r.n / 2, "francs halfTogether");
        }
      }
    }
  });
  // choicesFrom: sempre 3 valori unici con la risposta giusta dentro
  for (var k = 0; k < 2000; k++) {
    var c = MM.ui.randInt(0, 100), out = MM.ui.choicesFrom(c, [c + 1, c - 1, c + 10, 999, -5, c], 3, 0, 100);
    assert.strictEqual(out.length, 3); assert.ok(out.indexOf(c) >= 0); assert.strictEqual(new Set(out).size, 3);
    out.forEach(function (v) { assert.ok(v >= 0 && v <= 100); });
  }
}

/* ---------- dati dei giochi nuovi ---------- */
(function () {
  var W = MM.winter.WORDS.map(function (w) { return w.w; });
  assert.strictEqual(W.length, 29, "Winter: 29 Lernwörter"); assert.strictEqual(new Set(W).size, 29, "Winter: parole doppie");
  assert.ok(W.indexOf("Punsch") >= 0 && W.indexOf("Punch") < 0, "Winter: Punsch (Korrektur der Wortliste)");
  // un giro passa tutte le parole prima di ripeterne una
  var seen = {}; for (var i = 0; i < 29; i++) seen[MM.games.winterprobe.makeRound(1, i).word.w] = 1;
  assert.strictEqual(Object.keys(seen).length, 29, "Winter: il giro non passa tutte le parole");
  var K = MM.spell11.WORDS;
  assert.strictEqual(K.length, 16, "Spelling: 16 key words");
  K.forEach(function (w) {
    assert.strictEqual(w.w.slice(w.gap[0], w.gap[0] + w.gap[1]), w.opts[0], "spell11 pattern " + w.w);
    assert.ok(new Set(w.opts).size === w.opts.length && w.opts.length >= 3, "spell11 opts " + w.w);
    assert.ok(w.traps.length === 3 && w.traps.indexOf(w.w) < 0 && new Set(w.traps).size === 3, "spell11 traps " + w.w);
    assert.ok(w.clue.toLowerCase().indexOf(w.w.toLowerCase()) < 0, "spell11 clue contains the word " + w.w);
    assert.ok(w.sent.indexOf("___") >= 0 && w.sent.toLowerCase().indexOf(w.w.toLowerCase()) < 0, "spell11 sentence " + w.w);
    Object.keys(MM.spell11.FAM_HINT).forEach(function (f) { assert.ok(MM.spell11.FAM_HINT[f].toLowerCase().indexOf(w.w.toLowerCase()) < 0, "spell11 family hint contains key word " + w.w); });
  });
  MM.spell11.RHYMES.forEach(function (p) { assert.ok(K.some(function (w) { return w.w === p[1]; }), "spell11 rhyme target " + p[1]); });
  MM.lesen.SENTENCES.forEach(function (x) { assert.ok(x.s && x.q && x.a && x.x.length === 2 && x.x.indexOf(x.a) < 0, "lesen sentence " + x.s); });
  MM.lesen.TEXTS.forEach(function (x) { assert.ok(x.qs.length === 3 && x.s.split(" ").length >= 30 && x.s.split(" ").length <= 50, "lesen text " + x.title + " " + x.s.split(" ").length); });
  MM.lesen.BLITZ.forEach(function (g) { assert.ok(g.length === 4 && new Set(g).size === 4, "lesen blitz group " + g); });
})();

/* ---------- Nomen-Detektiv + Nomen-Probe-Prüfung (Deutschprüfung 14.12.) ---------- */
(function () {
  var N = MM.nomen, ARTS = ["der", "die", "das"], BY = {};
  function low(s) { return String(s).toLowerCase(); }
  function de(s) { return String(s).replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/Ä/g, "A").replace(/Ö/g, "O").replace(/Ü/g, "U"); }
  function bare(s) { return String(s).replace(/[.,!?]+$/, ""); }
  // dati: parole uniche, articolo valido, plurale coerente con il suo tipo
  N.NOUNS.forEach(function (n) {
    assert.ok(!BY[n.w], "nomen: parola doppia " + n.w); BY[n.w] = n;
    assert.ok(ARTS.indexOf(n.art) >= 0 && /^[A-ZÄÖÜ][a-zäöü]+$/.test(n.w) && n.pic, "nomen: dato " + n.w);
    assert.ok(n.w.indexOf("ß") < 0 && String(n.pl).indexOf("ß") < 0, "nomen: ß (Schweiz: ss) " + n.w);
    if (!n.pl) return;
    var w = n.w, pl = n.pl, ok = {
      same: pl === w, s: pl === w + "s", e: pl === w + "e", n: pl === w + "n" || pl === w + "en", nn: pl === w + "nen",
      u: pl !== w && de(pl) === de(w), ue: pl !== de(pl) && de(pl) === de(w) + "e", er: de(pl) === de(w) + "er"
    }[n.pt];
    assert.ok(ok, "nomen: Mehrzahl " + w + " → " + pl + " (" + n.pt + ")");
    assert.ok(N.PL_HINT[n.pt] && N.PL_HINT[n.pt].indexOf(pl) < 0, "nomen: PL_HINT " + n.pt);
    var tr = N.plTraps(n);
    assert.ok(tr.length >= 2 && tr.indexOf(pl) < 0 && new Set(tr).size === tr.length, "nomen: plTraps " + w + " " + tr);
    assert.ok(N.checkPlural(pl, n).ok && !N.checkPlural(w + "x", n).ok, "nomen: checkPlural " + w);
    tr.concat([low(pl), "", "xyz"]).forEach(function (bad) {
      if (bad === pl) return;
      var res = N.checkPlural(bad, n);
      assert.ok(!res.ok && res.hint && res.hint.length > 8 && res.hint.indexOf(pl) < 0, "nomen: Mehrzahl-Tipp " + w + " / " + bad + " / " + res.hint);
    });
  });
  N.MANY.forEach(function (m) { assert.ok(m.art === "die" && m.many && N.artHint(m).indexOf(" die ") < 0, "nomen: MANY " + m.w); });
  N.NOUNS.forEach(function (n) { var h = N.artHint(n); assert.ok(h.length > 20 && h.indexOf(n.art + " " + n.w) < 0, "nomen: artHint verrät den Begleiter " + n.w); });
  Object.keys(N.GROUPS).forEach(function (g) {
    assert.strictEqual(N.GROUPS[g].length, 5, "nomen: Gruppe " + g);
    N.GROUPS[g].forEach(function (w) { assert.ok(BY[w] || N.MANY.some(function (m) { return m.w === w; }), "nomen: Gruppenwort unbekannt " + w); });
  });
  N.COMP.forEach(function (c) {
    assert.ok(BY[c.a] && BY[c.b] && c.art === BY[c.b].art && c.artA === BY[c.a].art, "nomen: Kompositum " + c.w);
    assert.strictEqual(c.fuge, low(c.w) !== low(c.a + c.b), "nomen: Fuge " + c.w);
    assert.ok(/^[A-ZÄÖÜ][a-zäöü]+$/.test(c.w) && low(c.w).slice(-c.b.length) === low(c.b), "nomen: Kompositum endet mit dem 2. Nomen " + c.w);
    c.x.forEach(function (x) {
      assert.ok(BY[x] && x !== c.b && !N.COMP.some(function (o) { return o.a === c.a && o.b === x; }), "nomen: falscher Partner " + c.a + "+" + x);
    });
    assert.ok(N.checkCompound(c.w, c).ok, "nomen: checkCompound " + c.w);
    [low(c.w), c.a + " " + c.b, c.a + c.b, "", "xyz"].forEach(function (bad) {
      if (bad === c.w) return;
      var res = N.checkCompound(bad, c);
      assert.ok(!res.ok && res.hint.length > 8 && res.hint.indexOf(c.w) < 0, "nomen: Kompositum-Tipp " + c.w + " / " + bad);
    });
  });
  N.ABS3.forEach(function (t3) { assert.ok(BY[t3[0]] && BY[t3[0]].kind === "A" && new Set(t3.map(low)).size === 3, "nomen: ABS3 " + t3); });
  assert.ok(N.SENTENCES.length >= 40 && new Set(N.SENTENCES).size === N.SENTENCES.length, "nomen: Sätze");
  N.VERBS.concat(N.ADJS).forEach(function (w) { assert.ok(w === low(w) && !BY[w.charAt(0).toUpperCase() + w.slice(1)], "nomen: Tun-/Wiewort " + w); });

  // generazione: ogni tema a ogni livello
  function checkRound(r, id, L, topic) {
    var where = id + " L" + L + " " + topic + ": ";
    assert.strictEqual(r.topic, topic, where + "topic");
    [r.q, r.prompt].forEach(function (s) { assert.ok(s && s.indexOf("{") < 0 && s.indexOf("undefined") < 0 && s.indexOf("null") < 0, where + "testo " + s); });
    if (r.kind === "mark") {
      assert.ok(r.shown.length === r.toks.length && r.marks.length >= 1 && r.marks.length < r.toks.length, where + "marks " + r.q);
      r.marks.forEach(function (m, k) { assert.ok(m >= 0 && m < r.toks.length && (!k || m > r.marks[k - 1]), where + "marks ordinati " + r.marks); });
      assert.strictEqual(r.sentence, r.toks.map(function (t) { return t.text; }).join(" "), where + "sentence");
      r.toks.forEach(function (t, i) {
        var marked = r.marks.indexOf(i) >= 0;
        if (t.noun) assert.ok(BY[bare(t.text)] || N.MANY.some(function (m) { return m.w === bare(t.text); }), where + "Nomen im Satz nicht in der Liste: " + t.text);
        else assert.ok(!BY[bare(t.text)], where + "Nomen im Satz nicht markiert: " + t.text + " / " + r.sentence);
        if (r.what === "nomen") {
          assert.strictEqual(marked, !!t.noun, where + "Nomen ≠ marks " + r.q);
          assert.strictEqual(r.shown[i], r.form === "GROSS" ? t.text.toUpperCase() : t.text.toLowerCase(), where + "Schreibweise " + r.shown[i]);
        } else assert.strictEqual(marked, r.shown[i] !== t.text, where + "Fehler ≠ marks: " + r.shown[i] + " / " + t.text);
      });
      if (r.what === "fehler") assert.ok(r.marks.length >= 2, where + "mindestens zwei Fehler");
      return;
    }
    if (r.opts) {
      assert.ok(r.opts.indexOf(r.ans) >= 0 && new Set(r.opts).size >= 2, where + "opts " + r.q + " " + r.opts);
      assert.ok(r.hint && r.hint.length > 12 && r.hint.indexOf("{") < 0, where + "hint " + r.q);
      if (ARTS.indexOf(r.ans) < 0) assert.ok(low(r.hint).indexOf(low(r.ans)) < 0, where + "il suggerimento contiene la risposta: " + r.ans + " / " + r.hint);
      else assert.ok(r.done || r.picked || r.q.indexOf("Mehrzahl") >= 0, where + "Begleiter ohne Abschluss " + r.q);
      if (r.fixed) assert.deepStrictEqual(r.opts, ["richtig", "falsch"], where + "rf");
    }
    if (r.answer !== undefined) {
      assert.ok(typeof r.answer === "string" && r.answer.length >= 2 && r.check(r.answer).ok, where + "answer " + r.answer);
      ["", "xyz", r.answer + "x", low(r.answer), de(r.answer), r.answer.toUpperCase(), "das " + r.answer, r.answer.replace(/^(der|die|das) /, "")].forEach(function (bad) {
        if (bad === r.answer) return;
        var res = r.check(bad);
        assert.ok(!res.ok, where + "accetta «" + bad + "» per " + r.answer);
        assert.ok(res.hint && res.hint.length > 12 && res.hint.indexOf(r.answer) < 0, where + "il suggerimento contiene la risposta: " + r.answer + " / " + res.hint);
      });
      // quello che si vede sullo schermo non è già la soluzione scritta giusta
      if (["begleiter", "zus", "zus2"].indexOf(r.topic) >= 0) [r.card, r.prompt].concat((r.parts || []).map(function (x) { return x[1]; })).forEach(function (s) {
        if (s) assert.ok(String(s).indexOf(r.answer) < 0, where + "la soluzione è già sullo schermo: " + s);
      });
      if (r.card && (r.topic !== "gross" || r.isNoun)) assert.ok(r.card !== r.answer, where + "card = answer");
      if (r.reveal) assert.ok(r.parts.every(function (x) { return x[1] === ""; }) && r.reveal.every(function (x) { return x[0] && x[1] && BY[x[1]]; }) && L >= 3, where + "Bilder-Aufgabe");
    } else assert.ok(r.opts, where + "né scelte né scrittura");
  }
  var kinds = {};
  for (var L = 1; L <= 5; L++) N.TOPICS.forEach(function (topic, idx) {
    for (var k = 0; k < 250; k++) { var r = MM.games.nomen.makeRound(L, idx); checkRound(r, "nomen", L, topic); kinds[L + topic + (r.answer !== undefined ? "T" : "C") + r.kind] = 1; }
  });
  N.PROBE.forEach(function (topic, idx) {
    for (var k = 0; k < 250; k++) {
      var r = MM.games.nomenprobe.makeRound(1, idx); checkRound(r, "nomenprobe", 4, topic);
      if (r.kind === "mark") assert.strictEqual(r.listen, false, "nomenprobe: niente «Nochmal hören» sulla frase");
    }
  });
  assert.strictEqual(N.PROBE.length, MM.games.nomenprobe.rounds, "nomenprobe: 12 Aufgaben");
  // la progressione: scelte ai livelli bassi, scrittura in alto
  ["begleiter", "mehrzahl", "zus"].forEach(function (tp) {
    assert.ok(kinds["1" + tp + "Ctext"] && !kinds["1" + tp + "Ttype"], "nomen L1 " + tp + ": si sceglie");
    assert.ok(kinds["4" + tp + "Ttype"], "nomen L4 " + tp + ": si scrive");
  });
  assert.strictEqual(N.COMP.filter(function (c) { return c.bild; }).length, 12, "nomen: 12 Bilder-Komposita");
  ["Eisen", "Jagd", "Stich", "Käfig", "Kocher", "Tier", "Eis", "Auto", "Wasser", "Wespe", "Erdbeere"].forEach(function (w) { assert.ok(!BY[w].noBeg, "nomen: Begleiter von " + w + " wird gefragt"); });
  assert.ok(kinds["3zus2Ttext"] && kinds["4zus2Ttype"] && kinds["1findenCmark"] && kinds["5finden2Cmark"], "nomen: forme attese " + Object.keys(kinds).length);
})();

/* ---------- esegui ---------- */
var t0 = Date.now();
assert.strictEqual(appNode.querySelectorAll(".game-card").length, N_GAMES, N_GAMES + " carte in home");
assert.strictEqual(appNode.querySelectorAll(".section-label").length, 13, "13 sezioni in home");
// il tutor: carta in home (non è un gioco) e bottone dentro l'esercizio, che apre Stella SOPRA il gioco
assert.strictEqual(appNode.querySelectorAll(".stella-card").length, 1, "carta Frag Stella in home");
(function () {
  appNode.querySelectorAll(".game-card").filter(function (c) { return c.textContent.indexOf(MM.i18n.t("g_wegeminus")) >= 0; })[0].click();
  var ask = appNode.querySelector(".ask-btn");
  assert.ok(ask, "bottone Frag Stella nell'esercizio");
  var stageBefore = appNode.querySelector(".stage").all().length;
  ask.click();
  var over = body.querySelector(".stella-over"), fr = body.querySelector(".stella-frame");
  assert.ok(over && fr && /^stella\.html\?emb=1&l=(de|en)$/.test(fr.getAttribute("src")), "riquadro di Stella aperto");
  var tk = global.MM_STELLA_TASK;
  assert.ok(tk && tk.subject === "math" && tk.text.indexOf("Game: " + MM.i18n.t("g_wegeminus")) === 0 &&
            tk.text.indexOf("Instruction on her screen: ") > 0 && tk.text.indexOf("Exercise as the app records it: ") > 0 &&
            tk.text.length <= 700, "esercizio in corso per Stella: " + JSON.stringify(tk));
  over.querySelector(".stella-close").click();
  assert.ok(!body.querySelector(".stella-over") && global.MM_STELLA_TASK === null, "riquadro chiuso");
  assert.strictEqual(appNode.querySelector(".stage").all().length, stageBefore, "l'esercizio è rimasto com'era");
  appNode.querySelector(".topbar .icon-btn").click();   // ← torna in home
  assert.strictEqual(appNode.querySelectorAll(".game-card").length, N_GAMES, "di nuovo in home");
})();
genChecks();
var LV = LEVELS;
["de", "en"].forEach(function (lang) {
  MM.i18n.setLang(lang);
  Object.keys(LV).forEach(function (id) {
    for (var L = 1; L <= LV[id]; L++) for (var rep = 0; rep < 3; rep++) drive(id, L);
  });
});
var summary = MM.storage.getSummary();
assert.strictEqual(summary.length, N_GAMES, "summary " + N_GAMES + " skill");
summary.forEach(function (s) { assert.ok(s.attempts > 0, "attempts " + s.id); });
// statistiche per parola (Schwere Wörter): ogni parola ha registrato almeno un esito
var ws = MM.storage.wordStats();
assert.ok(Object.keys(ws).length >= 10, "word stats: " + Object.keys(ws).length);
// registro esercizi + report giornaliero (email e pannello)
var lg = MM.storage.log();
assert.ok(lg.length > 0 && lg.length <= 400, "log size " + lg.length);
lg.forEach(function (e) { assert.ok(e.g && e.t && e.s && typeof e.q === "string" && e.q.indexOf("{") < 0 && Array.isArray(e.w), "log entry " + JSON.stringify(e)); });
var rep = MM.report.daily(null);
// (il registro tiene al massimo 400 righe e i timer finti non fanno passare il tempo: restano gli ultimi giochi)
assert.ok(rep.rounds > 50 && rep.games.length >= 1 && rep.sessions >= 1, "report oggi: " + rep.rounds + " / " + rep.games.length + " / " + rep.sessions);
assert.ok(rep.games.some(function (g) { return g.errors.length > 0 && g.errors[0].w.length > 0; }), "report errori con la risposta sbagliata");
var txt = MM.report.text(null, new Date()).join("\n");
assert.ok(txt.indexOf("OGGI") === 0 && txt.indexOf("Errori di oggi") > 0 && txt.indexOf("Ultimi giorni") > 0 && txt.indexOf("{") < 0, "report testo:\n" + txt.slice(0, 300));
assert.ok(MM.report.history(null, 7).length >= 1, "report history");
// pannello genitori (con il pannello "Heute" in cima)
var wrap = new Node("div"); MM.parent.render(wrap);
assert.ok(wrap.querySelectorAll(".skill-row").length === N_GAMES, "parent rows");
assert.ok(wrap.querySelectorAll(".word-row").length > 5, "parent report rows");
console.log("OK — sessioni: " + stats.sessions + ", errori simulati con suggerimento: " + stats.wrong + ", " + (Date.now() - t0) + " ms");
