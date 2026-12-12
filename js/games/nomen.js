/* ===== Nomen-Detektiv + Nomen-Probe-Prüfung — Deutschprüfung «Nomen», Montag 14.12.2026 (Herr Beric, zählt 60 %) =====
   Lernziele aus der Prüfungsinformation → ein Thema pro Runde (10 Runden, feste Reihenfolge):
     regel      Regeln: Nomen gross, braun markiert, haben einen Begleiter (der, die, das)
     was        Nomen sind Namenwörter: Person, Gegenstand, Tier, Ort (+ Gruppen vom Blatt «Nomen / Namenswörter»)
     gross      Gross oder klein? (Blatt «Gross- und Kleinschreibung»: hund → Hund, spielen → spielen)
     finden     Nomen im Satz markieren, alles kleingeschrieben
     finden2    Nomen im Satz markieren, ALLES GROSSGESCHRIEBEN (ab Stufe 3 manchmal «Fehler finden» wie auf dem Blatt)
     abstrakt   Nomen, die man nicht berühren kann (Angst, Wunsch)
     begleiter  der / die / das zu den behandelten Nomen (Blatt «Nomen Begleiter»), ab Stufe 3 aufschreiben
     mehrzahl   Einzahl → Mehrzahl
     zus        zusammengesetzte Nomen bilden (Blätter Grundschulstoff + MaterialGuru)
     zus2       Begleiter vom zusammengesetzten Nomen = Begleiter vom letzten Nomen
   Die Wörter kommen von den Blättern im roten Deutschmäppchen (Fotos 12.12.2026). Schweizer Schreibweise (ss).
   Regel: nach einem Fehler nie die Lösung – nur ein Tipp zur Methode; «richtig» zählt nur beim ersten Versuch.
   Zwei Spiele: nomen (5 Stufen) · nomenprobe (12 Aufgaben wie in der Prüfung, alles selber schreiben). */
(function () {
  var ui = MM.ui, D = MM.diktat;
  function pick(a) { return a[ui.randInt(0, a.length - 1)]; }
  function low(s) { return String(s).toLowerCase(); }
  function up(s) { return String(s).toUpperCase(); }
  function deUml(s) { return String(s).replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/Ä/g, "A").replace(/Ö/g, "O").replace(/Ü/g, "U"); }
  function bare(s) { return String(s).replace(/[.,!?]+$/, ""); }

  var TOPICS = ["regel", "was", "gross", "finden", "finden2", "abstrakt", "begleiter", "mehrzahl", "zus", "zus2"];
  var PROBE = ["regel", "was", "finden", "finden2", "fehler", "gross", "abstrakt", "begleiter", "mehrzahl", "mehrzahl", "zus", "zus2"];
  var ARTS = ["der", "die", "das"];
  var PROBE_HINT = "Mach die Probe: Sag «der, die oder das» vor das Wort. Passt eines davon? Dann ist es ein Nomen.";

  /* ---------- die Nomen von den Blättern ----------
     [Nomen, Begleiter, Mehrzahl (null = nicht üben), Art der Mehrzahl, Bild, was (P Person · T Tier · G Gegenstand · O Ort · A nicht berührbar), Extras]
     Extras: c = Kern (Blatt «Nomen Begleiter») · x = nicht bei «Begleiter» fragen · h = erst ab Stufe 4 ·
             p = das Bild passt schlecht: beim Begleiter ohne Bild fragen (Blatt «Zusammengesetzte Nomen»: jedes Nomen mit Artikel) */
  var RAW = [
    ["Katze", "die", "Katzen", "n", "🐱", "T", "c"], ["Wald", "der", "Wälder", "er", "🌲", "O", "c"],
    ["Computer", "der", "Computer", "same", "💻", "G", "c"], ["Jacke", "die", "Jacken", "n", "🧥", "G", "c"],
    ["Hund", "der", "Hunde", "e", "🐶", "T", "c"], ["Zoo", "der", "Zoos", "s", "🦓", "O", "c"],
    ["Wasser", "das", null, "", "💧", "", "c"], ["Kerze", "die", "Kerzen", "n", "🕯️", "G", "c"],
    ["Schloss", "das", "Schlösser", "er", "🏰", "", "c"], ["Fahrrad", "das", "Fahrräder", "er", "🚲", "G", "c"],
    ["Frau", "die", "Frauen", "n", "👩", "P", "c"], ["Schere", "die", "Scheren", "n", "✂️", "G", "c"],
    ["Bett", "das", "Betten", "n", "🛏️", "G", "c"], ["Stuhl", "der", "Stühle", "ue", "🪑", "G", "c"],
    ["Buch", "das", "Bücher", "er", "📖", "G", "c"], ["Baum", "der", "Bäume", "ue", "🌳", "", "c"],
    // Blatt «Nomen / Namenswörter» (Fahrzeuge, Lebensmittel, Winter, Tiere, Sport, Schule)
    ["Auto", "das", "Autos", "s", "🚗", "G", ""], ["Flugzeug", "das", "Flugzeuge", "e", "✈️", "G", ""],
    ["Motorrad", "das", "Motorräder", "er", "🏍️", "G", ""], ["Bahn", "die", "Bahnen", "n", "🚆", "", ""],
    ["Roller", "der", "Roller", "same", "🛴", "G", ""], ["Gurke", "die", "Gurken", "n", "🥒", "", ""],
    ["Käse", "der", null, "", "🧀", "", ""], ["Paprika", "die", null, "", "🫑", "", "x"],
    ["Wurst", "die", "Würste", "ue", "🌭", "", ""], ["Kiwi", "die", "Kiwis", "s", "🥝", "", ""],
    ["Schnee", "der", null, "", "❄️", "", ""], ["Schlitten", "der", "Schlitten", "same", "🛷", "G", ""],
    ["Kälte", "die", null, "", "🥶", "A", ""], ["Skipiste", "die", "Skipisten", "n", "⛷️", "O", ""],
    ["Pferd", "das", "Pferde", "e", "🐴", "T", ""], ["Frosch", "der", "Frösche", "ue", "🐸", "T", ""],
    ["Giraffe", "die", "Giraffen", "n", "🦒", "T", ""], ["Fussball", "der", "Fussbälle", "ue", "⚽", "", ""],
    ["Basketball", "der", "Basketbälle", "ue", "🏀", "", "h"], ["Yoga", "das", null, "", "🧘", "", "hx"],
    ["Tennis", "das", null, "", "🎾", "", "h"], ["Fitness", "die", null, "", "💪", "", "h"],
    ["Tafel", "die", "Tafeln", "n", "🧑‍🏫", "", ""], ["Kreide", "die", null, "", "🖍️", "G", ""],
    ["Lehrer", "der", "Lehrer", "same", "👨‍🏫", "P", ""], ["Pause", "die", "Pausen", "n", "🔔", "A", ""],
    // Blatt «Gross- und Kleinschreibung»
    ["Haus", "das", "Häuser", "er", "🏠", "", ""], ["Freund", "der", "Freunde", "e", "🧑", "P", ""],
    ["Park", "der", null, "", "🏞️", "O", ""], ["Garten", "der", "Gärten", "u", "🌷", "O", ""],
    ["Freundin", "die", "Freundinnen", "nn", "👧", "P", ""], ["Bild", "das", "Bilder", "er", "🖼️", "G", ""],
    ["Junge", "der", null, "", "👦", "P", ""], ["Milch", "die", null, "", "🥛", "", ""],
    // Blätter «Zusammengesetzte Nomen»
    ["Kuchen", "der", "Kuchen", "same", "🍰", "", ""], ["Kartoffel", "die", "Kartoffeln", "n", "🥔", "", ""],
    ["Ball", "der", "Bälle", "ue", "⚽", "G", ""], ["Stich", "der", null, "", "💢", "", "p"],
    ["Wespe", "die", "Wespen", "n", "🐝", "T", ""], ["Erdbeere", "die", "Erdbeeren", "n", "🍓", "", ""],
    ["Jagd", "die", null, "", "🏹", "", "p"], ["Nagel", "der", "Nägel", "u", "🔨", "", ""],
    ["Fuss", "der", "Füsse", "ue", "🦶", "", ""], ["Eis", "das", null, "", "🍦", "", ""],
    ["Eisen", "das", null, "", "⚙️", "", "p"], ["Apfel", "der", "Äpfel", "u", "🍎", "", ""],
    ["Tier", "das", "Tiere", "e", "🐾", "", ""], ["Finger", "der", "Finger", "same", "☝️", "", ""],
    ["Fahrer", "der", "Fahrer", "same", "🧑‍✈️", "P", ""], ["Vogel", "der", "Vögel", "u", "🐦", "T", ""],
    ["Käfig", "der", null, "", "🪤", "", "p"], ["Kocher", "der", null, "", "♨️", "", "p"],
    ["Salat", "der", "Salate", "e", "🥗", "", ""], ["Regen", "der", null, "", "🌧️", "", ""],
    ["Wolke", "die", "Wolken", "n", "☁️", "", ""], ["Löwe", "der", "Löwen", "n", "🦁", "T", ""],
    ["Zahn", "der", "Zähne", "ue", "🦷", "", ""], ["Arzt", "der", "Ärzte", "ue", "👨‍⚕️", "P", ""],
    ["Koffer", "der", "Koffer", "same", "🧳", "G", ""], ["Würfel", "der", "Würfel", "same", "🎲", "G", ""],
    ["Hut", "der", "Hüte", "ue", "🎩", "G", ""], ["Sonne", "die", "Sonnen", "n", "☀️", "", ""],
    ["Korb", "der", "Körbe", "ue", "🧺", "G", ""], ["Brot", "das", "Brote", "e", "🍞", "", ""],
    ["Messer", "das", "Messer", "same", "🔪", "G", ""], ["Tomate", "die", "Tomaten", "n", "🍅", "", ""],
    ["Schuh", "der", "Schuhe", "e", "👟", "G", "x"], ["Mann", "der", "Männer", "er", "👨", "P", "x"],
    ["Winter", "der", null, "", "🌨️", "", "x"], ["Hand", "die", "Hände", "ue", "✋", "", "x"],
    // Nomen, die man nicht berühren kann (Prüfungsinformation: «wie beispielsweise Angst oder Wunsch»)
    ["Angst", "die", null, "", "😨", "A", ""], ["Wunsch", "der", "Wünsche", "ue", "🌠", "A", ""],
    ["Freude", "die", null, "", "😊", "A", "h"], ["Glück", "das", null, "", "🍀", "A", "h"],
    ["Hunger", "der", null, "", "🍽️", "A", "h"], ["Durst", "der", null, "", "🥤", "A", "h"],
    ["Traum", "der", "Träume", "ue", "💭", "A", "h"], ["Mut", "der", null, "", "🦸", "A", "h"],
    ["Idee", "die", "Ideen", "n", "💡", "A", "h"], ["Zeit", "die", null, "", "⏰", "A", "h"]
  ];
  var NOUNS = RAW.map(function (r) {
    return { w: r[0], art: r[1], pl: r[2], pt: r[3], pic: r[4], kind: r[5], core: r[6].indexOf("c") >= 0, noBeg: r[6].indexOf("x") >= 0, hard: r[6].indexOf("h") >= 0, noPic: r[6].indexOf("p") >= 0 };
  });
  var BY = {}; NOUNS.forEach(function (n) { BY[n.w] = n; });
  // nur in der Mehrzahl auf den Blättern: «die Schuhe», «die Ferien», «die Schlittschuhe»
  var MANY = [{ w: "Schuhe", art: "die", pic: "👟👟", many: true, core: true }, { w: "Ferien", art: "die", pic: "🏖️", many: true },
              { w: "Schlittschuhe", art: "die", pic: "⛸️⛸️", many: true }];
  var LAST = { Fussball: "Ball", Basketball: "Ball", Fahrrad: "Rad", Motorrad: "Rad", Flugzeug: "Zeug", Skipiste: "Piste" };

  var VERBS = ["spielen", "lesen", "malen", "laufen", "springen", "trinken", "schlafen", "singen", "schreiben", "rennen", "fliegen", "kaufen", "schwimmen", "tanzen", "kochen", "suchen"];
  var ADJS = ["schnell", "schön", "kalt", "weich", "süss", "lustig", "müde", "warm", "laut", "leise", "neu", "stark", "nass", "spannend", "lang", "rund"];
  // [Nomen, Wiewort, Tunwort] – alles klein gezeigt
  var ABS3 = [["Angst", "ängstlich", "zittern"], ["Wunsch", "gern", "wünschen"], ["Freude", "fröhlich", "jubeln"], ["Glück", "glücklich", "gewinnen"],
              ["Hunger", "hungrig", "kauen"], ["Durst", "durstig", "trinken"], ["Traum", "müde", "träumen"], ["Mut", "mutig", "kämpfen"],
              ["Kälte", "kalt", "frieren"], ["Pause", "kurz", "ausruhen"], ["Idee", "schlau", "denken"], ["Zeit", "spät", "trödeln"]];

  /* ---------- Sätze: * = Nomen, ~ = Nomen, das man nicht berühren kann ---------- */
  var S1 = ["Der *Hund spielt im *Garten.", "Die *Katze schläft auf dem *Bett.", "Der *Frosch springt ins *Wasser.",
            "Das *Pferd frisst einen *Apfel.", "Die *Frau liest ein *Buch.", "Der *Lehrer schreibt an die *Tafel.",
            "Das *Auto steht vor dem *Haus.", "Der *Vogel sitzt auf dem *Baum.", "Die *Giraffe wohnt im *Zoo.",
            "Der *Junge trinkt kalte *Milch.", "Mein *Freund fährt mit dem *Roller.", "Im *Winter fällt viel *Schnee.",
            "Die *Schere liegt neben dem *Computer.", "Wir lesen ein spannendes *Buch.", "Ich gehe mit meinem *Hund in den *Park.",
            "Morgen spielen wir *Fussball im *Garten."];
  var S2 = ["Die *Katze jagt den *Vogel im *Garten.", "Der *Lehrer legt die *Kreide auf den *Stuhl.",
            "Im *Zoo sehen wir eine *Giraffe und ein *Pferd.", "Mein *Freund hat ein neues *Fahrrad und einen *Roller.",
            "Das *Flugzeug fliegt hoch über den *Wald und das *Schloss.", "In der *Pause essen wir einen *Apfel und ein *Brot.",
            "In den *Ferien fahren wir mit der *Bahn zum *Schloss.", "Der *Hund läuft schnell durch den tiefen *Schnee.",
            "Auf dem *Schlitten sitzt eine kleine *Katze.", "Die *Frau kauft *Käse, *Wurst und eine *Gurke.",
            "Die *Kerze steht neben dem *Buch auf dem *Stuhl.", "Der *Junge zieht die *Jacke und die *Schuhe an.",
            "Meine *Freundin malt ein schönes *Bild von einem *Pferd.", "Der *Frosch sitzt im *Park unter einem *Baum."];
  var S3 = ["Der *Junge hat ~Angst vor dem *Hund.", "Mein grösster ~Wunsch ist ein *Pferd.", "Die ~Kälte tut dem *Frosch nicht gut.",
            "In der ~Pause habe ich grossen ~Hunger.", "Die ~Ferien machen mir grosse ~Freude.", "Die *Frau hat keine ~Zeit für eine ~Pause.",
            "Mit viel ~Mut springt der *Frosch über den *Stuhl.", "Nach dem *Fussball habe ich grossen ~Durst.",
            "Der *Lehrer hat eine gute ~Idee.", "Ich hatte einen schönen ~Traum von einem *Schloss.",
            "Mit etwas ~Glück finden wir den *Ball im *Garten."];
  var S4 = ["Die *Katze sitzt im *Garten. Sie hat ~Angst vor dem grossen *Hund.",
            "Im *Winter ist die ~Kälte gross. Der *Schnee liegt auf dem *Haus und auf dem *Auto.",
            "Mein *Freund hat ~Hunger. Er isst ein *Brot mit *Käse und eine *Tomate.",
            "Der *Lehrer hat einen ~Wunsch. Er möchte in den ~Ferien mit der *Bahn fahren.",
            "Die *Giraffe frisst frischen *Salat. Das *Pferd trinkt kaltes *Wasser.",
            "Der *Vogel sitzt im *Käfig. Die *Katze schaut ihm mit grosser ~Freude zu.",
            "Am *Schloss steht ein alter *Baum. Darunter schläft ein müder *Hund."];
  var SPOOL = { 1: S1, 2: S1.concat(S2), 3: S2.concat(S3), 4: S3.concat(S4), 5: S4.concat(S3) };

  function parse(s) {
    return s.split(" ").map(function (tok) {
      var c = tok.charAt(0), n = c === "*" || c === "~";
      return { text: n ? tok.slice(1) : tok, noun: n, abs: c === "~" };
    });
  }
  function plain(toks) { return toks.map(function (t) { return t.text; }).join(" "); }
  function allSentences() { return S1.concat(S2, S3, S4).map(function (s) { return plain(parse(s)); }); }

  /* ---------- zusammengesetzte Nomen: [1. Nomen, 2. Nomen, neues Nomen, falsche Partner, Stufe] ---------- */
  // Blatt «Zusammengesetzte Nomen» mit den Bildern: dort stehen nur zwei Bilder, keine Wörter
  var BILD = ["Apfelbaum", "Regenwolke", "Löwenzahn", "Arztkoffer", "Fussball", "Eiswürfel", "Fingerhut", "Sonnenhut", "Hundekorb", "Brotmesser", "Tomatensalat", "Vogelhaus"];
  var COMP = [
    ["Fuss", "Ball", "Fussball", ["Kocher", "Käfig"], 1], ["Eisen", "Bahn", "Eisenbahn", ["Salat", "Kuchen"], 1],
    ["Tier", "Park", "Tierpark", ["Kocher", "Stich"], 1], ["Apfel", "Eis", "Apfeleis", ["Fahrer", "Nagel"], 1],
    ["Vogel", "Käfig", "Vogelkäfig", ["Kocher", "Salat"], 1], ["Finger", "Nagel", "Fingernagel", ["Kocher", "Bahn"], 1],
    ["Kartoffel", "Salat", "Kartoffelsalat", ["Fahrer", "Käfig"], 1], ["Auto", "Fahrer", "Autofahrer", ["Salat", "Stich"], 1],
    ["Wasser", "Kocher", "Wasserkocher", ["Nagel", "Fahrer"], 1], ["Jagd", "Hund", "Jagdhund", ["Kocher", "Salat"], 1],
    ["Apfel", "Baum", "Apfelbaum", ["Fahrer", "Zahn"], 1], ["Regen", "Wolke", "Regenwolke", ["Zahn", "Messer"], 1],
    ["Arzt", "Koffer", "Arztkoffer", ["Wolke", "Würfel"], 1], ["Eis", "Würfel", "Eiswürfel", ["Zahn", "Fahrer"], 1],
    ["Finger", "Hut", "Fingerhut", ["Wolke", "Salat"], 1], ["Brot", "Messer", "Brotmesser", ["Wolke", "Zahn"], 1],
    ["Vogel", "Haus", "Vogelhaus", ["Würfel", "Zahn"], 1],
    ["Erdbeere", "Kuchen", "Erdbeerkuchen", ["Nagel", "Fahrer"], 3], ["Wespe", "Stich", "Wespenstich", ["Kocher", "Park"], 3],
    ["Löwe", "Zahn", "Löwenzahn", ["Wolke", "Kocher"], 3], ["Sonne", "Hut", "Sonnenhut", ["Zahn", "Nagel"], 3],
    ["Hund", "Korb", "Hundekorb", ["Wolke", "Würfel"], 3], ["Tomate", "Salat", "Tomatensalat", ["Zahn", "Fahrer"], 3],
    ["Schnee", "Mann", "Schneemann", ["Kocher", "Zahn"], 4], ["Winter", "Jacke", "Winterjacke", ["Zahn", "Nagel"], 4],
    ["Hand", "Schuh", "Handschuh", ["Wolke", "Salat"], 4]
  ].map(function (c) {
    var a = BY[c[0]], b = BY[c[1]];
    return { a: c[0], b: c[1], w: c[2], x: c[3], lv: c[4], art: b.art, artA: a.art, artB: b.art, pa: a.pic, pb: b.pic,
             fuge: low(c[2]) !== low(c[0] + c[1]), bild: BILD.indexOf(c[2]) >= 0 };
  });

  /* ---------- Gruppen vom Blatt «Nomen / Namenswörter» ---------- */
  var GROUPS = { Fahrzeuge: ["Auto", "Flugzeug", "Motorrad", "Bahn", "Roller"], Lebensmittel: ["Gurke", "Käse", "Paprika", "Wurst", "Kiwi"],
                 Winter: ["Schnee", "Schlitten", "Schlittschuhe", "Kälte", "Skipiste"], Tiere: ["Hund", "Katze", "Pferd", "Frosch", "Giraffe"],
                 Sport: ["Fussball", "Yoga", "Tennis", "Fitness", "Basketball"], Schule: ["Tafel", "Kreide", "Lehrer", "Ferien", "Pause"] };
  var GNAMES = Object.keys(GROUPS);
  // Wörter, die auch in eine zweite Gruppe passen könnten: diese Gruppe wird dann nicht als falsche Antwort angeboten
  var AMBIG = { Schlitten: ["Sport", "Fahrzeuge"], Schlittschuhe: ["Sport"], Skipiste: ["Sport"], Ferien: ["Winter"], Roller: ["Sport"], Pferd: ["Sport"] };

  /* ---------- Tipps (nie die Lösung) ---------- */
  var KIND = { P: "eine Person", T: "ein Tier", G: "ein Gegenstand", O: "ein Ort" };
  var KIND_HINT = "Frag dich: Kann es sprechen wie du? Lebt es und hat Fell, Federn oder Flossen? Kann man es in die Hand nehmen? Oder kann man dorthin gehen?";
  var ART_SAY = "Sprich es laut mit allen drei Begleitern: der …, die …, das … Welches hast du in der Schule gehört?";
  function artHint(n) {
    if (n.many) return "Hier sind es viele: Das Wort steht in der Mehrzahl. Dort haben alle Nomen denselben Begleiter. Denk an «der Hund»: Wie sagst du, wenn es viele Hunde sind?";
    if (LAST[n.w]) return "Das Wort hat zwei Teile. Schau auf den letzten Teil: «" + LAST[n.w] + "». Sein Begleiter gilt für das ganze Wort.";
    if (n.kind === "P" && n.w !== "Junge") return "Bei Personen hilft dir das: Ist es ein Mann oder eine Frau? " + ART_SAY;
    if (/e$/.test(n.w)) return n.art === "die" ? "Tipp: Viele Nomen, die mit -e aufhören, haben denselben Begleiter. " + ART_SAY
                                               : "Achtung: Dieses Nomen hört mit -e auf, ist aber eine Ausnahme. " + ART_SAY;
    return ART_SAY;
  }
  var PL_SPEAK = "Sprich laut: eins …, viele … ";
  var PL_HINT = {
    e: PL_SPEAK + "Am Ende hörst du etwas dazu. Schreib genau das, was du hörst.",
    n: PL_SPEAK + "Am Ende hörst du etwas dazu. Schreib genau das, was du hörst.",
    s: PL_SPEAK + "Am Ende hörst du nur einen leisen Laut mehr.",
    er: PL_SPEAK + "Am Ende hörst du zwei Buchstaben mehr. Hör auch auf die Mitte: Bekommt ein Laut Pünktchen?",
    ue: PL_SPEAK + "Hör genau auf die Mitte: Aus a, o, u oder au wird oft ä, ö, ü oder äu. Und am Ende kommt noch etwas dazu.",
    u: PL_SPEAK + "Am Ende kommt hier nichts dazu. Aber hör auf die Mitte: Ein Laut bekommt Pünktchen.",
    same: PL_SPEAK + "Hörst du einen Unterschied? Manche Nomen bleiben in der Mehrzahl genau gleich.",
    nn: "Sprich laut und langsam in Silben. Am Ende kommt eine ganze Silbe dazu – und davor wird ein Buchstabe verdoppelt."
  };
  var COMP_ART_HINT = "Schau auf das letzte Nomen. Sein Begleiter gilt für das ganze neue Wort.";

  /* ---------- Prüfen von Geschriebenem: {ok, hint, diff} ---------- */
  function checkCase(typed, target) {   // Wort abschreiben und über gross/klein entscheiden
    var tt = typed.trim();
    if (tt === target) return { ok: true };
    if (!tt) return { ok: false, hint: "Schreib das Wort in das Feld. " + PROBE_HINT };
    if (low(tt) === low(target)) return { ok: false, hint: PROBE_HINT + " Nur Nomen schreibt man gross – und nur ganz vorne." };
    return { ok: false, hint: "Schreib das Wort ganz genau ab. Nur ganz vorne musst du entscheiden: gross oder klein?", diff: D.diffWord(tt, target) };
  }
  function checkCompound(rest, c) {
    if (rest === c.w) return { ok: true };
    if (!rest) return { ok: false, hint: "Schreib zuerst das erste Nomen und gleich daran das zweite." };
    if (/\s/.test(rest)) return { ok: false, hint: "Ein zusammengesetztes Nomen ist EIN Wort. Schreib die zwei Nomen ohne Lücke zusammen." };
    if (low(rest) === low(c.w)) return { ok: false, hint: "Fast! Jetzt ist es EIN Nomen: Nur der allererste Buchstabe ist gross, alle anderen sind klein." };
    if (c.fuge && low(rest) === low(c.a + c.b)) return { ok: false, hint: "Fast! Sprich das neue Wort laut. Zwischen den zwei Nomen verändert sich etwas, damit es gut klingt. Hörst du es?" };
    return { ok: false, hint: "Die roten Buchstaben stimmen noch nicht. Schreib zuerst das erste Nomen und gleich daran das zweite.", diff: D.diffWord(rest, c.w) };
  }
  // «der/die/das + Nomen»: zuerst der Begleiter, dann nounCheck(Rest)
  function checkArtThen(typed, art, hintArt, nounCheck) {
    var tt = typed.trim().replace(/\s+/g, " ");
    if (!tt) return { ok: false, hint: "Schreib zwei Wörter: zuerst den Begleiter (der, die oder das), dann das Nomen." };
    var sp = tt.indexOf(" ");
    if (sp < 0) return { ok: false, hint: "Es sind zwei Wörter: zuerst der Begleiter (der, die oder das), dann das Nomen." };
    var a = low(tt.slice(0, sp));
    if (ARTS.indexOf(a) < 0) return { ok: false, hint: "Das erste Wort muss ein Begleiter sein: der, die oder das." };
    if (a !== art) return { ok: false, hint: hintArt };
    var res = nounCheck(tt.slice(sp + 1));
    if (!res.ok) res.hint = "Der Begleiter stimmt! " + res.hint;
    return res;
  }
  function checkNoun(rest, word) {
    if (rest === word) return { ok: true };
    if (low(rest) === low(word)) return { ok: false, hint: "Denk daran: Nomen schreibt man gross – aber nur den ersten Buchstaben." };
    return { ok: false, hint: "Beim Nomen stimmen die roten Buchstaben noch nicht. Sprich es langsam.", diff: D.diffWord(rest, word) };
  }
  function checkPlural(typed, n) {
    var tt = typed.trim(), target = n.pl;
    if (tt === target) return { ok: true };
    if (!tt) return { ok: false, hint: PL_HINT[n.pt] };
    if (low(tt) === low(target)) return { ok: false, hint: "Auch in der Mehrzahl bleibt es ein Nomen: Der erste Buchstabe ist gross, die anderen klein." };
    if (tt === n.w && n.pt !== "same") return { ok: false, hint: "Das ist noch die Einzahl. " + PL_HINT[n.pt] };
    if (deUml(tt) === deUml(target)) return { ok: false, hint: "Fast! Hör noch einmal auf die Mitte vom Wort: Manchmal bekommt ein Laut in der Mehrzahl Pünktchen – und manchmal nicht." };
    return { ok: false, hint: PL_HINT[n.pt], diff: D.diffWord(tt, target) };
  }
  function checkSingular(typed, n) {
    var tt = typed.trim();
    if (tt === n.w) return { ok: true };
    if (!tt) return { ok: false, hint: "Sprich laut: viele …, aber nur eins … Wie heisst das Wort, wenn es nur eines ist?" };
    if (low(tt) === low(n.w)) return { ok: false, hint: "Es bleibt ein Nomen – und Nomen schreibt man vorne gross, sonst klein." };
    if (deUml(tt) === deUml(n.w)) return { ok: false, hint: "Fast! Hör auf die Mitte vom Wort: Sind die Pünktchen in der Einzahl noch da?" };
    return { ok: false, hint: "Sprich laut: viele …, aber nur eins … Am Ende fällt oft etwas weg.", diff: D.diffWord(tt, n.w) };
  }

  /* ---------- Auswahl: nicht dasselbe Wort kurz hintereinander; Fehler von Joy kommen öfter ---------- */
  var recent = {};
  function pickFresh(pool, key, statKey) {
    var rec = recent[key] || (recent[key] = []);
    var cand = pool.filter(function (x) { return rec.indexOf(x) < 0; });
    if (!cand.length) cand = pool;
    var stats = statKey ? MM.storage.wordStats() : {}, tot = 0, i;
    var wts = cand.map(function (x) {
      var s = (statKey && stats[statKey(x)]) || { r: 0, w: 0 }, w = Math.max(1, 2 + 3 * s.w - s.r);
      tot += w; return w;
    });
    var r = Math.random() * tot;
    for (i = 0; i < cand.length; i++) { r -= wts[i]; if (r < 0) break; }
    var x = cand[Math.min(i, cand.length - 1)];
    rec.push(x); if (rec.length > Math.min(8, pool.length - 1)) rec.shift();
    return x;
  }
  function subset(ans, opts, n) {
    var uniq = opts.filter(function (o, i) { return o !== ans && opts.indexOf(o) === i; });
    return ui.shuffle([ans].concat(ui.shuffle(uniq).slice(0, n - 1)));
  }
  // Frage mit Auswahl / richtig-falsch (wie im Wald-Forscher)
  function T(lv, q, ans, wrong, hint) { return { lv: lv, f: function () { return { kind: "text", q: q, ans: ans, opts: [ans].concat(wrong), n: 4, hint: hint }; } }; }
  function RF(lv, statement, right, hint) {
    return { lv: lv, f: function () { return { kind: "rf", q: statement, ans: right ? "richtig" : "falsch", opts: ["richtig", "falsch"], n: 2, fixed: true, hint: hint }; } };
  }
  var lastQ = {};
  function fromPool(pool, key, level) {
    var ok = pool.filter(function (x) { return x.lv <= level; });
    var hard = ok.filter(function (x) { return x.lv >= 2; });
    var r, guard = 0;
    do {
      var src = (level >= 2 && hard.length && Math.random() < (level >= 4 ? 0.75 : 0.5)) ? hard : ok;
      r = pick(src).f(level);
    } while (r.q === lastQ[key] && guard++ < 6);
    lastQ[key] = r.q;
    return r;
  }

  /* ---------- 1: Regeln ---------- */
  var REGEL = [
    RF(1, "Nomen schreibt man gross.", true, "Denk an das Wort für ein Tier auf deinem Blatt. Wie ist sein erster Buchstabe geschrieben?"),
    RF(1, "Nomen schreibt man immer klein.", false, "Denk an das Wort für ein Tier auf deinem Blatt. Wie ist sein erster Buchstabe geschrieben?"),
    RF(1, "Nomen haben einen Begleiter.", true, "Welches kleine Wort sagst du vor «Katze», vor «Hund» und vor «Buch»?"),
    T(1, "Welche Wörter sind Begleiter?", "der, die, das", ["und, oder, aber", "ich, du, er", "gross, klein, schön"],
      "Diese kleinen Wörter stehen direkt vor dem Nomen – wie bei «… Katze» oder «… Hund»."),
    T(1, "Mit welcher Farbe markieren wir die Nomen?", "braun", ["blau", "rot", "grün"],
      "Schau in dein rotes Deutschmäppchen: Welchen Farbstift nimmst du für die Nomen? Es ist die Farbe von Schokolade."),
    T(1, "Wie heissen Nomen noch?", "Namenwörter", ["Tunwörter", "Wiewörter", "Fragewörter"],
      "Nomen geben allem einen Namen: Menschen, Tieren, Dingen und Orten."),
    T(2, "Was kann ein Nomen sein?", "eine Person, ein Tier, ein Gegenstand oder ein Ort", ["nur etwas, das man essen kann", "etwas, das man tut", "ein Wort, das sagt, wie etwas ist"],
      "Denk an: Lehrer – Katze – Schere – Zoo. Was sind diese vier?"),
    T(2, "Woran erkennst du ein Nomen?", "Ich kann «der, die oder das» davor sagen.", ["Es ist das längste Wort im Satz.", "Es steht immer am Satzanfang.", "Es hört immer mit -en auf."],
      "Probier es mit «Baum» und mit «laufen». Vor welches Wort passt ein kleines Wort?"),
    RF(2, "Am Satzanfang schreibt man gross.", true, "Schau dir in einem Buch den ersten Buchstaben von einem Satz an."),
    RF(2, "«schnell» ist ein Nomen.", false, PROBE_HINT),
    RF(2, "«laufen» ist ein Nomen.", false, PROBE_HINT),
    RF(2, "«Garten» ist ein Nomen.", true, PROBE_HINT),
    RF(2, "In der Mehrzahl heisst der Begleiter immer «die».", true, "Sprich laut: der Hund, aber viele … Hunde. Das Buch, aber viele … Bücher."),
    RF(3, "Alle Nomen kann man anfassen.", false, "Denk an das Gefühl, wenn du dich fürchtest. Hat es einen Begleiter? Kannst du es in die Hand nehmen?"),
    RF(3, "«Wunsch» ist ein Nomen, obwohl man ihn nicht anfassen kann.", true, PROBE_HINT),
    RF(3, "Nur das erste Wort im Satz schreibt man gross.", false, "Lies einen Satz in deinem Buch. Gibt es auch in der Mitte vom Satz grosse Buchstaben? Bei welchen Wörtern?"),
    T(3, "Was ist ein zusammengesetztes Nomen?", "zwei Nomen, die zusammen ein neues Nomen sind", ["ein Nomen mit zwei Begleitern", "ein Nomen in der Mehrzahl", "ein sehr langes Tunwort"],
      "Denk an «Fuss» und «Ball». Was wird daraus?"),
    T(3, "Welcher Begleiter gilt beim zusammengesetzten Nomen?", "der Begleiter vom letzten Nomen", ["der Begleiter vom ersten Nomen", "immer «das»", "beide Begleiter zusammen"],
      "Vergleiche: die Sonne – der Hut. Wie sagst du zum ganzen Wort: … Sonnenhut?")
  ];

  /* ---------- 2: Namenwörter (Person, Tier, Gegenstand, Ort) ---------- */
  function ofKind(k) { return NOUNS.filter(function (n) { return n.kind === k; }); }
  function wasRound(level) {
    var v = level <= 1 ? 0 : (level === 2 ? ui.randInt(0, 1) : ui.randInt(1, 3));
    var k = pick(["P", "T", "G", "O"]);
    if (v === 0) {
      var n = pickFresh(ofKind(k), "was");
      return { kind: "text", prompt: "Nomen sind Namenwörter. Was benennt dieses Nomen?", card: n.art + " " + n.w, cardBig: true,
               q: "Was ist: " + n.w + "?", ans: KIND[k], opts: ["P", "T", "G", "O"].map(function (x) { return KIND[x]; }), n: 4, hint: KIND_HINT };
    }
    if (v === 1) {
      var right = pickFresh(ofKind(k), "was");
      var others = ["P", "T", "G", "O"].filter(function (x) { return x !== k; }).map(function (x) { return pick(ofKind(x)).w; });
      return { kind: "text", q: "Welches Nomen ist " + KIND[k] + "?", ans: right.w, opts: [right.w].concat(others), n: 4, hint: KIND_HINT };
    }
    var g = pick(GNAMES);
    if (v === 2) {
      var w = pickFresh(GROUPS[g], "gruppe"), no = AMBIG[w] || [];
      return { kind: "text", prompt: "In welche Gruppe gehört dieses Nomen?", card: w, cardBig: true, q: "Gruppe von: " + w,
               ans: g, opts: [g].concat(GNAMES.filter(function (x) { return x !== g && no.indexOf(x) < 0; })), n: 4,
               hint: "Stell dir das Wort vor: Wo siehst oder brauchst du es? Lies dann jede Gruppe noch einmal." };
    }
    var odd = [];
    GNAMES.forEach(function (h) { if (h !== g) GROUPS[h].forEach(function (x) { if ((AMBIG[x] || []).indexOf(g) < 0) odd.push(x); }); });
    var o = pick(odd);
    return { kind: "text", q: "Welches Nomen passt NICHT in die Gruppe «" + g + "»?", ans: o, opts: [o].concat(ui.shuffle(GROUPS[g]).slice(0, 3)), n: 4,
             hint: "Lies jedes Nomen einzeln und frag dich: Gehört es zu «" + g + "»? Achte auf das Wort NICHT in der Frage." };
  }

  /* ---------- 3 + 6: gross oder klein? ---------- */
  function concrete(level) { return NOUNS.filter(function (n) { return n.kind !== "A" && n.pic && (level >= 4 || !n.hard); }); }
  function abstracts(level) { return NOUNS.filter(function (n) { return n.kind === "A" && (level >= 3 || !n.hard); }); }
  function typedCase(word, level, isNoun, what) {
    var shown = level >= 4 ? up(word) : low(word);
    return { kind: "type", form: level >= 4 ? "GROSS" : "klein", prompt: "Schreibe das Wort richtig auf. Gross oder klein?", card: shown, cardBig: true,
             q: what + ": " + shown, answer: word, say: word, isNoun: isNoun, check: function (typed) { return checkCase(typed, word); } };
  }
  function grossRound(level) {
    if (level <= 1) {
      var n = pickFresh(concrete(level), "gross");
      return { kind: "text", q: "Welches Wort ist ein Nomen?", prompt: "Alle Wörter sind klein geschrieben. Welches Wort ist ein Nomen?",
               ans: low(n.w), opts: [low(n.w), pick(VERBS), pick(ADJS)], n: 3, hint: PROBE_HINT, done: "✓ " + n.art + " " + n.w };
    }
    var pool = level >= 3 ? concrete(level).concat(abstracts(level)) : concrete(level);
    if (Math.random() < 0.62) return typedCase(pickFresh(pool, "gross").w, level, true, "Gross/klein");
    return typedCase(pickFresh(VERBS.concat(ADJS), "klein"), level, false, "Gross/klein");
  }
  function abstraktRound(level) {
    var v = level <= 1 ? pick(["drei", "nicht"]) : (level === 2 ? pick(["drei", "nicht", "rf"]) : (level === 3 ? pick(["rf", "type", "satz"]) : pick(["type", "satz"])));
    if (v === "drei") {
      var t3 = pickFresh(ABS3, "abs3");
      return { kind: "text", q: "Nomen ohne Anfassen: " + low(t3[0]) + "?", prompt: "Dieses Nomen kann man nicht anfassen. Welches Wort ist das Nomen?",
               ans: low(t3[0]), opts: t3.map(low), n: 3, hint: "Auch Gefühle und Gedanken können Nomen sein. " + PROBE_HINT, done: "✓ " + BY[t3[0]].art + " " + t3[0] };
    }
    if (v === "nicht") {
      var a = pickFresh(abstracts(level), "abs"), lab = a.art + " " + a.w;
      var touch = ui.shuffle(NOUNS.filter(function (n) { return n.kind === "G" || n.kind === "T"; })).slice(0, 3).map(function (n) { return n.art + " " + n.w; });
      return { kind: "text", q: "Welches Nomen kann man NICHT anfassen?", ans: lab, opts: [lab].concat(touch), n: 4,
               hint: "Drei davon kannst du in die Hand nehmen oder streicheln. Eines ist ein Gefühl oder ein Gedanke. Achte auf das Wort NICHT." };
    }
    if (v === "rf") {
      return fromPool([
        RF(2, "Die Angst kann man anfassen.", false, "Stell dir vor, du willst sie in die Hand nehmen. Geht das?"),
        RF(2, "«Angst» ist ein Nomen.", true, PROBE_HINT),
        RF(2, "«Wunsch» ist ein Nomen.", true, PROBE_HINT),
        RF(2, "Einen Wunsch kann man nicht anfassen. Er ist trotzdem ein Nomen.", true, PROBE_HINT),
        RF(2, "«ängstlich» ist ein Nomen.", false, PROBE_HINT),
        RF(2, "«wünschen» ist ein Nomen.", false, PROBE_HINT),
        RF(2, "Nur Dinge, die man anfassen kann, sind Nomen.", false, "Denk an «die Freude» oder «der Traum». Haben sie einen Begleiter?")
      ], "absrf", 2);
    }
    if (v === "type") return typedCase(pickFresh(abstracts(level), "abs").w, level, true, "Nomen ohne Anfassen");
    // satz: welches Nomen im Satz kann man nicht anfassen?
    var cand = S3.map(parse).filter(function (ts) {
      return ts.filter(function (x) { return x.abs; }).length === 1 && ts.some(function (x) { return x.noun && !x.abs; }) && plain(ts).indexOf("Fussball") < 0;
    });
    var ts = pickFresh(cand, "abssatz"), nouns = ts.filter(function (x) { return x.noun; });
    var target = bare(ts.filter(function (x) { return x.abs; })[0].text);
    return { kind: "text", prompt: "Welches Nomen in diesem Satz kann man nicht anfassen?", card: plain(ts), q: "Nicht anfassen: " + plain(ts),
             ans: target, opts: nouns.map(function (x) { return bare(x.text); }), n: 4,
             hint: "Geh die Nomen einzeln durch: Kannst du es in die Hand nehmen, streicheln oder dorthin gehen? Eines ist ein Gefühl oder ein Gedanke." };
  }

  /* ---------- 4 + 5: Nomen im Satz markieren ---------- */
  var lastS = {};
  function pickSentence(level, key) {
    var pool = SPOOL[Math.min(Math.max(level, 1), 5)], s, guard = 0;
    do { s = pick(pool); } while (s === lastS[key] && guard++ < 6);
    lastS[key] = s;
    return parse(s);
  }
  function findRound(level, upper, probe) {
    var toks = pickSentence(level, upper ? "F2" : "F1"), f = upper ? up : low;
    var shown = toks.map(function (t) { return f(t.text); }), marks = [];
    toks.forEach(function (t, i) { if (t.noun) marks.push(i); });
    return { kind: "mark", what: "nomen", form: upper ? "GROSS" : "klein", toks: toks, shown: shown, marks: marks, sentence: plain(toks),
             prompt: upper ? "Hier ist ALLES GROSS geschrieben. Tippe auf alle Nomen." : "Hier ist alles klein geschrieben. Tippe auf alle Nomen.",
             q: "Nomen finden: " + shown.join(" "), listen: !probe && level <= 3 };
  }
  // wie auf dem Blatt: «In den Sätzen sind Wörter falsch geschrieben.» – Satzanfang klein, Nomen klein oder GANZ GROSS
  function fehlerRound(level) {
    var toks = pickSentence(Math.min(level, 4), "FE"), marks = [], shown = [], i;
    function start(k) { return k === 0 || /[.!?]$/.test(toks[k - 1].text); }
    function build(force) {
      marks = [];
      shown = toks.map(function (t, k) {
        var core = bare(t.text), end = t.text.slice(core.length), m = Math.random();
        if (t.noun) {
          if (force || m < 0.5) { marks.push(k); return low(core) + end; }
          if (m < 0.72 && core.length > 2) { marks.push(k); return up(core) + end; }
          return t.text;
        }
        if (start(k) && (force || m < 0.6)) { marks.push(k); return low(core.charAt(0)) + core.slice(1) + end; }
        return t.text;
      });
    }
    build(false);
    if (marks.length < 2) build(true);
    if (level >= 4) {   // ein Wiewort oder Tunwort, das fälschlich gross geschrieben ist
      var cands = [];
      for (i = 1; i < toks.length; i++) if (!toks[i].noun && !start(i) && bare(toks[i].text).length >= 5) cands.push(i);
      if (cands.length) { var c = pick(cands); marks.push(c); shown[c] = shown[c].charAt(0).toUpperCase() + shown[c].slice(1); marks.sort(function (a, b) { return a - b; }); }
    }
    return { kind: "mark", what: "fehler", form: "fehler", toks: toks, shown: shown, marks: marks, sentence: plain(toks),
             prompt: "In diesem Satz sind Wörter falsch geschrieben. Tippe auf alle Fehler.", q: "Fehler finden: " + shown.join(" "), listen: false };
  }

  /* ---------- 7: Begleiter ---------- */
  function begPool(level) {
    var all = NOUNS.filter(function (n) { return !n.noBeg; });
    if (level <= 1) return all.filter(function (n) { return n.core; }).concat([MANY[0]]);
    if (level <= 3) return all.filter(function (n) { return !n.hard; }).concat(MANY.slice(0, 2));
    return all.concat(MANY);
  }
  function begKey(n) { return "Begleiter: " + n.w; }
  // kann die App das Wort vorsagen? (Ton an und: aufgenommener Clip oder Stimme des Geräts)
  function canSay(w) {
    if (MM.audio.on === false) return false;
    return !!(MM.audio.hasClip && MM.audio.hasClip(w, "de-DE", 0.85)) || (typeof window !== "undefined" && "speechSynthesis" in window);
  }
  function begRound(level) {
    var n = pickFresh(begPool(level), "beg", begKey), hint = artHint(n);
    if (level <= 2) {
      return { kind: "text", word: begKey(n), prompt: "Welcher Begleiter passt?", pic: n.noPic ? null : n.pic, card: "___ " + n.w, cardBig: true,
               q: "Begleiter: " + n.w, ans: n.art, opts: ARTS, n: 3, hint: hint, done: "✓ " + n.art + " " + n.w };
    }
    var blind = level >= 4 && !n.noPic && canSay(n.w);   // nur Bild und Stimme, wie auf dem Blatt mit den Bildern
    return { kind: "type", word: begKey(n), silent: true, pic: n.noPic ? null : n.pic, bigPic: blind, card: blind ? null : low(n.w), cardBig: true, say: blind ? n.w : null,
             prompt: blind ? "Schreibe das Nomen mit dem Begleiter auf." : "Schreibe das Nomen richtig auf – mit dem Begleiter davor.",
             q: "Begleiter schreiben: " + n.w, answer: n.art + " " + n.w,
             check: function (typed) { return checkArtThen(typed, n.art, hint, function (rest) { return checkNoun(rest, n.w); }); } };
  }

  /* ---------- 8: Mehrzahl ---------- */
  function plPool(level) {
    var types = level <= 1 ? ["e", "n", "s"] : (level === 2 ? ["e", "n", "s", "ue", "er"] : (level === 3 ? ["e", "n", "s", "ue", "er", "u"] : ["e", "n", "s", "ue", "er", "u", "same", "nn"]));
    return NOUNS.filter(function (n) { return n.pl && types.indexOf(n.pt) >= 0; });
  }
  function plKey(n) { return "Mehrzahl: " + n.w; }
  // falsche Mehrzahl-Formen zum Auswählen: ohne Pünktchen, mit falschen Pünktchen, falsche Endung, unverändert
  function addUml(x) {
    var m = /^(.+?)(au|a|o|u)(.*)$/.exec(x);
    if (!m || (m[2] === "u" && /e$/.test(m[1]))) return x;   // «eu» bekommt keine Pünktchen
    return m[1] + { au: "äu", a: "ä", o: "ö", u: "ü" }[m[2]] + m[3];
  }
  function plTraps(n) {
    var w = n.w, endsE = /e$/.test(w), c = [deUml(n.pl)];
    if (n.pl === deUml(n.pl) && (n.pt === "e" || n.pt === "n")) c.push(addUml(n.pl));
    if (!/s$/.test(w)) c.push(w + "s");
    if (!endsE) c.push(w + "e");
    c.push(endsE ? w + "n" : w + "en");
    if (!endsE && !/[nrl]$/.test(w)) c.push(w + "er");
    c.push(w);
    return c.filter(function (x, i) { return x !== n.pl && c.indexOf(x) === i; });
  }
  function ein(n) { return n.art === "die" ? "eine" : "ein"; }
  function mehrRound(level) {
    var n = pickFresh(plPool(level), "pl", plKey), v = Math.random();
    var card = "1 × " + n.pic + "   " + ein(n) + " " + n.w + "\n3 × " + n.pic + n.pic + n.pic + "   viele …";
    if (level >= 4 && v < 0.2) {
      return { kind: "text", prompt: "Welcher Begleiter passt in der Mehrzahl?", card: n.art + " " + n.w + "   →   ___ " + n.pl, q: "Begleiter Mehrzahl: " + n.pl,
               ans: "die", opts: ARTS, n: 3, hint: "In der Mehrzahl ist der Begleiter bei allen Nomen gleich. Sprich laut: viele " + n.pl + " – … " + n.pl + "." };
    }
    if (level >= 5 && v < 0.45 && n.pt !== "same") {
      return { kind: "type", word: plKey(n), silent: true, prompt: "Wie heisst die Einzahl? Schreibe das Nomen.", card: "viele " + n.pl + "\n" + ein(n) + " …", pre: true,
               q: "Einzahl von: " + n.pl, answer: n.w, check: function (typed) { return checkSingular(typed, n); } };
    }
    if (level <= 2) {
      return { kind: "text", word: plKey(n), prompt: "Wie heisst die Mehrzahl?", card: card, pre: true, q: "Mehrzahl: " + n.w,
               ans: n.pl, opts: [n.pl].concat(plTraps(n)), n: 3, hint: PL_HINT[n.pt], done: "✓ die " + n.pl };
    }
    return { kind: "type", word: plKey(n), silent: true, prompt: "Schreibe das Nomen in der Mehrzahl.", card: card, pre: true, q: "Mehrzahl: " + n.w,
             answer: n.pl, check: function (typed) { return checkPlural(typed, n); } };
  }

  /* ---------- 9 + 10: zusammengesetzte Nomen ---------- */
  function compPool(level) { return COMP.filter(function (c) { return c.lv <= Math.max(level, 1) && (level >= 3 || !c.fuge); }); }
  function zusRound(level) {
    var c = pickFresh(compPool(level), "zus");
    if (level <= 1) {
      return { kind: "text", prompt: "Welches Nomen passt dazu? Zusammen wird es ein neues Nomen.", parts: [[c.pa, c.a], ["❓", "?"]], q: "Passt zu: " + c.a,
               ans: c.b, opts: [c.b].concat(c.x), n: 3,
               hint: "Probier jedes Wort aus und sprich es laut zusammen: «" + c.a + "…». Welches Wort gibt es wirklich?", done: "✓ " + c.art + " " + c.w };
    }
    if (level >= 3 && c.bild && Math.random() < 0.5) {   // wie auf dem Blatt mit den Bildern: nur zwei Bilder; die Wörter kommen erst nach einem Fehler dazu
      return { kind: "type", silent: true, prompt: "Was siehst du auf den zwei Bildern? Setze die zwei Nomen zusammen und schreibe das neue Nomen.",
               parts: [[c.pa, ""], [c.pb, ""]], reveal: [[c.pa, c.a], [c.pb, c.b]], q: "Bilder zusammensetzen: " + c.a + " + " + c.b,
               answer: c.w, check: function (typed) { return checkCompound(typed.trim(), c); } };
    }
    return { kind: "type", silent: true, prompt: "Setze die zwei Nomen zusammen. Schreibe das neue Nomen.", parts: [[c.pa, c.a], [c.pb, c.b]],
             q: "Zusammensetzen: " + c.a + " + " + c.b, answer: c.w, check: function (typed) { return checkCompound(typed.trim(), c); } };
  }
  function zus2Round(level) {
    var pool = compPool(Math.max(level, 2));
    if (level <= 3) pool = pool.filter(function (c) { return c.artA !== c.art; });   // nur wo die Regel etwas entscheidet
    var c = pickFresh(pool, "zus2"), parts = [[c.pa, c.artA + " " + c.a], [c.pb, c.artB + " " + c.b]];
    if (level >= 4) {   // wie auf dem Blatt: die Begleiter der zwei Nomen stehen nicht da, sie muss sie selber wissen
      var hintArt = COMP_ART_HINT + " Welcher Begleiter gehört zu «" + c.b + "»? Sprich es laut mit der, die und das.";
      return { kind: "type", silent: true, prompt: "Schreibe das neue Nomen mit dem Begleiter auf.", parts: [[c.pa, c.a], [c.pb, c.b]], q: "Mit Begleiter: " + c.a + " + " + c.b,
               answer: c.art + " " + c.w, check: function (typed) { return checkArtThen(typed, c.art, hintArt, function (rest) { return checkCompound(rest, c); }); } };
    }
    var r = { kind: "text", prompt: "Welcher Begleiter gehört zum neuen Nomen?", parts: parts, card: "___ " + c.w, q: "Begleiter: " + c.w,
              ans: c.art, opts: ARTS, n: 3, hint: COMP_ART_HINT, done: "✓ " + c.art + " " + c.w };
    if (level === 3) {   // danach auch aufschreiben
      r.card = null; r.done = null; r.silent = true; r.picked = "✓ " + c.art + " …"; r.then = "Richtig! Jetzt schreib das neue Nomen.";
      r.answer = c.w; r.check = function (typed) { return checkCompound(typed.trim(), c); };
    }
    return r;
  }

  function build(topic, level, probe) {
    var r;
    if (topic === "regel") r = fromPool(REGEL, "regel", level);
    else if (topic === "was") r = wasRound(level);
    else if (topic === "gross") r = grossRound(level);
    else if (topic === "finden") r = findRound(level, false, probe);
    else if (topic === "finden2") r = (!probe && level >= 3 && Math.random() < 0.35) ? fehlerRound(level) : findRound(level, true, probe);
    else if (topic === "fehler") r = fehlerRound(level);
    else if (topic === "abstrakt") r = abstraktRound(level);
    else if (topic === "begleiter") r = begRound(level);
    else if (topic === "mehrzahl") r = mehrRound(level);
    else if (topic === "zus") r = zusRound(level);
    else r = zus2Round(level);
    r.topic = topic;
    if (!r.prompt) r.prompt = r.q;
    return r;
  }

  /* ---------- Anzeige ---------- */
  function partsRow(parts, big) {
    var row = ui.el("div", { class: "nm-plus" + (big ? " big" : "") });
    parts.forEach(function (p, i) {
      if (i) row.appendChild(ui.el("span", { class: "nm-op" }, ["+"]));
      row.appendChild(ui.el("div", { class: "nm-chip" }, [ui.el("span", { class: "e" }, [p[0]]), p[1]]));
    });
    return row;
  }
  function statHooks(r, api) {
    if (!r.word) return {};
    return { onWrong: function () { if (api.attempts === 1) MM.storage.recordWord(r.word, false); },
             onOk: function () { if (api.attempts === 0) MM.storage.recordWord(r.word, true); } };
  }
  function typedStep(mount, r, api, onWrong) {
    var h = statHooks(r, api);
    if (onWrong) { var prev = h.onWrong; h.onWrong = function (res) { if (prev) prev(res); onWrong(res); }; }
    var tb = D.typeBox(mount, api, r.check, false, true, h);
    mount.appendChild(tb.button);
  }
  var MARK_HINT = {
    nomen: { none: "Tippe auf jedes Nomen. Es wird dann braun – wie mit dem Farbstift in der Schule. " + PROBE_HINT,
             both: "Noch nicht ganz: Ein braunes Wort ist kein Nomen, und mindestens ein Nomen fehlt noch. " + PROBE_HINT,
             extra: "Du hast zu viel markiert: Mindestens ein braunes Wort ist kein Nomen. " + PROBE_HINT,
             missing: "Es fehlt noch mindestens ein Nomen. Lies Wort für Wort. " + PROBE_HINT },
    fehler: { none: "Tippe auf jedes Wort, das falsch geschrieben ist. Zwei Regeln: Satzanfänge schreibt man gross. Nomen schreibt man gross – aber nur ganz vorne.",
              both: "Noch nicht ganz: Ein markiertes Wort ist richtig geschrieben, und mindestens ein Fehler fehlt noch. Denk an die zwei Regeln: Satzanfang gross, Nomen gross.",
              extra: "Du hast zu viel markiert: Mindestens ein markiertes Wort ist richtig geschrieben. Ist es ein Nomen oder ein Satzanfang?",
              missing: "Es fehlt noch mindestens ein Fehler. Schau auf den Satzanfang und auf jedes Nomen: Ist es nur ganz vorne gross geschrieben?" }
  };
  function markStep(mount, r, api) {
    var on = {}, done = false;
    var box = ui.el("div", { class: "nm-sent" + (r.shown.length > 9 ? " small" : "") });
    r.shown.forEach(function (w, i) {
      var b = ui.el("button", { class: "nm-tok", "data-i": String(i) }, [w]);
      b.addEventListener("click", function () {
        if (done) return;
        MM.audio.unlock(); MM.audio.sfx("tap");
        on[i] = !on[i];
        if (on[i]) b.classList.add("on"); else b.classList.remove("on");
      });
      box.appendChild(b);
    });
    mount.appendChild(box);
    if (r.listen) mount.appendChild(D.listenBtn(r.sentence, 0.9));
    var btn = ui.el("button", { class: "btn btn-pink nm-check" }, ["✓ Kontrollieren"]);
    btn.addEventListener("click", function () {
      if (done) return;
      MM.audio.unlock();
      var sel = [], k;
      for (k = 0; k < r.shown.length; k++) if (on[k]) sel.push(k);
      var missing = r.marks.filter(function (i) { return !on[i]; }).length;
      var extra = sel.filter(function (i) { return r.marks.indexOf(i) < 0; }).length;
      MM.ui.lastAnswer = sel.length ? sel.map(function (i) { return bare(r.shown[i]); }).join(" ") : "(nichts markiert)";
      if (!missing && !extra) {
        done = true;
        box.hidden = true; btn.hidden = true;
        // erst jetzt: so wird der Satz richtig geschrieben, die Nomen braun
        var kids = [];
        r.toks.forEach(function (t, i) { if (i) kids.push(" "); kids.push(t.noun ? ui.el("b", {}, [t.text]) : t.text); });
        mount.appendChild(ui.el("div", { class: "nm-solved" }, kids));
        api.submit(true, { recall: true });
        return;
      }
      var H = MARK_HINT[r.what];
      api.submit(false, { recall: true, hint: !sel.length ? H.none : (extra && missing ? H.both : (extra ? H.extra : H.missing)) });
    });
    mount.appendChild(btn);
  }

  function render(mount, r, api) {
    if (r.kind === "rf") {
      api.prompt("Richtig oder falsch?", true);
      mount.appendChild(ui.el("div", { class: "gram-card" }, [r.q]));
      MM.audio.speak(r.q);
    } else api.prompt(r.prompt);

    if (r.pic) mount.appendChild(ui.el("div", { class: "picword" + (r.bigPic ? " big" : "") }, [r.pic]));
    var row = null;
    if (r.parts) { row = partsRow(r.parts, !!r.reveal); mount.appendChild(row); }
    if (r.card) mount.appendChild(ui.el("div", { class: "gram-card" + (r.pre ? " pre nm-pre" : (r.cardBig ? " big" : "")) }, [r.card]));
    if (r.say) { D.say(r.say, 0.85, true); mount.appendChild(D.listenBtn(r.say)); }

    if (r.kind === "mark") { markStep(mount, r, api); return; }
    if (!r.opts) {
      // Bilder-Aufgabe: nach dem ersten Fehler stehen die zwei Wörter unter den Bildern (das ist noch nicht die Lösung)
      typedStep(mount, r, api, r.reveal ? function () {
        var full = partsRow(r.reveal, true);
        ui.clear(row); while (full.firstChild) row.appendChild(full.firstChild);
      } : null);
      return;
    }

    var holder = ui.el("div", { class: "holder words gram-holder nm-holder" });
    mount.appendChild(holder);
    var recorded = false;
    var gen = r.fixed ? function () { return r.opts; } : function () { return subset(r.ans, r.opts, r.n); };
    ui.askChoices(holder, r.ans, gen, function (ok) {
      if (r.word && !recorded && api.attempts === 0) { recorded = true; MM.storage.recordWord(r.word, ok); }
      if (!ok) { api.submit(false, { recall: true, hint: r.hint }); return; }
      if (!r.answer) {
        if (r.done) mount.appendChild(ui.el("div", { class: "artpick" }, [r.done]));
        api.submit(true, { recall: true });
        return;
      }
      // Begleiter stimmt: jetzt das Nomen aufschreiben
      ui.clear(holder); holder.hidden = true;
      if (r.picked) mount.appendChild(ui.el("div", { class: "artpick" }, [r.picked]));
      api.prompt(r.then);
      typedStep(mount, { check: r.check, word: null }, api);
    });
  }

  MM.games.nomen = {
    id: "nomen", nameKey: "g_nomen", subKey: "g_nomen_sub", emoji: "🔎", gem: "🟤", rounds: 10, lang: "de",
    // Stufe 1: erkennen und auswählen · 2: mehr Wörter, gross/klein schreiben · 3: Sätze mit drei Nomen, Mehrzahl und
    // zusammengesetzte Nomen schreiben · 4: nicht berührbare Nomen, Begleiter + Nomen nach Bild · 5: zwei Sätze, alles gemischt
    makeRound: function (level, idx) { return build(TOPICS[(idx || 0) % TOPICS.length], Math.min(Math.max(level, 1), 5), false); },
    render: render
  };
  // Probe-Prüfung: immer gleich schwer (wie Stufe 4), ohne «Nochmal hören» beim Satz
  MM.games.nomenprobe = {
    id: "nomenprobe", nameKey: "g_nomenprobe", subKey: "g_nomenprobe_sub", emoji: "📝", gem: "🟤", rounds: 12, lang: "de",
    makeRound: function (level, idx) { return build(PROBE[(idx || 0) % PROBE.length], 4, true); },
    render: render
  };

  // für den automatischen Test und für tools/voice_texts.js
  MM.nomen = { TOPICS: TOPICS, PROBE: PROBE, NOUNS: NOUNS, MANY: MANY, COMP: COMP, GROUPS: GROUPS, VERBS: VERBS, ADJS: ADJS, ABS3: ABS3,
               SENTENCES: allSentences(), REGEL: REGEL, artHint: artHint, PL_HINT: PL_HINT, plTraps: plTraps,
               checkPlural: checkPlural, checkCompound: checkCompound, checkArtThen: checkArtThen, checkNoun: checkNoun, checkCase: checkCase };
})();
