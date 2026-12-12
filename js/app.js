/* ===== app: router, home/mappa-mondo, sessioni, ricompense ===== */
(function () {
  var ui = MM.ui, t = function (k, v) { return MM.i18n.t(k, v); };
  var root = document.getElementById("app");
  // sezioni della home: fino a 20 (1ª classe) · fino a 100 (2ª classe, quiz) ·
  // rechnen bis 100 (più difficile: tastierino, niente scelte) · tedesco (Diktat)
  // Le sezioni con `until` (data del test, AAAA-MM-GG) stanno IN CIMA finché il test non è passato,
  // la più vicina per prima; dal giorno dopo scendono in fondo da sole.
  var GAME_GROUPS = [
    { key: "secGram",   ids: ["grammar"], until: "2026-10-27" },   // grammar quiz (Mrs Wennek)
    { key: "secHerbst", ids: ["herbst"],  until: "2026-11-02" },   // Wörtchenprüfung «Herbst» (Herr Beric)
    { key: "secGeo",    ids: ["maps"],    until: "2026-10-20" },   // Geografie-Test (vorbei)
    { key: "secWege",   ids: ["wegeplus", "wegeminus"], until: "2026-11-09" },   // Mathe-Test Plus/Minus bis 100 (Zahlenbuch S. 38-43)
    { key: "secWald",   ids: ["wald"], until: "2026-11-20" },   // NMG-Prüfung «Wald» (Herr Beric)
    { key: "secWinter", ids: ["winter", "winterprobe"], until: "2026-11-30" },   // Wörterprüfung «Winter» (29 Wörter)
    { key: "secSpell11", ids: ["spell11"], until: "2026-12-03" },   // spelling quiz Unit 11 "or ore aw au" (Mrs Wennek)
    { key: "secLesen",  ids: ["lesen"], until: "2026-12-04" },   // Leseprüfung Deutsch
    { key: "secNomen",  ids: ["nomen", "nomenprobe"], until: "2026-12-14" },   // Deutschprüfung «Nomen» (Herr Beric, zählt 60 %)
    { key: "sec20",   ids: ["subitizing", "fives", "bonds", "addition", "subtraction"] },
    { key: "sec100",  ids: ["tens", "hundred", "neighbours", "numberline", "patterns", "wall", "triangle"] },
    { key: "secCalc", ids: ["plus100", "minus100", "complete", "always100", "double", "francs", "times", "compare"] },
    { key: "secDe",   ids: ["diktat", "words", "diktatfull"] }
  ];
  function todayStr() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function groupsInOrder() {
    var today = todayStr();
    var soon = GAME_GROUPS.filter(function (g) { return g.until && g.until >= today; })
                          .sort(function (a, b) { return a.until < b.until ? -1 : (a.until > b.until ? 1 : 0); });
    var plain = GAME_GROUPS.filter(function (g) { return !g.until; });
    var past = GAME_GROUPS.filter(function (g) { return g.until && g.until < today; });
    return soon.concat(plain, past);
  }

  function speak(text) { MM.audio.speak(text); }

  function topbar(titleText, opts) {
    opts = opts || {};
    var bar = ui.el("div", { class: "topbar" });
    if (opts.back) {
      var b = ui.el("button", { class: "icon-btn" }, ["←"]);
      b.addEventListener("click", function () { MM.audio.sfx("tap"); opts.back(); });
      bar.appendChild(b);
    }
    bar.appendChild(ui.el("h1", { class: "title" }, [titleText]));
    bar.appendChild(ui.el("div", { class: "spacer" }));
    (opts.actions || []).forEach(function (a) { bar.appendChild(a); });
    return bar;
  }

  /* ---------- HOME / mappa-mondo ---------- */
  function home() {
    MM.i18n.resetLang();             // un gioco può aver forzato la sua lingua (Map Explorer = inglese)
    ui.clear(root);
    document.title = t("appTitle");
    if (MM.sync) MM.sync.onHome();   // recupera un invio dei progressi rimasto in sospeso

    var gear = ui.el("button", { class: "icon-btn" }, ["⚙️"]);
    gear.addEventListener("click", function () { MM.audio.sfx("tap"); openSettings(); });

    root.appendChild(topbar(t("appTitle"), { actions: [gear] }));

    // eroe + mascotte
    var hero = ui.el("div", { class: "home-hero" }, [
      ui.el("div", { class: "mascot" }, ["🦄"]),
      ui.el("div", { class: "bubble" }, [t("hello")])
    ]);
    root.appendChild(hero);

    // il tutor: stella.html è la pagina di "Frag Stella" (progetto frag-stella), stesso dominio dei giochi
    // così si apre anche nel Browser di Samsung Kids; non è una .game-card (non è un gioco, niente stelle)
    var ask = ui.el("button", { class: "stella-card" }, [
      ui.el("div", { class: "emoji" }, ["💬"]),
      ui.el("div", { class: "grow" }, [
        ui.el("div", { class: "name" }, [t("askStella")]),
        ui.el("div", { class: "sub" }, [t("askStella_sub")])
      ])
    ]);
    ask.addEventListener("click", function () {
      MM.audio.sfx("tap");
      window.location.href = "stella.html?l=" + MM.i18n.lang;
    });
    root.appendChild(ask);

    // collezione
    var col = MM.storage.collection();
    var keys = Object.keys(col);
    var collection = ui.el("div", { class: "collection" }, [
      ui.el("div", { class: "label" }, [t("collectionLabel")])
    ]);
    if (keys.length === 0) {
      collection.appendChild(ui.el("div", { class: "muted" }, [t("collectionEmpty")]));
    } else {
      keys.forEach(function (k) {
        collection.appendChild(ui.el("span", { class: "sticker" }, [k + (col[k] > 1 ? "×" + col[k] : "")]));
      });
    }
    root.appendChild(collection);

    // carte gioco, a sezioni
    var games = ui.el("div", { class: "games" });
    groupsInOrder().forEach(function (grp) {
      games.appendChild(ui.el("div", { class: "section-label" }, [t(grp.key)]));
      grp.ids.forEach(function (id) {
        var g = MM.games[id];
        if (!g) return;
        var st = MM.storage.stars(id);
        var starStr = "";
        for (var i = 0; i < st.max; i++) starStr += (i < st.level ? "⭐" : "☆");
        var card = ui.el("button", { class: "game-card" }, [
          ui.el("div", { class: "emoji" }, [g.emoji]),
          ui.el("div", { class: "grow" }, [
            ui.el("div", { class: "name" }, [t(g.nameKey)]),
            ui.el("div", { class: "sub" }, [t(g.subKey)]),
            ui.el("div", { class: "stars" }, [starStr])
          ])
        ]);
        card.addEventListener("click", function () { MM.audio.unlock(); MM.audio.sfx("tap"); runSession(id); });
        games.appendChild(card);
      });
    });
    root.appendChild(games);

    // accesso genitori (discreto)
    var actions = ui.el("div", { class: "home-actions" });
    // i fogli di ripasso da guardare sul telefono (blaetter.html: solo le pagine di Joy, niente soluzioni)
    var sheetsBtn = ui.el("button", { class: "btn btn-ghost" }, ["📄 " + t("sheets")]);
    sheetsBtn.addEventListener("click", function () { MM.audio.sfx("tap"); window.location.href = "blaetter.html"; });
    actions.appendChild(sheetsBtn);
    var parentBtn = ui.el("button", { class: "btn btn-ghost" }, ["📊 " + t("parent")]);
    parentBtn.addEventListener("click", function () { MM.audio.sfx("tap"); openParentGate(); });
    actions.appendChild(parentBtn);
    root.appendChild(actions);
  }

  /* ---------- IMPOSTAZIONI ---------- */
  function modal(contentNode) {
    var back = ui.el("div", { class: "modal-back" });
    var box = ui.el("div", { class: "modal" });
    box.appendChild(contentNode);
    back.appendChild(box);
    back.addEventListener("click", function (e) { if (e.target === back) document.body.removeChild(back); });
    document.body.appendChild(back);
    return back;
  }

  function openSettings() {
    var content = ui.el("div", {});
    content.appendChild(ui.el("h2", {}, [t("settings")]));

    // lingua
    var langSeg = ui.el("div", { class: "seg" });
    ["de", "en"].forEach(function (l) {
      var btn = ui.el("button", { class: MM.i18n.lang === l ? "on" : "" }, [l === "de" ? "DE" : "EN"]);
      btn.addEventListener("click", function () {
        MM.i18n.setLang(l);
        if (back.parentNode) document.body.removeChild(back);
        home(); openSettings();
      });
      langSeg.appendChild(btn);
    });
    content.appendChild(ui.el("div", { class: "row" }, [ui.el("span", {}, [t("language")]), langSeg]));

    // suono
    var soundSeg = ui.el("div", { class: "seg" });
    [["1", t("on")], ["0", t("off")]].forEach(function (pair) {
      var on = (pair[0] === "1") === MM.audio.on;
      var btn = ui.el("button", { class: on ? "on" : "" }, [pair[1]]);
      btn.addEventListener("click", function () {
        MM.audio.setSound(pair[0] === "1");
        if (back.parentNode) document.body.removeChild(back);
        openSettings();
      });
      soundSeg.appendChild(btn);
    });
    content.appendChild(ui.el("div", { class: "row" }, [ui.el("span", {}, [t("sound")]), soundSeg]));

    // voce: scegli quella che piace di più, con tasto "ascolta"
    var vlang = MM.i18n.voiceLang();
    var vlist = MM.audio.listVoices(vlang);
    var vcur = MM.audio.getVoiceName(vlang);
    var sel = ui.el("select", { class: "voice-select" });
    sel.appendChild(ui.el("option", { value: "" }, [t("autoVoice")]));
    vlist.forEach(function (v) {
      var o = ui.el("option", { value: v.name }, [v.name]);
      if (v.name === vcur) o.setAttribute("selected", "selected");
      sel.appendChild(o);
    });
    try { sel.value = vcur; } catch (e) {}
    sel.addEventListener("change", function () {
      MM.audio.setVoiceName(vlang, sel.value);
      MM.audio.unlock(); MM.audio.speak(MM.i18n.t("hello"));
    });
    var testBtn = ui.el("button", { class: "icon-btn" }, ["🔊"]);
    testBtn.style.background = "var(--violet)";
    testBtn.addEventListener("click", function () { MM.audio.unlock(); MM.audio.speak(MM.i18n.t("hello")); });
    var vright = ui.el("div", {}, [sel, testBtn]);
    vright.style.display = "flex"; vright.style.gap = "8px"; vright.style.alignItems = "center";
    vright.style.flexWrap = "wrap"; vright.style.justifyContent = "flex-end";
    content.appendChild(ui.el("div", { class: "row" }, [ui.el("span", {}, [t("voice")]), vright]));
    // nel Browser di Samsung Kids (WebView) non c'è nessuna voce del dispositivo: lo diciamo chiaramente
    content.appendChild(ui.el("div", { class: "muted" }, [("speechSynthesis" in window) ? t("voiceDevice") : t("voiceNoDevice")]));

    var close = ui.el("button", { class: "btn btn-pink" }, [t("close")]);
    close.style.marginTop = "12px"; close.style.width = "100%";
    close.addEventListener("click", function () { if (back.parentNode) document.body.removeChild(back); });
    content.appendChild(close);

    var back = modal(content);
  }

  /* ---------- ACCESSO GENITORI (mini-gate) ---------- */
  function openParentGate() {
    var target = ui.randInt(3, 9);
    var content = ui.el("div", {});
    content.appendChild(ui.el("div", { class: "gate-prompt" }, [t("parentGate", { n: target })]));

    var pad = ui.el("div", { class: "choices" });
    pad.style.maxWidth = "320px";
    // sei numeri, con il target garantito tra questi
    var nums = ui.shuffle([target].concat(ui.shuffle([1,2,3,4,5,6,7,8,9].filter(function(x){return x!==target;})).slice(0,5)));
    nums.forEach(function (v) {
      var b = ui.el("button", { class: "choice" }, [String(v)]);
      b.addEventListener("click", function () {
        if (v === target) {
          if (back.parentNode) document.body.removeChild(back);
          renderParent();
        } else { ui.shake(content); }
      });
      pad.appendChild(b);
    });
    content.appendChild(pad);

    var close = ui.el("button", { class: "btn btn-ghost" }, [t("close")]);
    close.style.marginTop = "14px"; close.style.width = "100%"; close.style.color = "#6a4bb6";
    close.style.borderColor = "#6a4bb6";
    close.addEventListener("click", function () { if (back.parentNode) document.body.removeChild(back); });
    content.appendChild(close);

    var back = modal(content);
  }

  function renderParent() {
    ui.clear(root);
    root.appendChild(topbar(t("parent"), { back: home }));
    var wrap = ui.el("div", { class: "parent" });
    root.appendChild(wrap);
    MM.parent.render(wrap);
  }

  /* ---------- SESSIONE DI GIOCO ---------- */
  // descrizione corta dell'esercizio per il report ai genitori ("38 + 5 = ?", "Mütze", "Which one is spelled right?")
  function describeRound(id, r) {
    if (!r || typeof r !== "object") return "";
    var s = "";
    if (r.q) s = r.q;
    else if (r.word && r.word.w) s = (r.mode === "article" && r.word.art ? r.word.art + " " : "") + r.word.w;
    else if (r.sentence) s = r.sentence;
    else if (r.text) s = r.text;
    else if (r.l && r.r && r.l.text != null) s = r.l.text + " ○ " + r.r.text;
    else if (typeof r.a === "number" && typeof r.b === "number") {
      var op = r.op || (/plus|addition/.test(id) ? "+" : /minus|subtraction/.test(id) ? "−" : id === "times" ? "×" : "+");
      s = r.a + " " + op + " " + r.b + " = ?";
    }
    else if (r.a != null && r.c != null) s = r.a + " + ? = " + r.c;
    else if (r.b != null && r.c != null) s = "? + " + r.b + " = " + r.c;
    else if (r.c != null && r.ans != null) s = "100 − ? = " + r.c;
    else if (r.mode === "double" && r.n != null) s = "2 × " + r.n;
    else if (r.mode === "half" && r.n != null) s = r.n + " : 2";
    else if (r.x != null && r.y != null) s = r.x + " − " + r.y;
    else if (r.seq) s = r.seq.slice(0, 5).map(function (v) { return typeof v === "object" ? "▪" : v; }).join(" ") + " …";
    else if (r.values) s = "Päckchen " + r.values.join("/");
    else if (r.tops) s = "Tabelle " + r.tops.join("/");
    else if (r.t != null && r.o != null) s = r.t + " Zehner " + r.o + " Einer";
    else if (r.n != null) s = String(r.n);
    else if (r.v != null) s = String(r.v);
    else s = r.mode || r.kind || "";
    return String(s).replace(/\s+/g, " ").slice(0, 48);
  }
  function topicOf(r) { return (r && (r.topic || r.mode || r.kind || r.form)) || ""; }

  /* ---------- FRAG STELLA sopra l'esercizio ---------- */
  // Laura: "il pulsante mettilo anche nell'esercizio, così chiede direttamente lì senza uscire".
  // Il tutor (stella.html, stesso dominio) si apre in un riquadro SOPRA il gioco: l'esercizio resta com'è
  // e Joy ci torna con un tocco. Stella riceve l'esercizio in corso (window.MM_STELLA_TASK); a Joy non viene
  // mostrato, perché in certi giochi è la soluzione stessa (la parola da scrivere).
  var STELLA_SUBJECT = { diktat: "deutsch", words: "deutsch", diktatfull: "deutsch", herbst: "deutsch", grammar: "other", maps: "other", wald: "other",
                         winter: "deutsch", winterprobe: "deutsch", lesen: "deutsch", spell11: "spell",
                         nomen: "deutsch", nomenprobe: "deutsch" };
  function openStella(task) {
    MM.audio.stop();
    window.MM_STELLA_TASK = task;
    var over = ui.el("div", { class: "stella-over" });
    var close = ui.el("button", { class: "btn stella-close" }, ["← " + t("backToTask")]);
    var frame = ui.el("iframe", { class: "stella-frame", title: t("askStella"), src: "stella.html?emb=1&l=" + MM.i18n.lang });
    close.addEventListener("click", function () {
      MM.audio.sfx("tap");
      try { frame.contentWindow.stellaFlush(); } catch (e) {}   // l'email della chiacchierata ai genitori parte subito
      if (over.parentNode) over.parentNode.removeChild(over);
      window.MM_STELLA_TASK = null;
    });
    over.appendChild(close);
    over.appendChild(frame);
    document.body.appendChild(over);
  }

  function runSession(id, levelOverride, startIdx) {
    var game = MM.games[id];
    if (game.lang) MM.i18n.useLang(game.lang);   // il test di geografia è in inglese: tutto in inglese
    var skill = MM.storage.getSkill(id);
    var level = levelOverride || skill.level;
    var total = game.rounds || 6;
    var idx = startIdx || 0, answered = false, streak = 0, wrongs = 0;
    var results = [];
    var cur = null, wrongList = [], sessionStart = Math.floor(Date.now() / 1000);

    ui.clear(root);
    document.title = t(game.nameKey);
    var askBtn = ui.el("button", { class: "ask-btn" }, ["💬 " + t("askStella")]);
    askBtn.addEventListener("click", function () { MM.audio.sfx("tap"); openStella(stellaTask()); });
    var bar = topbar(t(game.nameKey), { back: home, actions: [askBtn] });
    bar.classList.add("in-game");   // titolo più piccolo: accanto c'è il bottone di Stella
    root.appendChild(bar);

    var dots = ui.el("div", { class: "progress-dots" });
    for (var i = 0; i < total; i++) dots.appendChild(ui.el("i", {}));
    root.appendChild(dots);

    var screen = ui.el("div", { class: "game-screen" });
    var promptEl = ui.el("div", { class: "prompt" });
    var hintEl = ui.el("div", { class: "hint" });
    hintEl.hidden = true;
    var stage = ui.el("div", { class: "stage" });
    screen.appendChild(promptEl);
    screen.appendChild(hintEl);
    screen.appendChild(stage);
    root.appendChild(screen);

    // REGOLA DI LAURA: se sbaglia non si mostra MAI la risposta giusta. Riceve una
    // spiegazione (hint) che l'aiuta a ragionare e riprova finché ci arriva da sola.
    // Per le statistiche conta "giusta" solo se al primo tentativo.
    var api = {
      level: level,
      gem: game.gem || "💎",
      total: total,
      get round() { return idx; },
      get attempts() { return wrongs; },
      prompt: function (text, quiet) {
        promptEl.textContent = text;
        hintEl.hidden = true; hintEl.textContent = "";
        if (!quiet) speak(text);
      },
      submit: function (correct, opts) {
        if (answered) return;
        opts = opts || {};

        if (correct) {
          answered = true;
          var firstTry = (wrongs === 0);
          results.push({ correct: firstTry, recall: !!opts.recall && firstTry });
          try {   // registro per il report ai genitori
            MM.storage.recordAnswer({ t: Math.floor(Date.now() / 1000), s: sessionStart, g: id, L: level, k: topicOf(cur),
                                      q: describeRound(id, cur), ok: firstTry ? 1 : 0, w: wrongList.slice(0, 3) });
          } catch (e) {}
          hintEl.hidden = true;
          if (firstTry) {
            streak++;
            MM.audio.sfx("correct"); ui.sparkle(16); speak(MM.i18n.pick("praise"));
            if (streak === 3 || streak >= 5) {     // combo: festa extra
              ui.party(40); MM.audio.sfx("cheer"); speak(MM.i18n.pick("streak"));
            }
          } else {
            streak = 0;
            MM.audio.sfx("correct"); ui.sparkle(10); speak(MM.i18n.pick("gotIt"));
          }
          if (dots.children[idx]) dots.children[idx].classList.add(firstTry ? "on" : "late");
          idx++;
          setTimeout(nextRound, 1000);
        } else {
          wrongs++;
          streak = 0;
          var la = MM.ui.lastAnswer; MM.ui.lastAnswer = null;
          if (la != null && la !== "") wrongList.push(String(la).slice(0, 30));
          MM.audio.sfx("wrong"); ui.shake(stage);
          var msg = MM.i18n.pick("tryAgain");
          var hint = opts.hint || "";
          hintEl.textContent = "💡 " + (hint || msg);
          hintEl.hidden = false;
          speak(msg + " " + hint);
          // nessun avanzamento: il gioco resta aperto per un nuovo tentativo
        }
      }
    };

    // cosa sta facendo Joy in questo momento, per Stella (in inglese come il resto delle sue istruzioni)
    function stellaTask() {
      var lines = ["Game: " + t(game.nameKey) + " – " + t(game.subKey) + " (level " + level + ")"];
      if (promptEl.textContent) lines.push("Instruction on her screen: " + promptEl.textContent);
      var q = describeRound(id, cur);
      if (q) lines.push("Exercise as the app records it: " + q);
      var k = topicOf(cur);
      if (k) lines.push("Kind of exercise: " + k);
      if (cur && cur.way) lines.push("Rechenweg she chose: " + t("w_" + cur.way));
      if (wrongList.length) lines.push("Her wrong tries so far: " + wrongList.join(", "));
      if (!hintEl.hidden && hintEl.textContent) lines.push("Hint the app showed her: " + hintEl.textContent);
      return { text: lines.join("\n").slice(0, 700), subject: STELLA_SUBJECT[id] || "math" };
    }

    function nextRound() {
      if (idx >= total) return endSession();
      answered = false; wrongs = 0;
      ui.clear(stage);
      promptEl.textContent = "";
      hintEl.hidden = true; hintEl.textContent = "";
      cur = game.makeRound(level, idx);   // idx: per i giochi in ordine fisso (Ganzes Diktat)
      wrongList = []; MM.ui.lastAnswer = null;
      game.render(stage, cur, api);
    }

    function endSession() {
      var info = MM.storage.recordSession(id, results);
      var correctCount = results.filter(function (r) { return r.correct; }).length;
      var perfect = results.length > 0 && correctCount === results.length;
      var earned = [info.reward];
      if (perfect) { earned.push(MM.storage.addSticker()); earned.push(MM.storage.addSticker()); }
      reward(id, info, { correctCount: correctCount, total: results.length, perfect: perfect, earned: earned });
    }

    nextRound();
  }

  /* ---------- RICOMPENSA ---------- */
  function reward(id, info, sum) {
    ui.clear(root);
    var box = ui.el("div", { class: "reward" });

    if (sum.perfect) {
      MM.audio.sfx("party"); ui.party(90);
      box.appendChild(ui.el("div", { class: "big" }, ["🦄"]));
      box.appendChild(ui.el("div", { class: "banner" }, ["🌈 " + t("perfect") + " 🌈"]));
      box.appendChild(ui.el("h2", {}, [t("allCorrect")]));
    } else {
      MM.audio.sfx("win"); ui.party(30);
      box.appendChild(ui.el("div", { class: "big" }, ["🦄"]));
      box.appendChild(ui.el("h2", {}, [t("sessionDone")]));
    }

    box.appendChild(ui.el("div", { class: "title" }, ["⭐ " + sum.correctCount + "/" + sum.total]));
    if (info.leveledUp) box.appendChild(ui.el("div", { class: "title" }, ["🎉 " + t("levelUp")]));

    box.appendChild(ui.el("div", {}, [t("youEarned")]));
    var row = ui.el("div", { class: "earned" });
    row.style.display = "flex"; row.style.gap = "12px"; row.style.justifyContent = "center";
    sum.earned.forEach(function (e) { row.appendChild(ui.el("span", {}, [e])); });
    box.appendChild(row);
    box.appendChild(ui.el("div", { class: "muted", style: "color:#fff" }, [t("newFriend")]));

    var cont = ui.el("button", { class: "btn btn-pink" }, [t("tapContinue")]);
    cont.style.marginTop = "10px";
    cont.addEventListener("click", function () { MM.audio.sfx("tap"); home(); });
    box.appendChild(cont);

    root.appendChild(box);
    speak((sum.perfect ? t("perfect") + " " + t("allCorrect") : t("sessionDone")) + (info.leveledUp ? " " + t("levelUp") : ""));
  }

  /* ---------- boot ---------- */
  window.MM = window.MM || {};
  window.MM.app = { home: home, runSession: runSession };

  // sblocca l'audio al primo tocco (policy dei browser)
  window.addEventListener("pointerdown", function once() {
    MM.audio.unlock();
    window.removeEventListener("pointerdown", once);
  }, { once: true });

  // import dei progressi da un link (#import=<base64url di mm.v1>): serve per portare i progressi
  // su un altro dispositivo o browser (es. da Chrome al Browser personale di Samsung Kids).
  // Non sovrascrive mai progressi più ricchi di quelli che arrivano.
  (function importFromLink() {
    // nel frammento (#import=) o nella query (?import=): alcuni browser (Samsung Kids) scartano il frammento
    var src = (typeof location !== "undefined") ? ((location.search || "") + " " + (location.hash || "")) : "";
    var m = /[?&#]import=([A-Za-z0-9+\/=_-]+)/.exec(src);
    if (!m) return;
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      var data = JSON.parse(decodeURIComponent(escape(atob(b64))));
      if (data && data.skills) {
        delete data._meta;
        var here = MM.storage.totals(), there = MM.storage.totals(data);
        if (there.attempts >= here.attempts) {
          localStorage.setItem("mm.v1", JSON.stringify(data));
          try { localStorage.removeItem("mm.sync_hash"); } catch (e) {}   // il nuovo browser rimanda i progressi
        }
      }
    } catch (e) {}
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
  })();

  // avvio diretto di un gioco (per prove): index.html#play=tens&level=3 (&from=N: parte dal round N)
  var direct = /play=(\w+)(?:&level=(\d+))?(?:&from=(\d+))?/.exec((typeof location !== "undefined" && location.hash) || "");
  if (direct && MM.games[direct[1]]) runSession(direct[1], direct[2] ? parseInt(direct[2], 10) : undefined, direct[3] ? parseInt(direct[3], 10) : 0);
  else home();
})();
