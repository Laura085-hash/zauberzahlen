/* ===== Lese-Training — Leseprüfung vom Freitag, 4. Dezember 2026 (Deutsch) =====
   Dall'avviso: i bambini leggono un testo ad alta voce, uno alla volta, davanti alla maestra. Si valutano tre aree:
   Lesegeschwindigkeit (quanto è fluida e a che ritmo legge), pronuncia corretta e chiara delle parole, e la terza
   (non leggibile nella foto). Il testo della prova non si conosce: qui si allena la lettura con frasi e piccoli
   testi sul tema Winter (le stesse Lernwörter della Wörterprüfung del 30.11.).
   Sempre in tedesco (game.lang = "de"). Tre tipi di round:
     blitz — una parola lampeggia e sparisce: quale era? (parole che si somigliano → leggere tutta la parola, veloce)
     satz  — una frase da leggere AD ALTA VOCE, poi «Fertig gelesen» e una domanda sulla frase
     text  — un piccolo testo (5–6 frasi) da leggere ad alta voce, poi una domanda
   Stufen: 1 blitz lento + frasi · 2 più veloce · 3 + testi · 4 frase/testo coperti alla domanda · 5 blitz molto veloce.
   Il tempo di lettura (parole al minuto) finisce nel registro per i genitori (round.q); a Joy si mostrano solo i secondi.
   Dopo «Fertig gelesen» può ascoltare come lo legge Stella (clip registrato) e rileggerlo.
   Regola: dopo un errore mai la risposta — la frase torna visibile e si rilegge. */
(function () {
  var ui = MM.ui, t = function (k, v) { return MM.i18n.t(k, v); };
  var DE = "de-DE";
  function pick(a) { return a[ui.randInt(0, a.length - 1)]; }

  // parole che si somigliano: la prima di ogni gruppo NON è speciale, ogni parola può essere quella da leggere
  var BLITZ = [
    ["Schneemann", "Schneesturm", "Schneeflocke", "Schneeball"], ["Schlitten", "Schlittschuhe", "Schritte", "Schlüssel"],
    ["Winter", "Winterjacke", "Winterferien", "Wintertag"], ["Handschuhe", "Hausschuhe", "Handtuch", "Handball"],
    ["Mütze", "Mutter", "Münze", "müde"], ["Schal", "Schaf", "Schule", "schmal"], ["Kerzen", "Herzen", "Katzen", "Kerne"],
    ["Stiefel", "Stifte", "Stimme", "Spiegel"], ["Geschenk", "Geschichte", "Gesicht", "Getränk"], ["Frost", "Frosch", "Frust", "Forst"],
    ["Eiszapfen", "Eisbär", "Eiszeit", "Eiswürfel"], ["Tannenbaum", "Tannenzapfen", "Tannenwald", "Apfelbaum"],
    ["Zuckerstange", "Zuckerwatte", "Zuckerdose", "Zauberstab"], ["frieren", "fahren", "führen", "feiern"],
    ["rutschen", "rauschen", "tauschen", "lutschen"], ["glatt", "Blatt", "glaubt", "platt"],
    ["gemütlich", "gefährlich", "gewöhnlich", "glücklich"], ["schön", "schon", "Sohn", "schnell"], ["weiss", "Weise", "Reis", "heiss"],
    ["Familie", "Ferien", "Freunde", "Fabrik"], ["Punsch", "Wunsch", "Busch", "Punkt"], ["Plätzchen", "Plätze", "Kätzchen", "Päckchen"],
    ["Weihnachten", "Weihnachtsbaum", "Weihnachtsmann", "Wochenende"], ["Skifahren", "Skifahrer", "Radfahren", "Schlittenfahren"]
  ];
  var FLASH = { 1: 1600, 2: 1200, 3: 900, 4: 650, 5: 450 };   // millisecondi di visibilità

  // frasi: s = frase · q = domanda · a = risposta giusta · x = due risposte sbagliate
  var SENTENCES = [
    { s: "Der Schneemann hat eine rote Mütze und einen langen Schal.", q: "Was hat der Schneemann auf dem Kopf?", a: "eine rote Mütze", x: ["einen blauen Hut", "eine gelbe Kerze"] },
    { s: "Im Winter fahren wir mit dem Schlitten den Berg hinunter.", q: "Womit fahren wir den Berg hinunter?", a: "mit dem Schlitten", x: ["mit dem Velo", "mit dem Auto"] },
    { s: "Meine Hände frieren, weil ich meine Handschuhe vergessen habe.", q: "Warum frieren die Hände?", a: "Die Handschuhe fehlen.", x: ["Die Stiefel sind nass.", "Die Mütze ist zu klein."] },
    { s: "Auf dem See ist das Eis glatt, darum rutschen die Kinder.", q: "Wo ist das Eis glatt?", a: "auf dem See", x: ["auf dem Dach", "im Garten"] },
    { s: "Am Dach hängen lange Eiszapfen und glitzern in der Sonne.", q: "Was hängt am Dach?", a: "lange Eiszapfen", x: ["bunte Kerzen", "nasse Stiefel"] },
    { s: "Die ganze Familie sitzt gemütlich am Tisch und trinkt warmen Punsch.", q: "Was trinkt die Familie?", a: "warmen Punsch", x: ["kalte Milch", "frischen Saft"] },
    { s: "An Weihnachten liegt ein grosses Geschenk unter dem Tannenbaum.", q: "Wo liegt das Geschenk?", a: "unter dem Tannenbaum", x: ["auf dem Schlitten", "neben der Tür"] },
    { s: "Oma backt Plätzchen und wir zünden vier Kerzen an.", q: "Wie viele Kerzen zünden wir an?", a: "vier", x: ["drei", "zwei"] },
    { s: "In den Winterferien gehen wir zum Skifahren in die Berge.", q: "Wann gehen wir zum Skifahren?", a: "in den Winterferien", x: ["am Montag", "im Sommer"] },
    { s: "Lena zieht ihre warme Winterjacke und die neuen Stiefel an.", q: "Was ist neu?", a: "die Stiefel", x: ["die Winterjacke", "der Schal"] },
    { s: "Eine weisse Schneeflocke landet leise auf meiner Nase.", q: "Wo landet die Schneeflocke?", a: "auf der Nase", x: ["auf der Hand", "auf dem Dach"] },
    { s: "Draussen tobt ein Schneesturm, aber im Haus ist es schön warm.", q: "Wie ist es im Haus?", a: "schön warm", x: ["sehr kalt", "ganz dunkel"] },
    { s: "Am Morgen liegt Frost auf der Wiese und alles ist weiss.", q: "Wann liegt Frost auf der Wiese?", a: "am Morgen", x: ["am Abend", "am Mittag"] },
    { s: "Tim bekommt eine Zuckerstange und teilt sie mit seiner Schwester.", q: "Mit wem teilt Tim?", a: "mit seiner Schwester", x: ["mit seinem Bruder", "mit seinem Freund"] },
    { s: "Auf dem Eis fahren viele Kinder mit Schlittschuhen im Kreis.", q: "Womit fahren die Kinder?", a: "mit Schlittschuhen", x: ["mit dem Schlitten", "mit dem Velo"] }
  ];

  // piccoli testi: title · s = testo · qs = [domanda, giusta, [sbagliate]]
  var TEXTS = [
    { title: "Der Schneemann",
      s: "Heute hat es viel geschneit. Mia und Leo bauen im Garten einen Schneemann. Er bekommt eine Nase aus einer Karotte. Mia holt eine alte Mütze und Leo bringt einen roten Schal. Jetzt friert der Schneemann nicht mehr.",
      qs: [["Woraus ist die Nase?", "aus einer Karotte", ["aus einem Stein", "aus einem Ast"]], ["Wer bringt den Schal?", "Leo", ["Mia", "Papa"]],
           ["Wo bauen die Kinder den Schneemann?", "im Garten", ["im Wald", "auf dem Schulhof"]]] },
    { title: "Auf dem Eis",
      s: "Am Samstag geht Nina mit ihrem Papa auf die Eisbahn. Sie zieht ihre Schlittschuhe an. Das Eis ist sehr glatt. Zuerst rutscht Nina aus und fällt hin. Dann hält Papa ihre Hand. Bald fährt sie ganz allein.",
      qs: [["Wann gehen sie auf die Eisbahn?", "am Samstag", ["am Sonntag", "am Montag"]], ["Was passiert zuerst?", "Nina fällt hin.", ["Papa fällt hin.", "Nina fährt allein."]],
           ["Wer hält Ninas Hand?", "Papa", ["Mama", "Oma"]]] },
    { title: "Bald ist Weihnachten",
      s: "Bald ist Weihnachten. Die Familie schmückt den Tannenbaum mit Kugeln und Kerzen. In der Küche backt Oma Plätzchen. Es riecht im ganzen Haus nach Zimt. Am Abend trinken alle warmen Punsch. Unter dem Baum liegen schon drei Geschenke.",
      qs: [["Wonach riecht es im Haus?", "nach Zimt", ["nach Rauch", "nach Suppe"]], ["Wie viele Geschenke liegen unter dem Baum?", "drei", ["zwei", "fünf"]],
           ["Wer backt Plätzchen?", "Oma", ["Mama", "Opa"]]] },
    { title: "Der Schneesturm",
      s: "In der Nacht kommt ein Schneesturm. Der Wind pfeift um das Haus. Am Morgen ist alles weiss. Am Fenster hängen Eiszapfen. Tom zieht seine Winterjacke, die Handschuhe und die Stiefel an. Dann holt er den Schlitten aus dem Keller.",
      qs: [["Was hängt am Fenster?", "Eiszapfen", ["Kerzen", "Vorhänge"]], ["Woher holt Tom den Schlitten?", "aus dem Keller", ["aus der Garage", "aus dem Garten"]],
           ["Wann kommt der Schneesturm?", "in der Nacht", ["am Morgen", "am Mittag"]]] },
    { title: "Winterferien",
      s: "In den Winterferien fährt Sara mit ihrer Familie in die Berge. Dort liegt viel Schnee. Am Vormittag geht sie Skifahren. Am Nachmittag fährt sie mit ihrem Bruder Schlitten. Am Abend ist es in der Hütte gemütlich. Sara schläft schnell ein.",
      qs: [["Was macht Sara am Vormittag?", "Skifahren", ["Schlitten fahren", "schlafen"]], ["Mit wem fährt sie Schlitten?", "mit ihrem Bruder", ["mit ihrer Mama", "mit ihrer Freundin"]],
           ["Wo ist es am Abend gemütlich?", "in der Hütte", ["im Zelt", "im Auto"]]] }
  ];

  // modi per livello (un round alterna i modi del livello)
  var PLAN = { 1: ["blitz", "satz"], 2: ["blitz", "satz"], 3: ["blitz", "satz", "text"], 4: ["satz", "text", "blitz"], 5: ["text", "blitz", "satz"] };

  function words(s) { return s.split(/\s+/).filter(Boolean).length; }
  var lastS = null, lastT = null;
  function fresh(list, last) { var pool = list.filter(function (x) { return x !== last; }); return pick(pool); }

  function blitzRound(level) {
    var grp = pick(BLITZ), w = pick(grp);
    return { topic: "blitz", mode: "blitz", word: w, group: grp, ms: FLASH[Math.min(Math.max(level, 1), 5)], ans: w, opts: grp.slice(), q: "Blitz: " + w };
  }
  function satzRound(level) {
    lastS = fresh(SENTENCES, lastS);
    return { topic: "satz", mode: "satz", text: lastS.s, n: words(lastS.s), ask: lastS.q, ans: lastS.a, opts: [lastS.a].concat(lastS.x),
             cover: level >= 4, q: "Satz: " + lastS.s };
  }
  function textRound(level) {
    lastT = fresh(TEXTS, lastT);
    var qa = pick(lastT.qs);
    return { topic: "text", mode: "text", title: lastT.title, text: lastT.s, n: words(lastT.s), ask: qa[0], ans: qa[1], opts: [qa[1]].concat(qa[2]),
             cover: level >= 4, q: "Text: " + lastT.title };
  }

  function renderBlitz(mount, round, api) {
    api.prompt(t("p_lBlitz"));
    var box = ui.el("div", { class: "blitz-word wait" }, ["👀"]);
    var again = ui.el("button", { class: "btn" }, [t("l_again")]); again.hidden = true;
    var holder = ui.el("div", { class: "holder words lesen-holder" }); holder.hidden = true;
    mount.appendChild(box); mount.appendChild(again); mount.appendChild(holder);
    var asked = false, busy = false;
    function flash() {
      busy = true; holder.hidden = true; again.hidden = true;
      box.textContent = "👀"; box.className = "blitz-word wait";
      setTimeout(function () {
        box.textContent = round.word; box.className = "blitz-word";
        setTimeout(function () {
          box.textContent = "?"; box.className = "blitz-word gone";
          busy = false; holder.hidden = false; again.hidden = false;
          if (!asked) {
            asked = true;
            ui.askChoices(holder, round.ans, function () { return ui.shuffle(round.opts).slice(0, 4); }, function (ok) {
              if (ok) { box.textContent = round.word; box.className = "blitz-word"; again.hidden = true; }
              api.submit(ok, { recall: true, hint: t("h_lBlitz") });
            });
          }
        }, round.ms);
      }, 700);
    }
    again.addEventListener("click", function () { if (busy) return; MM.audio.sfx("tap"); flash(); });
    flash();
  }

  function renderRead(mount, round, api) {
    var isText = round.mode === "text";
    api.prompt(t(isText ? "p_lText" : "p_lSatz"));
    if (isText) mount.appendChild(ui.el("div", { class: "read-title" }, [round.title]));
    var card = ui.el("div", { class: "read-card" + (isText ? " long" : "") }, [round.text]);
    mount.appendChild(card);
    var done = ui.el("button", { class: "btn btn-pink read-done" }, [t("l_done")]); done.hidden = true;
    mount.appendChild(done);
    var info = ui.el("div", { class: "read-info" }); info.hidden = true;
    var listen = ui.el("button", { class: "btn" }, [t("l_model")]); listen.hidden = true;
    var ask = ui.el("div", { class: "read-ask" }); ask.hidden = true;
    var holder = ui.el("div", { class: "holder words lesen-holder" }); holder.hidden = true;
    mount.appendChild(info); mount.appendChild(listen); mount.appendChild(ask); mount.appendChild(holder);

    var t0 = Date.now();
    // il bottone compare solo dopo il tempo minimo per leggere davvero (niente salto a vuoto)
    setTimeout(function () { done.hidden = false; }, Math.min(9000, 350 * round.n));

    listen.addEventListener("click", function () { MM.audio.sfx("tap"); MM.audio.unlock(); MM.audio.speak(round.text, DE, 0.96); });

    done.addEventListener("click", function () {
      MM.audio.sfx("tap");
      var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
      var wpm = Math.min(250, Math.round(round.n / secs * 60));
      round.q = (isText ? "Text «" + round.title + "»" : "Satz") + " · " + round.n + " Wörter in " + secs + " s · " + wpm + "/min";
      done.hidden = true;
      info.textContent = "⏱ " + t("l_secs", { s: secs }); info.hidden = false;
      listen.hidden = false;
      if (round.cover) { card.hidden = true; }
      ask.textContent = round.ask; ask.hidden = false; holder.hidden = false;
      api.prompt(t("p_lAsk"), true);
      MM.audio.speak(round.ask, DE, 0.96);
      ui.askChoices(holder, round.ans, function () { return ui.shuffle(round.opts); }, function (ok) {
        if (!ok && round.cover) { card.hidden = false; }   // si rilegge: la risposta sta nel testo, non la diciamo noi
        api.submit(ok, { recall: true, hint: t(isText ? "h_lText" : "h_lSatz") });
      });
    });
  }

  MM.games.lesen = {
    id: "lesen", nameKey: "g_lesen", subKey: "g_lesen_sub", emoji: "📖", gem: "📚", rounds: 6, lang: "de",
    makeRound: function (level, idx) {
      var modes = PLAN[Math.min(Math.max(level, 1), 5)], mode = modes[(idx || 0) % modes.length];
      return mode === "blitz" ? blitzRound(level) : (mode === "satz" ? satzRound(level) : textRound(level));
    },
    render: function (mount, round, api) {
      if (round.mode === "blitz") renderBlitz(mount, round, api); else renderRead(mount, round, api);
    }
  };

  // per il test automatico e per tools/voice_texts.js
  MM.lesen = { BLITZ: BLITZ, SENTENCES: SENTENCES, TEXTS: TEXTS, PLAN: PLAN };
})();
