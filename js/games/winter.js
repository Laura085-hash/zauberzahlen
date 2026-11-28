/* ===== Winter-Wörter — Wörterprüfung «Thema Winter» vom Montag, 30. November 2026 (Deutsch) =====
   29 Lernwörter aus der Elterninformation (mit der Korrektur der Wortliste: Punsch, nicht «Punch»):
   Winter · Schneemann · Schneesturm · frieren · Schlitten · Schneeflocke · Skifahren · Handschuhe · Mütze · Schal ·
   rutschen · glatt · Schlittschuhe · Winterjacke · Weihnachten · Plätzchen · Kerzen · gemütlich · Stiefel ·
   Winterferien · Familie · Punsch · schön · weiss · Geschenk · Frost · Eiszapfen · Tannenbaum · Zuckerstange.
   So läuft die Prüfung: die Lehrperson sagt jedes Wort mehrmals deutlich vor, die Kinder schreiben es selbstständig auf.
   Zwei Spiele:
     winter       — Stufen (ein Round wechselt die Arten der Stufe):
                    1 Schreibweise erkennen + fehlende Buchstaben + anschauen-merken-schreiben ·
                    2 fehlende Buchstaben + merken-schreiben + hören · 3 merken-schreiben + hören ·
                    4 nur hören (mit Bild) · 5 nur hören OHNE Bild (= so ist die Prüfung)
     winterprobe  — Probe-Prüfung: 10 Wörter, nur hören, ohne Bild, jedes Wort zweimal vorgesagt.
   Ogni giro passa TUTTE le 29 parole prima di ripeterne una (le difficili e le sbagliate per prime).
   Regola: dopo un errore mai la parola giusta — lettere rosse, sillabe a voce, suggerimento sul metodo. */
(function () {
  var ui = MM.ui, t = function (k, v) { return MM.i18n.t(k, v); }, D = MM.diktat;

  // gaps: [inizio, lunghezza, [giusto, trappola, trappola]] — trappole = errori tipici di Joy
  // (v/w/f, doppie mancanti, ck→k, tz→z, ü→u, ie→i, ee→e, h muta, d finale→t, Sch→Sh, maiuscola nei verbi/aggettivi)
  var WORDS = [
    { w: "Winter",        pic: "🌨️", syl: ["Win", "ter"],              hard: 2, gaps: [[0, 1, ["W", "V", "w"]], [3, 1, ["t", "d", "tt"]]] },
    { w: "Schneemann",    pic: "⛄", syl: ["Schnee", "mann"],          hard: 4, gaps: [[4, 2, ["ee", "e", "eh"]], [8, 2, ["nn", "n", "hn"]], [0, 3, ["Sch", "Sh", "Sc"]]] },
    { w: "Schneesturm",   pic: "🌬️", syl: ["Schnee", "sturm"],         hard: 5, gaps: [[4, 2, ["ee", "e", "eh"]], [6, 2, ["st", "scht", "sd"]], [10, 1, ["m", "n", "mm"]]] },
    { w: "frieren",       pic: "🥶", syl: ["frie", "ren"],             hard: 4, gaps: [[2, 2, ["ie", "i", "ih"]], [0, 1, ["f", "F", "v"]], [5, 2, ["en", "n", "än"]]] },
    { w: "Schlitten",     pic: "🛷", syl: ["Schlit", "ten"],           hard: 4, gaps: [[5, 2, ["tt", "t", "d"]], [0, 3, ["Sch", "Sh", "Sc"]], [4, 1, ["i", "ie", "ü"]]] },
    { w: "Schneeflocke",  pic: "❄️", syl: ["Schnee", "flo", "cke"],    hard: 5, gaps: [[9, 2, ["ck", "k", "kk"]], [4, 2, ["ee", "e", "eh"]], [6, 1, ["f", "v", "ff"]]] },
    { w: "Skifahren",     pic: "⛷️", syl: ["Ski", "fah", "ren"],       hard: 5, gaps: [[4, 2, ["ah", "a", "aa"]], [0, 2, ["Sk", "Sch", "Sc"]], [3, 1, ["f", "v", "ff"]]] },
    { w: "Handschuhe",    pic: "🧤", syl: ["Hand", "schu", "he"],      hard: 5, gaps: [[3, 1, ["d", "t", "dt"]], [7, 2, ["uh", "u", "uu"]], [4, 3, ["sch", "sh", "ch"]]] },
    { w: "Mütze",         pic: "🧢", syl: ["Müt", "ze"],               hard: 4, gaps: [[1, 1, ["ü", "u", "i"]], [2, 2, ["tz", "z", "ts"]]] },
    { w: "Schal",         pic: "🧣", syl: ["Schal"],                   hard: 3, gaps: [[0, 3, ["Sch", "Sh", "Sc"]], [3, 2, ["al", "all", "ahl"]]] },
    { w: "rutschen",      pic: "🛝", syl: ["rut", "schen"],            hard: 4, gaps: [[2, 4, ["tsch", "sch", "tch"]], [0, 1, ["r", "R", "l"]], [1, 1, ["u", "ü", "o"]]] },
    { w: "glatt",         pic: "⚠️", syl: ["glatt"],                   hard: 3, gaps: [[3, 2, ["tt", "t", "d"]], [0, 1, ["g", "G", "k"]]] },
    { w: "Schlittschuhe", pic: "⛸️", syl: ["Schlitt", "schu", "he"],   hard: 5, gaps: [[5, 2, ["tt", "t", "d"]], [10, 2, ["uh", "u", "uu"]], [0, 3, ["Sch", "Sh", "Sc"]]] },
    { w: "Winterjacke",   pic: "🧥", syl: ["Win", "ter", "ja", "cke"], hard: 4, gaps: [[8, 2, ["ck", "k", "kk"]], [6, 1, ["j", "J", "g"]], [0, 1, ["W", "V", "w"]]] },
    { w: "Weihnachten",   pic: "🎅", syl: ["Weih", "nach", "ten"],     hard: 5, gaps: [[1, 3, ["eih", "ei", "ai"]], [6, 2, ["ch", "k", "g"]], [0, 1, ["W", "V", "w"]]] },
    { w: "Plätzchen",     pic: "🍪", syl: ["Plätz", "chen"],           hard: 5, gaps: [[2, 1, ["ä", "e", "a"]], [3, 2, ["tz", "z", "ts"]], [5, 2, ["ch", "sch", "g"]]] },
    { w: "Kerzen",        pic: "🕯️", syl: ["Ker", "zen"],              hard: 3, gaps: [[3, 1, ["z", "tz", "ts"]], [0, 1, ["K", "C", "G"]], [1, 1, ["e", "ä", "ö"]]] },
    { w: "gemütlich",     pic: "🛋️", syl: ["ge", "müt", "lich"],       hard: 5, gaps: [[3, 1, ["ü", "u", "i"]], [6, 3, ["ich", "isch", "ig"]], [0, 1, ["g", "G", "k"]]] },
    { w: "Stiefel",       pic: "👢", syl: ["Stie", "fel"],             hard: 4, gaps: [[2, 2, ["ie", "i", "ih"]], [0, 2, ["St", "Scht", "Sd"]], [4, 1, ["f", "ff", "v"]]] },
    { w: "Winterferien",  pic: "🏂", syl: ["Win", "ter", "fe", "ri", "en"], hard: 4, gaps: [[6, 1, ["f", "v", "F"]], [9, 2, ["ie", "i", "je"]], [0, 1, ["W", "V", "w"]]] },
    { w: "Familie",       pic: "👨‍👩‍👧", syl: ["Fa", "mi", "lie"],      hard: 4, gaps: [[5, 2, ["ie", "i", "je"]], [0, 1, ["F", "V", "f"]], [2, 1, ["m", "mm", "n"]]] },
    { w: "Punsch",        pic: "☕", syl: ["Punsch"],                  hard: 4, gaps: [[3, 3, ["sch", "ch", "sh"]], [1, 1, ["u", "o", "ü"]], [0, 1, ["P", "B", "p"]]] },
    { w: "schön",         pic: "✨", syl: ["schön"],                   hard: 3, gaps: [[3, 1, ["ö", "o", "e"]], [0, 3, ["sch", "Sch", "sh"]], [4, 1, ["n", "nn", "hn"]]] },
    { w: "weiss",         pic: "🤍", syl: ["weiss"],                   hard: 3, gaps: [[1, 2, ["ei", "ai", "ie"]], [3, 2, ["ss", "s", "z"]], [0, 1, ["w", "W", "v"]]] },
    { w: "Geschenk",      pic: "🎁", syl: ["Ge", "schenk"],            hard: 4, gaps: [[6, 2, ["nk", "ng", "nck"]], [2, 3, ["sch", "sh", "ch"]], [0, 1, ["G", "K", "g"]]] },
    { w: "Frost",         pic: "🌡️", syl: ["Frost"],                   hard: 2, gaps: [[0, 1, ["F", "V", "f"]], [3, 2, ["st", "sst", "sd"]]] },
    { w: "Eiszapfen",     pic: "🧊", syl: ["Eis", "zap", "fen"],       hard: 5, gaps: [[0, 2, ["Ei", "Ai", "Ie"]], [5, 2, ["pf", "f", "ff"]], [3, 1, ["z", "tz", "s"]]] },
    { w: "Tannenbaum",    pic: "🎄", syl: ["Tan", "nen", "baum"],      hard: 4, gaps: [[2, 2, ["nn", "n", "hn"]], [7, 2, ["au", "ao", "aw"]], [9, 1, ["m", "n", "mm"]]] },
    { w: "Zuckerstange",  pic: "🍭", syl: ["Zu", "cker", "stan", "ge"], hard: 5, gaps: [[2, 2, ["ck", "k", "kk"]], [6, 2, ["st", "scht", "sd"]], [9, 2, ["ng", "nk", "n"]]] }
  ];

  // modi per livello: si scrive già dal livello 1 (la prova è tra pochi giorni)
  var PLAN = { 1: ["spell", "gap", "merk"], 2: ["gap", "merk", "hear"], 3: ["merk", "hear"], 4: ["hear"], 5: ["blind"] };

  function weightOf(w, stats) {
    var s = stats[w.w] || { r: 0, w: 0 };
    return Math.max(1, w.hard + 3 * s.w - s.r);
  }
  // un "giro": tutte le 29 parole una volta, poi si ricomincia. Dentro il giro escono prima (più spesso)
  // le difficili e quelle che Joy ha sbagliato. Un giro per gioco (allenamento / Probe-Prüfung).
  function makePicker() {
    var left = [], last = null;
    return function () {
      if (!left.length) left = WORDS.slice();
      var stats = MM.storage.wordStats();
      var pool = left.length > 1 ? left.filter(function (w) { return w !== last; }) : left;
      var total = 0, i;
      for (i = 0; i < pool.length; i++) total += weightOf(pool[i], stats);
      var r = Math.random() * total;
      for (i = 0; i < pool.length; i++) { r -= weightOf(pool[i], stats); if (r < 0) break; }
      last = pool[Math.min(i, pool.length - 1)];
      left.splice(left.indexOf(last), 1);
      return last;
    };
  }
  var pickTrain = makePicker(), pickProbe = makePicker();

  function misspell(word, gi, oi) {
    var g = word.gaps[gi], w = word.w;
    return w.slice(0, g[0]) + g[2][oi] + w.slice(g[0] + g[1]);
  }
  // n varianti sbagliate diverse della parola
  function variants(word, n) {
    var seen = {}, out = [], guard = 0;
    while (out.length < n && guard++ < 80) {
      var gi = ui.randInt(0, word.gaps.length - 1), g = word.gaps[gi];
      var m = misspell(word, gi, ui.randInt(1, g[2].length - 1));
      if (m !== word.w && !seen[m]) { seen[m] = true; out.push(m); }
    }
    return out;
  }

  function picture(w) { return ui.el("div", { class: "picword" }, [w.pic]); }

  // la parola con le sillabe colorate a turno (Lesen & Merken)
  function merkwort(w) {
    var el = ui.el("div", { class: "merkwort" });
    w.syl.forEach(function (s, i) { el.appendChild(ui.el("span", { class: i % 2 ? "s2" : "s1" }, [s])); });
    return el;
  }

  // statistiche per parola: conta solo il 1° tentativo
  function recordFirst(api, w, ok) { if (api.attempts === 0) MM.storage.recordWord(w.w, ok); }
  function hooks(w, api) {
    return {
      onWrong: function () { if (api.attempts === 1) MM.storage.recordWord(w.w, false); MM.audio.speakSyllables(w.syl); },
      onOk: function () { if (api.attempts === 0) MM.storage.recordWord(w.w, true); }
    };
  }
  function wordBox(mount, api, w) {
    var tb = D.typeBox(mount, api, function (typed) { return D.checkWord(typed, w.w); }, false, true, hooks(w, api));
    mount.appendChild(tb.button);
    return tb;
  }

  function render(mount, round, api) {
    var w = round.word;
    var holder = ui.el("div", { class: "holder words winter-holder" });

    if (round.mode === "spell") {            // Lesen: quale è scritta giusta?
      api.prompt(t("p_dSpell"));
      mount.appendChild(picture(w));
      D.say(w.w, 0.85, true);
      mount.appendChild(D.listenBtn(w.w));
      mount.appendChild(holder);
      ui.askChoices(holder, w.w, function () { return ui.shuffle([w.w].concat(variants(w, 2))); }, function (ok) {
        recordFirst(api, w, ok);
        api.submit(ok, { recall: false, hint: t("h_dSpell") });
      });

    } else if (round.mode === "gap") {       // Merken: quali lettere mancano?
      api.prompt(t("p_dGap"));
      mount.appendChild(picture(w));
      D.say(w.w, 0.85, true);
      var g = round.gap;
      var gapEl = ui.el("span", { class: "gap" }, ["?"]);
      mount.appendChild(ui.el("div", { class: "gapword" }, [
        ui.el("span", {}, [w.w.slice(0, g[0])]), gapEl, ui.el("span", {}, [w.w.slice(g[0] + g[1])])
      ]));
      mount.appendChild(D.listenBtn(w.w));
      mount.appendChild(holder);
      ui.askChoices(holder, g[2][0], function () { return ui.shuffle(g[2].slice()); }, function (ok) {
        if (ok) gapEl.textContent = g[2][0];
        recordFirst(api, w, ok);
        api.submit(ok, { recall: false, hint: t("h_dGap") });
      });

    } else if (round.mode === "merk") {      // Lesen – Merken – Schreiben: la parola sparisce, poi si scrive
      api.prompt(t("p_wMerk"));
      mount.appendChild(picture(w));
      var mk = merkwort(w); mount.appendChild(mk);
      D.say(w.w, 0.85, true);
      var ms = 1800 + 700 * w.syl.length, checked = false;
      var again = ui.el("button", { class: "btn" }, [t("showAgain")]); again.hidden = true;
      var writing = ui.el("div", { class: "typebox-wrap" }); writing.hidden = true;
      var hideWord = function () {
        mk.hidden = true; writing.hidden = false; again.hidden = checked;
        api.prompt(t("p_wType"), true);
        D.say(w.w, 0.85);   // come a scuola: la parola è coperta, si sente ancora
      };
      // "Nochmal zeigen" solo PRIMA del primo controllo: dopo un errore non si sbircia
      again.addEventListener("click", function () {
        if (checked) return;
        MM.audio.sfx("tap"); mk.hidden = false; writing.hidden = true; again.hidden = true; D.say(w.w, 0.85);
        setTimeout(hideWord, ms);
      });
      mount.appendChild(again);
      mount.appendChild(writing);
      writing.appendChild(D.listenBtn(w.w));
      var hk = hooks(w, api);
      var tb = D.typeBox(writing, api, function (typed) { return D.checkWord(typed, w.w); }, false, true,
                         { onWrong: function (r) { checked = true; again.hidden = true; hk.onWrong(r); }, onOk: hk.onOk });
      writing.appendChild(tb.button);
      setTimeout(hideWord, ms);

    } else if (round.mode === "hear") {      // Schreiben: la voce e il disegno
      api.prompt(t("p_dType"));
      mount.appendChild(picture(w));
      D.say(w.w, 0.85, true);
      mount.appendChild(D.listenBtn(w.w));
      wordBox(mount, api, w);

    } else {                                 // blind: solo la voce, due volte, come alla Prüfung
      api.prompt(t("p_wBlind"));
      mount.appendChild(ui.el("div", { class: "picword" }, ["👂"]));
      D.say(w.w, 0.85, true);
      D.say(w.w, 0.96, true);
      mount.appendChild(D.listenBtn(w.w));
      wordBox(mount, api, w);
    }
  }

  MM.games.winter = {
    id: "winter", nameKey: "g_winter", subKey: "g_winter_sub", emoji: "❄️", gem: "⛄", rounds: 8,

    makeRound: function (level, idx) {
      var modes = PLAN[Math.min(Math.max(level, 1), 5)], mode = modes[(idx || 0) % modes.length];
      var w = pickTrain();
      if (mode === "gap") { var g = w.gaps[ui.randInt(0, w.gaps.length - 1)]; return { mode: mode, word: w, gap: g, answer: g[2][0] }; }
      return { mode: mode, word: w, answer: w.w };   // answer = ciò che va scritto (per il test automatico)
    },
    render: render
  };

  // Probe-Prüfung: sempre come la prova vera (un solo livello)
  MM.games.winterprobe = {
    id: "winterprobe", nameKey: "g_winterprobe", subKey: "g_winterprobe_sub", emoji: "📝", gem: "❄️", rounds: 10,
    makeRound: function () { var w = pickProbe(); return { mode: "blind", word: w, answer: w.w }; },
    render: render
  };

  // per il test automatico e per tools/voice_texts.js
  MM.winter = { WORDS: WORDS, variants: variants, PLAN: PLAN };
})();
