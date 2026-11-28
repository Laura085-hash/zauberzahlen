/* ===== Spelling Unit 11 — "or ore aw au" (spelling quiz, Mrs Wennek, Thursday 3 December 2026) =====
   Dalle foto del libro di spelling (pp. 24–25) e dell'avviso nel quaderno. Learning tasks:
   "To know the key words" · "To understand what they mean" · "To understand the spelling pattern".
   Key words: cork horn fort horse · more · word work worm world · saw claw draw crawl · August dinosaur astronaut.
   Dal libro: Focus A (rime: gorse/horse, port/fort, law/saw, born/horn, fork/cork, draw/claw),
   Focus B (le quattro parole dove "or" suona come "er"), Extra (add ed or d: force yawn scorch score crawl),
   Extension (omofoni: for more poor horse sore lore flaw war ore), Tricky Words (door floor poor).
   Sempre in inglese (game.lang = "en"). 10 round = 2 per ciascuno dei 5 temi (idx % 5):
     mean    — che cosa vuol dire (disegno, definizione, frase con buco; da L3 anche parola → significato)
     pattern — quali lettere mancano (or / ore / aw / au; dopo la w: or, non er/ur/ir)
     spell   — quale è scritta giusta (da L4: ascolta e scrivi)
     write   — L1–2 look–say–cover–write · L3 ascolta e scrivi con l'indizio · L4–5 ascolta e scrivi nella frase
     mix     — rime e "or come er" · da L3 anche -ed/-d e tricky words · da L4 anche omofoni
   Regola: se sbaglia non si mostra mai la risposta — suggerimento sul metodo (famiglia di parole con ALTRI esempi),
   lettere rosse nella sua parola, scelte rimescolate. */
(function () {
  var ui = MM.ui, D = MM.diktat;
  var EN = "en-GB";
  function pick(a) { return a[ui.randInt(0, a.length - 1)]; }
  function say(text, rate, queue) { MM.audio.unlock(); MM.audio.speak(text, EN, rate || 0.85, queue); }

  // fam: famiglia · gap: [inizio, lunghezza] delle lettere del pattern · opts: [giusto, trappole…] per il buco
  // traps: grafie sbagliate tipiche · rhy: classe di rima (inglese britannico: saw/more/dinosaur e fort/astronaut rimano)
  var WORDS = [
    { w: "cork", fam: "or", pic: "🍾", gap: [1, 2], opts: ["or", "aw", "au"], traps: ["corck", "kork", "cawk"], rhy: "K",
      clue: "It closes the top of a bottle.", sent: "Dad pulled the ___ out of the bottle." },
    { w: "horn", fam: "or", pic: "📯", gap: [1, 2], opts: ["or", "aw", "au"], traps: ["hawn", "horne", "haun"], rhy: "N",
      clue: "A goat has it on its head. You can also blow one to make a loud sound.", sent: "The goat has a sharp ___ on its head." },
    { w: "fort", fam: "or", pic: "🏰", gap: [1, 2], opts: ["or", "aw", "au"], traps: ["fawt", "forte", "fourt"], rhy: "F",
      clue: "A strong building like a castle, where soldiers kept safe.", sent: "The soldiers are safe inside the ___." },
    { w: "horse", fam: "or", pic: "🐴", gap: [1, 2], opts: ["or", "aw", "au"], traps: ["hors", "horce", "hawse"], rhy: "H",
      clue: "A big animal that you can ride.", sent: "She rides her ___ across the field." },
    { w: "more", fam: "ore", pic: "", gap: [1, 3], opts: ["ore", "or", "aw", "au"], traps: ["mor", "mour", "moar"], rhy: "A",
      clue: "A bigger number or amount of something.", sent: "Can I have some ___ juice, please?" },
    { w: "word", fam: "wor", pic: "", gap: [1, 2], opts: ["or", "er", "ur", "ir"], traps: ["wurd", "werd", "wird"], rhy: "W1",
      clue: "You write it with letters. A sentence is made of many of them.", sent: "Read every ___ in this sentence." },
    { w: "work", fam: "wor", pic: "", gap: [1, 2], opts: ["or", "er", "ur", "ir"], traps: ["wurk", "werk", "wirk"], rhy: "W2",
      clue: "A job that you do, at school or to earn money.", sent: "Mum goes to ___ every morning." },
    { w: "worm", fam: "wor", pic: "🪱", gap: [1, 2], opts: ["or", "er", "ur", "ir"], traps: ["wurm", "werm", "wirm"], rhy: "W3",
      clue: "A long thin animal with no legs that lives in the soil.", sent: "A wiggly ___ lives in the soil." },
    { w: "world", fam: "wor", pic: "🌍", gap: [1, 2], opts: ["or", "er", "ur", "ir"], traps: ["wurld", "werld", "wold"], rhy: "W4",
      clue: "The Earth, with all its countries and people.", sent: "People all over the ___ speak different languages." },
    { w: "saw", fam: "aw", pic: "🪚", gap: [1, 2], opts: ["aw", "or", "au"], traps: ["sor", "sau", "sawe"], rhy: "A",
      clue: "A tool with sharp teeth for cutting wood.", sent: "Dad cuts the wood with a ___." },
    { w: "claw", fam: "aw", pic: "", gap: [2, 2], opts: ["aw", "or", "au", "ore"], traps: ["clor", "clau", "klaw"], rhy: "A",
      clue: "A sharp, curved nail on the foot of a bird or an animal.", sent: "The eagle holds the fish in its ___." },
    { w: "draw", fam: "aw", pic: "", gap: [2, 2], opts: ["aw", "or", "au", "ore"], traps: ["dror", "drau", "drawe"], rhy: "A",
      clue: "To make a picture with a pencil.", sent: "I like to ___ pictures with my pencils." },
    { w: "crawl", fam: "aw", pic: "", gap: [2, 2], opts: ["aw", "or", "au"], traps: ["crorl", "crall", "craul"], rhy: "C",
      clue: "To move on your hands and knees, like a baby.", sent: "Babies ___ before they can walk." },
    { w: "August", fam: "au", pic: "", gap: [0, 2], opts: ["Au", "Or", "Aw"], traps: ["august", "Orgust", "Awgust"], rhy: "G",
      clue: "The eighth month of the year, in summer.", sent: "My birthday is in ___, the month after July." },
    { w: "dinosaur", fam: "au", pic: "🦖", gap: [5, 2], opts: ["au", "or", "aw"], traps: ["dinosor", "dinasaur", "dinosore"], rhy: "A",
      clue: "A huge animal that lived millions of years ago.", sent: "The ___ lived millions of years ago." },
    { w: "astronaut", fam: "au", pic: "👩‍🚀", gap: [6, 2], opts: ["au", "or", "aw"], traps: ["astronort", "astronot", "astronawt"], rhy: "F",
      clue: "A person who travels into space.", sent: "The ___ flies to the moon in a rocket." }
  ];
  var BY = {}; WORDS.forEach(function (w) { BY[w.w] = w; });

  // suggerimenti per famiglia: il metodo con ALTRE parole della stessa famiglia (mai una key word)
  var FAM_HINT = {
    or:  "It is in the same family as fork, born and sport. Which two letters make that sound?",
    ore: "It is in the same family as store and score: listen for the sound, then remember the silent letter at the end.",
    wor: "Surprise spelling! After the letter w, the sound “er” is written like in worth and worse.",
    aw:  "It is in the same family as paw, jaw and yawn. Which two letters make that sound?",
    au:  "It is in the same family as autumn, sauce and launch. Which two letters make that sound?"
  };
  var H_SAY = "Say it slowly and listen to every sound. Then check each letter.";

  /* ---------- scrittura: controllo inglese (mai la parola giusta, solo le SUE lettere in rosso) ---------- */
  function checkEn(typed, w) {
    var tt = typed.trim(), target = w.w;
    if (tt === target) return { ok: true };
    if (!tt) return { ok: false, hint: H_SAY };
    if (tt.toLowerCase() === target.toLowerCase()) {
      return { ok: false, diff: D.diffWord(tt, target),
               hint: target.charAt(0) !== target.charAt(0).toLowerCase() ? "The name of a month always starts with a capital letter."
                                                                         : "Only names start with a capital letter. Write this word in small letters." };
    }
    return { ok: false, diff: D.diffWord(tt, target),
             hint: (tt.length !== target.length ? "Too short or too long. " : "The red letters are not right. ") + FAM_HINT[w.fam] };
  }
  function hooks(w, api) {
    return {
      onWrong: function () { if (api.attempts === 1) MM.storage.recordWord(w.w, false); say(w.w, 0.7, true); },
      onOk: function () { if (api.attempts === 0) MM.storage.recordWord(w.w, true); }
    };
  }
  function others(w, n, filter) {
    var pool = WORDS.filter(function (x) { return x !== w && (!filter || filter(x)); });
    return ui.shuffle(pool).slice(0, n).map(function (x) { return x.w; });
  }

  /* ---------- 0: meaning ---------- */
  function meanRound(level) {
    var kinds = level <= 1 ? ["pic", "clue"] : (level === 2 ? ["pic", "clue", "sent"] : ["clue", "sent", "meanOf"]);
    var kind = pick(kinds), w = pick(kind === "pic" ? WORDS.filter(function (x) { return x.pic; }) : WORDS);
    var n = level <= 1 ? 3 : 4;
    if (kind === "pic") {
      return { topic: "mean", kind: kind, word: w, q: "Which key word is this?", ans: w.w, opts: [w.w].concat(others(w, 5)), n: n,
               hint: "Look at the picture and say its name aloud. What sound does it start with?" };
    }
    if (kind === "clue") {
      return { topic: "mean", kind: kind, word: w, card: w.clue, q: "Which key word is it?", ans: w.w, opts: [w.w].concat(others(w, 5)), n: n,
               hint: "Read the clue again slowly. Then try each choice in your head: does it fit?" };
    }
    if (kind === "sent") {
      return { topic: "mean", kind: kind, word: w, card: w.sent, q: "Which key word fits in the sentence?", ans: w.w, opts: [w.w].concat(others(w, 5)), n: n,
               hint: "Read the whole sentence aloud with each choice. Remember: a sentence must make sense!" };
    }
    var wrong = ui.shuffle(WORDS.filter(function (x) { return x !== w; })).slice(0, 2).map(function (x) { return x.clue; });
    return { topic: "mean", kind: kind, word: w, bigword: w.w, q: "What does this word mean?", ans: w.clue, opts: [w.clue].concat(wrong), n: 3,
             hint: "Think of the picture for it in your spelling book. What was happening there?" };
  }

  /* ---------- 1: spelling pattern (missing letters) ---------- */
  function patternRound(level) {
    var w = pick(WORDS), n = level <= 1 ? 3 : Math.min(4, w.opts.length);
    return { topic: "pattern", kind: "gap", word: w, q: "Which letters are missing?", ans: w.opts[0], opts: w.opts.slice(), n: n,
             hint: FAM_HINT[w.fam] };
  }

  /* ---------- 2: which one is spelled right? (from level 4: listen and write) ---------- */
  function spellRound(level) {
    var w = pick(WORDS);
    if (level >= 4) return writeRound(level, w, "spell");
    return { topic: "spell", kind: "choose", word: w, q: "Listen: which one is spelled right?", ans: w.w, opts: [w.w].concat(w.traps), n: 3,
             hint: "Say it slowly. " + FAM_HINT[w.fam] };
  }

  /* ---------- 3: write ---------- */
  function writeRound(level, w, topic) {
    w = w || pickWeighted();
    var kind = level <= 2 ? "merk" : (level === 3 ? "hear" : "hearsent");
    return { topic: topic || "write", kind: kind, word: w, answer: w.w,
             q: (kind === "merk" ? "Look, cover, write: " : "Listen and write: ") + w.w };
  }
  var lastW = null;
  function pickWeighted() {   // le parole sbagliate tornano più spesso; mai la stessa due volte di fila
    var stats = MM.storage.wordStats(), pool = WORDS.filter(function (w) { return w !== lastW; }), total = 0, i;
    function wt(w) { var s = stats[w.w] || { r: 0, w: 0 }; return Math.max(1, 3 + 3 * s.w - s.r); }
    for (i = 0; i < pool.length; i++) total += wt(pool[i]);
    var r = Math.random() * total;
    for (i = 0; i < pool.length; i++) { r -= wt(pool[i]); if (r < 0) break; }
    lastW = pool[Math.min(i, pool.length - 1)];
    return lastW;
  }

  /* ---------- 4: mix — rhymes, "or" like "er", -ed/-d, tricky words, homophones ---------- */
  var RHYMES = [["gorse", "horse"], ["port", "fort"], ["law", "saw"], ["born", "horn"], ["fork", "cork"], ["draw", "claw"],
                ["store", "more"], ["shawl", "crawl"]];
  var RHYMES_HARD = [["bird", "word"], ["squirm", "worm"], ["curled", "world"], ["jerk", "work"], ["paw", "draw"]];
  var OR_WORDS = ["cork", "horn", "fort", "horse", "fork", "born", "sport", "storm", "short"];
  var ER_WORDS = ["word", "work", "worm", "world"];
  var ED = [["force", "forced", ["forceed", "forcd"]], ["yawn", "yawned", ["yawnd", "yawnned"]], ["scorch", "scorched", ["scorchd", "scorcht"]],
            ["score", "scored", ["scoreed", "scord"]], ["crawl", "crawled", ["crawld", "crawlled"]], ["snore", "snored", ["snoreed", "snord"]],
            ["sort", "sorted", ["sortd", "sortted"]], ["thaw", "thawed", ["thawd", "thawwed"]], ["store", "stored", ["storeed", "stord"]]];
  var ED_SENT = [["I will force the door open.", "I ___ the door open.", "forced", ["force", "forceed"]],
                 ["The hot iron will scorch the shirt.", "The hot iron ___ the shirt.", "scorched", ["scorch", "scorchd"]],
                 ["The sun thaws the snow.", "The sun ___ the snow.", "thawed", ["thaws", "thawd"]],
                 ["We store paints in the cupboard.", "We ___ paints in the cupboard.", "stored", ["store", "storeed"]],
                 ["I will score two goals.", "I ___ two goals.", "scored", ["score", "scoreed"]]];
  var H_ED = "Does the verb already end in e? Then just add d. If not, add ed. Never double anything here.";
  var TRICKY = [["door", ["dor", "dore"], "Please close the ___ behind you."], ["floor", ["flor", "flore"], "The toy fell on the ___."],
                ["poor", ["por", "pore"], "The ___ man had no money at all."]];
  var HOMO = [["for", "four"], ["more", "moor"], ["poor", "pour"], ["horse", "hoarse"], ["sore", "saw"], ["lore", "law"],
              ["flaw", "floor"], ["war", "wore"], ["ore", "oar"]];

  function rhymeRound(hard) {
    var p = pick(hard ? RHYMES.concat(RHYMES_HARD) : RHYMES), w = BY[p[1]];
    return { topic: "mix", kind: "rhyme", cue: p[0], q: "Which key word rhymes with “" + p[0] + "”?", ans: w.w,
             opts: [w.w].concat(others(w, 5, function (x) { return x.rhy !== w.rhy && x.w !== p[0]; })), n: 3,
             hint: "A rhyme sounds the same at the end. Say both aloud and listen to the ending. The letters can be different!" };
  }
  function soundRound() {
    var a = pick(ER_WORDS);
    return { topic: "mix", kind: "sound", q: "In which word does “or” sound like “er” in “her”?", ans: a,
             opts: [a].concat(ui.shuffle(OR_WORDS).slice(0, 3)), n: 3,
             hint: "Say each one aloud and listen. In most of them “or” sounds like “aw”. In one of them it does not!" };
  }
  function edRound() {
    if (Math.random() < 0.4) {
      var s = pick(ED_SENT);
      return { topic: "mix", kind: "edsent", card: s[0] + "\n→ " + s[1], q: "It has already happened. Which word fits?", ans: s[2], opts: [s[2]].concat(s[3]), n: 3, hint: H_ED };
    }
    var e = pick(ED);
    return { topic: "mix", kind: "ed", bigword: e[0], q: "It has already happened: add ed or d.", ans: e[1], opts: [e[1]].concat(e[2]), n: 3, hint: H_ED };
  }
  function trickyRound() {
    var x = pick(TRICKY);
    return { topic: "mix", kind: "tricky", sayWord: x[0], card: x[2], q: "Tricky word! Listen: which one is spelled right?", ans: x[0], opts: [x[0]].concat(x[1]), n: 3,
             hint: "The three tricky words of this unit all end with the same three letters. Close your eyes: can you see the word in your book?" };
  }
  function homoRound() {
    var h = pick(HOMO), rest = HOMO.filter(function (y) { return y !== h; }).map(function (y) { return y[1]; });
    return { topic: "mix", kind: "homo", bigword: h[0], q: "Which word sounds exactly the same?", ans: h[1], opts: [h[1]].concat(ui.shuffle(rest).slice(0, 3)), n: 3,
             hint: "Homophones sound the same but are spelled differently. Say each one aloud and listen carefully." };
  }
  function mixRound(level) {
    var r = Math.random();
    if (level <= 2) return r < 0.6 ? rhymeRound(false) : soundRound();
    if (level === 3) return r < 0.3 ? rhymeRound(true) : (r < 0.45 ? soundRound() : (r < 0.8 ? edRound() : trickyRound()));
    return r < 0.3 ? homoRound() : (r < 0.6 ? edRound() : (r < 0.8 ? trickyRound() : rhymeRound(true)));
  }

  function subset(ans, opts, n) {
    var uniq = opts.filter(function (o, i) { return o !== ans && opts.indexOf(o) === i; });
    return ui.shuffle([ans].concat(ui.shuffle(uniq).slice(0, (n || 3) - 1)));
  }
  function listenBtn(text) {
    var b = ui.el("button", { class: "btn" }, [MM.i18n.t("listen")]);
    b.addEventListener("click", function () { MM.audio.sfx("tap"); say(text, 0.85); });
    return b;
  }
  // la parola con le lettere del pattern in oro (Look – Say – Cover – Write – Check)
  function merkwort(w) {
    var a = w.gap[0], b = a + w.gap[1];
    return ui.el("div", { class: "merkwort" }, [
      ui.el("span", { class: "s1" }, [w.w.slice(0, a)]), ui.el("span", { class: "s2" }, [w.w.slice(a, b)]), ui.el("span", { class: "s1" }, [w.w.slice(b)])
    ]);
  }

  function renderWrite(mount, round, api) {
    var w = round.word, hk = hooks(w, api);
    if (round.kind === "merk") {
      api.prompt("Look at the word, say it and remember it!");
      if (w.pic) mount.appendChild(ui.el("div", { class: "picword" }, [w.pic]));
      var mk = merkwort(w); mount.appendChild(mk);
      say(w.w, 0.85, true);
      var ms = 2600 + 250 * w.w.length, checked = false;
      var again = ui.el("button", { class: "btn" }, [MM.i18n.t("showAgain")]); again.hidden = true;
      var writing = ui.el("div", { class: "typebox-wrap" }); writing.hidden = true;
      var hideWord = function () {
        mk.hidden = true; writing.hidden = false; again.hidden = checked;
        api.prompt("Now write the word.", true);
        say(w.w, 0.85);
      };
      again.addEventListener("click", function () {   // solo PRIMA del primo controllo
        if (checked) return;
        MM.audio.sfx("tap"); mk.hidden = false; writing.hidden = true; again.hidden = true; say(w.w, 0.85);
        setTimeout(hideWord, ms);
      });
      mount.appendChild(again);
      mount.appendChild(writing);
      writing.appendChild(listenBtn(w.w));
      var tb = D.typeBox(writing, api, function (typed) { return checkEn(typed, w); }, false, true,
                         { onWrong: function (r) { checked = true; again.hidden = true; hk.onWrong(r); }, onOk: hk.onOk });
      writing.appendChild(tb.button);
      setTimeout(hideWord, ms);
      return;
    }
    // hear: la voce + l'indizio · hearsent: la voce + la frase con il buco
    api.prompt(round.kind === "hear" ? "Listen and write the key word." : "Listen and write the missing word.");
    if (round.kind === "hear" && w.pic) mount.appendChild(ui.el("div", { class: "picword" }, [w.pic]));
    mount.appendChild(ui.el("div", { class: "gram-card" }, [round.kind === "hear" ? w.clue : w.sent]));
    say(w.w, 0.85, true);
    mount.appendChild(listenBtn(w.w));
    var tb2 = D.typeBox(mount, api, function (typed) { return checkEn(typed, w); }, false, true, hk);
    mount.appendChild(tb2.button);
  }

  MM.games.spell11 = {
    id: "spell11", nameKey: "g_spell11", subKey: "g_spell11_sub", emoji: "🦖", gem: "🦕", rounds: 10, lang: "en",

    makeRound: function (level, idx) {
      var k = (idx || 0) % 5;
      if (k === 0) return meanRound(level);
      if (k === 1) return patternRound(level);
      if (k === 2) return spellRound(level);
      if (k === 3) return writeRound(level);
      return mixRound(level);
    },

    render: function (mount, round, api) {
      if (round.answer) return renderWrite(mount, round, api);
      var w = round.word;
      api.prompt(round.q);

      if (round.kind === "pic") {
        mount.appendChild(ui.el("div", { class: "picword big" }, [w.pic]));
      } else if (round.kind === "gap") {
        if (w.pic) mount.appendChild(ui.el("div", { class: "picword" }, [w.pic]));
        var a = w.gap[0], b = a + w.gap[1];
        var gapEl = ui.el("span", { class: "gap" }, ["?"]);
        mount.appendChild(ui.el("div", { class: "gapword" }, [ui.el("span", {}, [w.w.slice(0, a)]), gapEl, ui.el("span", {}, [w.w.slice(b)])]));
        say(w.w, 0.85, true);
        mount.appendChild(listenBtn(w.w));
      } else if (round.kind === "choose") {
        if (w.pic) mount.appendChild(ui.el("div", { class: "picword" }, [w.pic]));
        say(w.w, 0.85, true);
        mount.appendChild(listenBtn(w.w));
      } else if (round.kind === "rhyme") {
        mount.appendChild(ui.el("div", { class: "gram-card big" }, [round.cue]));
        say(round.cue, 0.85, true);
        mount.appendChild(listenBtn(round.cue));
      } else if (round.kind === "tricky") {
        mount.appendChild(ui.el("div", { class: "gram-card" }, [round.card]));
        say(round.sayWord, 0.85, true);
        mount.appendChild(listenBtn(round.sayWord));
      } else {
        if (round.bigword) mount.appendChild(ui.el("div", { class: "gram-card big" }, [round.bigword]));
        if (round.card) mount.appendChild(ui.el("div", { class: "gram-card pre" }, [round.card]));
        if (round.kind === "clue") say(round.card, 0.96, true);   // la definizione anche a voce (clip registrato)
      }

      var holder = ui.el("div", { class: "holder words gram-holder" });
      mount.appendChild(holder);
      ui.askChoices(holder, round.ans, function () { return subset(round.ans, round.opts, round.n); }, function (ok) {
        if (ok && gapEl) gapEl.textContent = round.ans;
        api.submit(ok, { recall: true, hint: round.hint });
      });
    }
  };

  // per il test automatico e per tools/voice_texts.js
  MM.spell11 = { WORDS: WORDS, RHYMES: RHYMES.concat(RHYMES_HARD), TRICKY: TRICKY, FAM_HINT: FAM_HINT };
})();
