/* ===== Gioco: Wald-Forscher — NMG-Prüfung «Wald» (SIS, Herr Beric, venerdì 20.11.2026) =====
   Avviso della scuola: "Prüfungsrelevant sind sämtliche Inhalte aus der NMG-Mappe"; formati: multiple choice,
   risposte brevi, Zuordnung, immagini da etichettare. Lernziele → un tema per round (10 round, ordine fisso):
     kette   Nahrungskette Pflanze → Raupe → Vogel → Fuchs            (foglio "Die Nahrungskette")
     jahr    Wald nelle 4 stagioni, come si adattano piante e animali  (foglio "Jahreszeiten im Wald")
     laub    Laubbaum / Nadelbaum: tabella + 12 alberi svizzeri        (foglio "Laubbaum oder Nadelbaum")
     stock   Stockwerke des Waldes e chi ci abita                      (foglio NON fotografato: nomi standard)
     baum    Teile eines Baumes (disegno da etichettare)               (foglio NON fotografato)
     ameise  Entwicklung der Waldameise: Ei → Larve → Puppe → Ameise   (foglio NON fotografato)
     fakten  fatti sugli animali (Tierdomino)                          (foglio NON fotografato: fatti generali)
     regeln  Verhaltensregeln im Wald                                  (nessun foglio, dice l'avviso)
     tiere   riconoscere gli animali del bosco
     papier  "Vom Baum zum Papier" + richtig/falsch                    (foglio fotografato)
   Sempre in tedesco (game.lang = "de"), grafia svizzera (ss, niente ß).
   Regola: se sbaglia non si mostra mai la risposta, solo il suggerimento; le scelte vengono rimescolate.
   Tipi di round: text (scelte) · rf (richtig/falsch) · order (costruire la sequenza un passo alla volta,
   suggerimento diverso per ogni passo) · label (albero SVG con "?" sulla parte) · pic (emoji grande). */
(function () {
  var ui = MM.ui;
  function pick(a) { return a[ui.randInt(0, a.length - 1)]; }
  var TOPICS = ["kette", "jahr", "laub", "stock", "baum", "ameise", "fakten", "regeln", "tiere", "papier"];

  // domanda a scelte
  function T(lv, q, ans, wrong, hint, extra) {
    return { lv: lv, f: function () {
      var r = { kind: "text", q: q, ans: ans, opts: [ans].concat(wrong), hint: hint };
      if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
      return r;
    } };
  }
  // richtig oder falsch (come sui fogli)
  function RF(lv, statement, right, hint) {
    return { lv: lv, f: function () {
      return { kind: "rf", q: statement, ans: right ? "richtig" : "falsch", opts: ["richtig", "falsch"], hint: hint };
    } };
  }
  // sequenza da costruire: hints[k] = aiuto per trovare items[k]
  function ORD(lv, q, items, hints) {
    return { lv: lv, f: function () { return { kind: "order", q: q, items: items, hints: hints, hint: hints[0] }; } };
  }

  /* ---------- 0: Nahrungskette ---------- */
  var KETTE = [
    ORD(1, "Baue die Nahrungskette. Wer kommt zuerst?", ["🌱 Pflanze", "🐛 Raupe", "🐦 Vogel", "🦊 Fuchs"], [
      "Am Anfang steht etwas, das kein Tier frisst. Es braucht nur Wasser und Sonnenlicht.",
      "Wer knabbert an den grünen Blättern? Es ist klein und kriecht.",
      "Wer pickt kleine Krabbeltiere auf und füttert damit seine Jungen im Nest?"]),
    T(1, "Wer frisst die Raupe?", "der Vogel", ["der Fuchs", "die Pflanze", "der Regenwurm"], "Es hat Flügel und einen Schnabel."),
    T(1, "Was frisst die Raupe?", "die Pflanze", ["den Vogel", "den Fuchs", "kleine Steine"], "Raupen knabbern an etwas Grünem."),
    T(1, "Wer frisst den Vogel?", "der Fuchs", ["die Raupe", "die Pflanze", "der Schmetterling"], "Es ist das letzte Tier in der Kette. Es hat rotes Fell und einen buschigen Schwanz."),
    T(1, "Was braucht die Pflanze zum Wachsen?", "Wasser und Sonnenlicht", ["Raupen und Vögel", "Schnee und Eis", "Zapfen und Nüsse"],
      "Pflanzen fressen keine Tiere. Was kommt vom Himmel: einmal nass, einmal hell und warm?"),
    T(2, "Womit beginnt die Nahrungskette?", "mit der Pflanze", ["mit dem Fuchs", "mit dem Vogel", "mit der Raupe"], "Am Anfang steht jemand, der kein anderes Lebewesen frisst."),
    T(2, "Wer steht am Ende der Nahrungskette?", "der Fuchs", ["die Raupe", "die Pflanze", "der Vogel"], "Am Ende steht das Tier, das auf deinem Blatt von keinem anderen gefressen wird."),
    T(2, "Was fehlt?  Pflanze → ? → Vogel → Fuchs", "Raupe", ["Hirsch", "Eule", "Wildschwein"], "Es ist klein, kriecht und frisst Blätter. Später wird es ein Schmetterling."),
    T(2, "Was fehlt?  Pflanze → Raupe → ? → Fuchs", "Vogel", ["Hirsch", "Regenwurm", "Schnecke"], "Wer frisst Raupen und wird selbst vom Fuchs gejagt? Es kann fliegen."),
    T(3, "Was passiert, wenn es keine Pflanzen mehr gibt?", "Die Raupen finden kein Futter.", ["Der Fuchs frisst dann Gras.", "Die Vögel werden grösser.", "Nichts passiert."],
      "Denk an die Kette: Wer braucht die Pflanzen zum Fressen? Und wer braucht dann dieses Tier?")
  ];

  /* ---------- 1: Jahreszeiten ---------- */
  var ZEITEN = ["im Frühling", "im Sommer", "im Herbst", "im Winter"];
  function Z(lv, q, i, hint) { return T(lv, q, ZEITEN[i], ZEITEN.filter(function (z, j) { return j !== i; }), hint); }
  var JAHR = [
    ORD(1, "Ordne die Jahreszeiten. Beginne dort, wo es wieder wärmer wird.", ["🌱 Frühling", "☀️ Sommer", "🍂 Herbst", "❄️ Winter"], [
      "Nach der kalten Zeit wird es wieder wärmer. Neue Blätter wachsen.",
      "Jetzt ist es am wärmsten. Die Bäume sind ganz grün.",
      "Jetzt werden die Blätter bunt und fallen ab."]),
    Z(1, "Neue Blätter wachsen und Vögel bauen Nester. Wann ist das?", 0, "Nach der kalten Zeit wird es wieder wärmer. Alles fängt neu an."),
    Z(1, "Die Bäume haben viele grüne Blätter. Wann ist das?", 1, "Es ist die wärmste Zeit im Jahr."),
    Z(1, "Bunte Blätter fallen von vielen Bäumen. Wann ist das?", 2, "Die Blätter werden gelb, rot und braun. Bald kommt die kalte Zeit."),
    Z(1, "Viele Laubbäume sind kahl; es ist oft kalt. Wann ist das?", 3, "Kahl heisst: ohne Blätter. Manchmal liegt Schnee."),
    RF(1, "Im Frühling wachsen an vielen Laubbäumen neue Blätter.", true, "Denk an die Knospen: Wann gehen sie auf?"),
    RF(1, "Eichhörnchen verstecken manchmal Nüsse als Vorrat.", true, "Was frisst das Eichhörnchen, wenn im Winter nichts mehr wächst?"),
    RF(2, "Alle Bäume verlieren im Herbst Blätter oder Nadeln.", false, "Achte auf das Wort «alle». Wie sieht eine Fichte im Winter aus?"),
    RF(2, "Alle Waldtiere halten im Winter Winterschlaf.", false, "Achte auf das Wort «alle». Siehst du im Schnee manchmal Spuren von Reh oder Fuchs?"),
    T(1, "Was machen Tiere wie der Igel oder die Fledermaus im Winter?", "Sie halten Winterschlaf.", ["Sie fliegen in den Süden.", "Sie bauen ein Nest für Eier.", "Sie sammeln bunte Blätter."],
      "Sie suchen ein geschütztes Versteck und bleiben dort viele Wochen ganz ruhig."),
    T(1, "Welche Art von Bäumen behält im Winter ihre Blätter?", "Nadelbäume", ["Laubbäume", "Apfelbäume", "gar keine"], "Ihre Blätter sind dünn und spitz. Sie bleiben meist grün."),
    T(2, "Warum ist es gut, dass die Blätter zu Boden fallen?", "Sie werden Nahrung für den Waldboden.", ["Dann ist der Baum leichter.", "Dann können die Vögel besser fliegen.", "Damit der Wald bunter aussieht."],
      "Regenwürmer und kleine Tiere fressen das alte Laub. Was entsteht daraus für die Pflanzen?"),
    T(3, "Wie bereitet sich das Eichhörnchen auf den Winter vor?", "Es versteckt Nüsse als Vorrat.", ["Es fliegt in den Süden.", "Es wirft sein Fell ab.", "Es schläft den ganzen Sommer."],
      "Im Winter wächst nichts. Woher bekommt es dann sein Futter?"),
    T(3, "Warum werfen Laubbäume im Herbst ihre Blätter ab?", "So sparen sie im Winter Wasser und Kraft.", ["Weil die Blätter zu schwer sind.", "Weil die Vögel sie abreissen.", "Damit sie schneller wachsen."],
      "Im Winter ist der Boden oft gefroren. Der Baum bekommt dann kaum etwas zu trinken."),
    T(3, "Fuchs und Reh halten keinen Winterschlaf. Was hilft ihnen gegen die Kälte?", "ein dickes Winterfell", ["bunte Blätter", "ein Nest im Baum", "lange Ohren"],
      "Was ziehst du an, damit du nicht frierst? Bei den Tieren wächst es von selbst."),
    T(3, "Was machen viele Vögel im Herbst?", "Sie fliegen in den warmen Süden.", ["Sie halten Winterschlaf.", "Sie werfen ihre Federn ab.", "Sie verstecken Nüsse."],
      "Man nennt sie Zugvögel. Im Winter finden sie hier zu wenig Insekten.")
  ];

  /* ---------- 2: Laubbaum oder Nadelbaum ---------- */
  var LAUB = ["Birke", "Ahorn", "Eiche", "Buche", "Esche", "Ulme", "Erle", "Kastanie", "Pappel"];
  var NADEL = ["Fichte", "Kiefer", "Lärche"];
  var LN = ["Laubbaum", "Nadelbaum"];
  var HINT_SORT = "Auf deinem Blatt haben nur drei Bäume Nadeln. Die anderen neun haben breite Blätter. Gehört dieser zu den drei?";
  var HINT_LN = "Merksatz: breite Blätter oder dünne Nadeln? Stell dir beide Bäume im Winter vor.";
  function LNQ(lv, q, isLaub) { return T(lv, q, LN[isLaub ? 0 : 1], [LN[isLaub ? 1 : 0]], HINT_LN); }
  var LAUBQ = [
    { lv: 1, f: function () {
      var isN = Math.random() < 0.45, w = pick(isN ? NADEL : LAUB);
      return { kind: "text", card: w, q: "«" + w + "» ist ein …", ans: LN[isN ? 1 : 0], opts: LN, hint: HINT_SORT };
    } },
    { lv: 2, f: function () {
      if (Math.random() < 0.5) {
        var n = pick(NADEL);
        return { kind: "text", q: "Welcher Baum ist ein Nadelbaum?", ans: n, opts: [n].concat(ui.shuffle(LAUB).slice(0, 3)), hint: HINT_SORT };
      }
      var l = pick(LAUB);
      return { kind: "text", q: "Welcher Baum ist ein Laubbaum?", ans: l, opts: [l].concat(NADEL), hint: HINT_SORT };
    } },
    LNQ(1, "Breite, flache Blätter hat der …", true),
    LNQ(1, "Im Herbst werden die Blätter bunt und fallen ab. Das ist ein …", true),
    LNQ(1, "Er bleibt im Winter meist grün. Das ist ein …", false),
    LNQ(1, "Im Winter ist er kahl. Das ist ein …", true),
    LNQ(1, "Seine Form ist spitz wie ein Dreieck. Das ist ein …", false),
    LNQ(1, "Er hat eine runde, buschige Krone. Das ist ein …", true),
    LNQ(1, "Seine Früchte sind Zapfen. Das ist ein …", false),
    LNQ(1, "Eicheln, Nüsse und Kastanien wachsen an einem …", true),
    T(2, "Welche Früchte hat ein Nadelbaum?", "Zapfen", ["Eicheln", "Kastanien", "Nüsse"], "Sie sind braun, hart und haben Schuppen. Oft liegen sie unter Tannen am Boden."),
    T(2, "Welche Form hat ein Nadelbaum?", "spitz wie ein Dreieck", ["rund und buschig", "flach wie ein Tisch", "eckig wie ein Würfel"], "Denk an einen Weihnachtsbaum."),
    T(2, "Wie sieht ein Laubbaum im Winter aus?", "kahl – ohne Blätter", ["grün, mit Nadeln", "bunt", "voller Blüten"], "Im Herbst sind alle Blätter abgefallen. Was bleibt übrig?"),
    T(2, "Wie sind die Blätter vom Laubbaum?", "breit und flach", ["dünn und spitz", "rund wie eine Kugel", "hart wie Stein"], "Denk an ein Ahornblatt in deiner Hand."),
    T(2, "Wie sind die Blätter vom Nadelbaum?", "dünn und spitz", ["breit und flach", "weich wie Watte", "rund wie ein Ball"], "Sie pieksen ein bisschen, wenn du sie anfasst.")
  ];

  /* ---------- 3: Stockwerke des Waldes ---------- */
  var LAYERS = ["Wurzelschicht", "Moosschicht", "Krautschicht", "Strauchschicht", "Baumschicht"];
  var WHO = [
    ["🪱", "den Regenwurm", 0, "Er lebt unter der Erde, im Dunkeln."],
    ["🐾", "den Maulwurf", 0, "Er gräbt Gänge unter der Erde."],
    ["🐜", "die Ameise", 1, "Sie krabbelt direkt auf dem Waldboden, zwischen altem Laub."],
    ["🐌", "die Schnecke", 1, "Sie kriecht langsam direkt auf dem feuchten Waldboden."],
    ["🍄", "den Pilz", 1, "Er wächst direkt auf dem Waldboden."],
    ["🌿", "den Farn", 2, "Er wächst ein Stück in die Höhe, hat aber kein Holz. Etwa so hoch wie deine Knie."],
    ["🌼", "die Blumen und Gräser", 2, "Sie wachsen ein Stück in die Höhe, haben aber kein Holz. Etwa so hoch wie deine Knie."],
    ["🌰", "den Haselstrauch", 3, "Das ist ein Busch: grösser als ein Kind, aber kleiner als ein Baum."],
    ["🫐", "die Brombeeren", 3, "Sie wachsen an einem Busch: grösser als ein Kind, aber kleiner als ein Baum."],
    ["🐿️", "das Eichhörnchen", 4, "Es turnt ganz hoch oben in den Kronen."],
    ["🦉", "die Eule", 4, "Sie sitzt ganz hoch oben auf einem Ast."],
    ["🐦", "den Specht", 4, "Er klopft ganz hoch oben am Stamm."]
  ];
  function layerQ(lv, q, i, hint) { return T(lv, q, LAYERS[i], LAYERS.filter(function (x, j) { return j !== i; }), hint); }
  var STOCK = [
    ORD(1, "Baue den Wald von unten nach oben.", ["🪱 Wurzelschicht", "🍄 Moosschicht", "🌼 Krautschicht", "🌿 Strauchschicht", "🌳 Baumschicht"], [
      "Ganz unten, unter der Erde: Wie heisst der Teil vom Baum, der dort wächst?",
      "Direkt auf dem Boden wächst etwas Weiches, Grünes wie ein Teppich.",
      "Jetzt kommen Blumen, Gräser und Farne. Sie sind noch niedrig – etwa so hoch wie deine Knie.",
      "Jetzt kommen die Büsche, zum Beispiel mit Haselnüssen oder Brombeeren."]),
    { lv: 1, f: function () {
      var w = pick(WHO);
      return { kind: "text", pic: w[0], q: "In welchem Stockwerk findest du " + w[1] + "?", ans: LAYERS[w[2]],
               opts: [LAYERS[w[2]]].concat(LAYERS.filter(function (x, j) { return j !== w[2]; })), hint: w[3] };
    } },
    layerQ(2, "Welches Stockwerk ist ganz oben?", 4, "Dort sind die Kronen mit den Ästen und Blättern."),
    layerQ(2, "Welches Stockwerk ist unter der Erde?", 0, "Dort halten sich die Bäume fest und trinken Wasser."),
    layerQ(2, "Welches Stockwerk liegt zwischen Krautschicht und Baumschicht?", 3, "Dort wachsen die Büsche."),
    layerQ(2, "Welches Stockwerk liegt direkt auf dem Boden?", 1, "Dort wächst ein weicher grüner Teppich, und dort stehen die Pilze."),
    T(2, "Wer wohnt in der Baumschicht?", "der Specht", ["der Regenwurm", "die Schnecke", "der Maulwurf"], "Wer kann fliegen oder klettert bis ganz hinauf?"),
    T(2, "Wer wohnt in der Wurzelschicht?", "der Regenwurm", ["die Eule", "das Eichhörnchen", "der Specht"], "Wer lebt unter der Erde und kann nicht fliegen?"),
    T(3, "Wie viele Stockwerke hat der Wald?", "5", ["2", "3", "10"], "Zähl sie von unten nach oben an deinen Fingern: unter der Erde, am Boden, kniehoch, Büsche, Kronen.")
  ];

  /* ---------- 4: Teile eines Baumes ---------- */
  var PARTS = ["Wurzeln", "Stamm", "Rinde", "Äste", "Zweige", "Blätter", "Krone"];
  var PART_HINT = {
    "Wurzeln": "Diesen Teil siehst du fast nie. Er ist unter der Erde.",
    "Stamm": "Du kannst ihn umarmen. Er steht zwischen dem Boden und den Ästen.",
    "Rinde": "Du spürst sie, wenn du einen Baum anfasst: Sie ist rau.",
    "Äste": "Sie sind wie die Arme vom Baum.",
    "Zweige": "Sie sind wie die Finger vom Baum.",
    "Blätter": "Im Herbst werden sie bunt und fallen ab.",
    "Krone": "Auch ein König trägt eine – ganz oben."
  };
  function partQ(lv, q, p) { return T(lv, q, p, PARTS.filter(function (x) { return x !== p; }), PART_HINT[p]); }
  // parti del disegno: nome, punto indicato, posizione del "?"
  var LABELS = {
    wurzeln: ["Wurzeln", [72, 212], [24, 232], "Diesen Teil siehst du fast nie. Er ist unter der Erde."],
    stamm: ["Stamm", [120, 150], [196, 152], "Du kannst ihn umarmen. Er steht zwischen dem Boden und der Krone."],
    ast: ["Ast", [95, 91], [26, 128], "Er ist dick und wächst direkt aus dem Stamm. Wie ein Arm vom Baum."],
    zweig: ["Zweig", [52, 59], [20, 30], "Er ist dünn und wächst am Ende von einem dicken Arm. Wie ein Finger vom Baum."],
    blatt: ["Blatt", [198, 50], [226, 20], "Es ist grün und flach. Im Herbst wird es bunt und fällt ab."],
    krone: ["Krone", [204, 96], [226, 128], "Alles zusammen, was oben am Baum ist. Auch ein König trägt eine."]
  };
  var LABEL_NAMES = Object.keys(LABELS).map(function (k) { return LABELS[k][0]; });
  var BAUM = [
    { lv: 1, f: function () {
      var k = pick(Object.keys(LABELS)), L = LABELS[k];
      return { kind: "label", part: k, q: "Wie heisst dieser Teil vom Baum?", ans: L[0],
               opts: [L[0]].concat(LABEL_NAMES.filter(function (x) { return x !== L[0]; })), hint: L[3] };
    } },
    partQ(1, "Sie halten den Baum im Boden fest und saugen Wasser auf.", "Wurzeln"),
    partQ(1, "Er ist dick, aus Holz und trägt alles, was oben ist.", "Stamm"),
    partQ(1, "Sie sind grün und fangen das Sonnenlicht ein.", "Blätter"),
    partQ(2, "Sie ist die Haut vom Baum und schützt ihn.", "Rinde"),
    partQ(2, "Äste, Zweige und Blätter zusammen heissen …", "Krone"),
    partQ(2, "Sie wachsen aus dem Stamm und sind dick.", "Äste"),
    partQ(2, "Sie sind dünn und wachsen an den Ästen.", "Zweige"),
    ORD(2, "Das Wasser steigt im Baum nach oben. Wo ist es zuerst?", ["Wurzeln", "Stamm", "Ast", "Zweig", "Blatt"], [
      "Das Wasser kommt aus dem Boden. Welcher Teil ist unter der Erde?",
      "Jetzt steigt das Wasser im dicken Holz nach oben.",
      "Vom dicken Holz geht es in einen Arm vom Baum.",
      "Vom Arm geht es in einen dünnen Finger vom Baum."])
  ];

  /* ---------- 5: Entwicklung der Waldameise ---------- */
  var AMEISE = [
    ORD(1, "Wie wächst die Waldameise? Was kommt zuerst?", ["🥚 Ei", "🐛 Larve", "🫘 Puppe", "🐜 Ameise"], [
      "Alles beginnt ganz klein, rund und weiss. Die Königin legt es.",
      "Was schlüpft aus dem Ei? Es sieht aus wie ein kleiner weisser Wurm und hat immer Hunger.",
      "Jetzt spinnt sie sich ein und ruht. Innen verwandelt sie sich."]),
    T(1, "Was schlüpft aus dem Ei der Ameise?", "die Larve", ["die Puppe", "die fertige Ameise", "die Königin"], "Es sieht aus wie ein kleiner weisser Wurm und wird gefüttert."),
    T(1, "Was wird aus der Larve?", "die Puppe", ["das Ei", "die Raupe", "der Käfer"], "Sie spinnt sich ein und bewegt sich nicht mehr. Wie heisst diese Ruhezeit?"),
    T(1, "Was schlüpft aus der Puppe?", "die fertige Ameise", ["die Larve", "das Ei", "ein Schmetterling"], "Die Verwandlung ist jetzt zu Ende. Das Tier hat sechs Beine."),
    T(2, "Was fehlt?  Ei → ? → Puppe → Ameise", "Larve", ["Raupe", "Königin", "Käfer"], "Sie schlüpft aus dem Ei und sieht aus wie ein kleiner weisser Wurm."),
    T(2, "Was fehlt?  Ei → Larve → ? → Ameise", "Puppe", ["Raupe", "Kobel", "Kitz"], "Hier ruht das Tier und verwandelt sich. Das Wort klingt wie ein Spielzeug."),
    T(2, "Womit beginnt das Leben einer Ameise?", "mit dem Ei", ["mit der Puppe", "mit der Larve", "mit dem Ameisenhaufen"], "Es ist winzig, weiss und rund."),
    T(3, "Wer legt die Eier im Ameisenhaufen?", "die Königin", ["die Larve", "die Arbeiterin", "die Puppe"], "Sie ist die grösste Ameise im Haufen und trägt einen Namen wie im Märchen."),
    T(3, "Wie viele Beine hat eine Ameise?", "6", ["4", "8", "10"], "Die Ameise ist ein Insekt. Alle Insekten haben gleich viele Beine: drei auf jeder Seite.")
  ];

  /* ---------- 6: Fakten über Waldbewohner ---------- */
  var FAKTEN = [
    T(1, "Wie heisst die Wohnung vom Fuchs?", "Bau", ["Nest", "Kobel", "Stall"], "Er gräbt sie unter der Erde. Das Wort ist ganz kurz."),
    T(1, "Wie heisst das Nest vom Eichhörnchen?", "Kobel", ["Bau", "Stall", "Haufen"], "Es ist eine Kugel aus Zweigen, hoch oben im Baum. Das Wort beginnt mit K."),
    T(1, "Welches Tier klopft Löcher in Bäume?", "der Specht", ["die Eule", "der Igel", "das Reh"], "Ein Vogel mit starkem Schnabel. Man hört ihn im Wald: tock, tock, tock."),
    T(1, "Welches Tier hat Stacheln und rollt sich zu einer Kugel?", "der Igel", ["der Fuchs", "der Hase", "die Maus"], "Es ist klein, schnüffelt nachts durchs Laub und hält Winterschlaf."),
    T(1, "Welches Tier jagt in der Nacht und kann den Kopf weit drehen?", "die Eule", ["der Specht", "das Eichhörnchen", "der Hirsch"], "Ein Vogel mit grossen Augen. Er fliegt ganz leise."),
    T(2, "Welches Tier schläft am Tag kopfüber?", "die Fledermaus", ["die Eule", "der Igel", "der Dachs"], "Es kann fliegen, ist aber kein Vogel."),
    T(2, "Welches Tier trägt ein Geweih?", "der Hirsch", ["der Fuchs", "das Wildschwein", "der Dachs"], "Es ist gross und stolz. Das Geweih wächst jedes Jahr neu."),
    T(2, "Welches Tier wühlt mit der Schnauze im Waldboden?", "das Wildschwein", ["das Reh", "die Eule", "das Eichhörnchen"], "Es ist kräftig, hat borstiges Fell und grunzt."),
    T(2, "Wie heissen die Jungen vom Wildschwein?", "Frischlinge", ["Kitze", "Welpen", "Küken"], "Sie haben helle Streifen. Das Wort beginnt wie «frisch»."),
    T(2, "Wie heisst das Junge vom Reh?", "Kitz", ["Frischling", "Fohlen", "Kalb"], "Es hat weisse Flecken auf dem Rücken und liegt still im Gras. Das Wort ist kurz und beginnt mit K."),
    T(2, "Was frisst das Eichhörnchen gern?", "Nüsse und Samen", ["Mäuse", "Gras", "Fische"], "Es versteckt sein Futter im Herbst als Vorrat."),
    T(3, "Welches Tier hat ein schwarz-weiss gestreiftes Gesicht und lebt im Bau?", "der Dachs", ["der Fuchs", "der Igel", "der Hase"], "Es ist kräftig, hat kurze Beine und gräbt sehr gut. Es ist nachts unterwegs."),
    T(3, "Wo wohnen die Waldameisen?", "in einem Ameisenhaufen", ["in einem Kobel", "in einem Vogelnest", "in einer Baumhöhle"], "Sie tragen viele Nadeln und kleine Zweige zu einem Hügel zusammen."),
    T(3, "Was frisst der Fuchs?", "Mäuse, Vögel und Beeren", ["nur Gras", "nur Nüsse", "Baumrinde"], "Er ist ein Jäger, aber er nascht auch gern etwas Süsses vom Strauch.")
  ];

  /* ---------- 7: Verhaltensregeln im Wald ---------- */
  var GOOD = ["Ich nehme meinen Abfall wieder mit.", "Ich bin leise.", "Ich bleibe auf dem Weg.", "Ich lasse die Tiere in Ruhe.",
              "Ich lasse Pflanzen und Pilze stehen.", "Feuer gibt es nur an der Feuerstelle – mit Erwachsenen."];
  var BAD = ["Ich werfe Abfall auf den Boden.", "Ich schreie laut herum.", "Ich breche Äste von den Bäumen ab.", "Ich fasse junge Tiere an.",
             "Ich esse Beeren und Pilze, die ich nicht kenne.", "Ich mache überall ein Feuer.", "Ich reisse Blumen und Moos aus.",
             "Ich renne den Tieren nach.", "Ich ritze meinen Namen in die Rinde."];
  var REGELN = [
    { lv: 1, f: function () {
      var g = pick(GOOD);
      return { kind: "text", q: "Was ist im Wald richtig?", ans: g, opts: [g].concat(ui.shuffle(BAD).slice(0, 3)),
               hint: "Der Wald ist das Zuhause der Tiere und Pflanzen. Wir sind dort zu Gast. Was tut ein guter Gast?" };
    } },
    { lv: 2, f: function () {
      var b = pick(BAD);
      return { kind: "text", q: "Was darfst du im Wald NICHT tun?", ans: b, opts: [b].concat(ui.shuffle(GOOD).slice(0, 3)),
               hint: "Was stört die Tiere, macht Pflanzen kaputt oder ist gefährlich?" };
    } },
    RF(1, "Im Wald darf ich Äste von den Bäumen abbrechen.", false, "Der Baum lebt. Ein Ast ist für ihn wie ein Arm."),
    RF(1, "Meinen Abfall nehme ich wieder mit nach Hause.", true, "Würde der Abfall im Wald einem Tier gut tun?"),
    RF(1, "Im Wald darf ich so laut schreien, wie ich will.", false, "Wer wohnt im Wald und hat sehr gute Ohren?"),
    RF(2, "Hunde gehören im Wald an die Leine.", true, "Was könnte ein frei laufender Hund mit einem Reh machen?"),
    T(2, "Warum sind wir im Wald leise?", "Damit die Tiere nicht erschrecken.", ["Damit die Bäume schlafen können.", "Weil es sonst regnet.", "Damit die Pilze wachsen."],
      "Wer wohnt im Wald und hat sehr gute Ohren?"),
    T(2, "Warum nehmen wir den Abfall mit?", "Tiere können sich daran verletzen oder krank werden.", ["Weil er zu schwer für den Boden ist.", "Damit die Bäume ihn nicht fressen.", "Weil er sonst friert."],
      "Stell dir vor, ein Igel findet eine Dose oder ein Stück Plastik."),
    T(2, "Warum essen wir keine Beeren und Pilze, die wir nicht kennen?", "Sie können giftig sein.", ["Sie gehören dem Fuchs.", "Sie schmecken zu süss.", "Sie sind zu klein."],
      "Manche sehen lecker aus, machen aber sehr krank."),
    T(3, "Warum fassen wir junge Tiere nicht an?", "Die Mutter nimmt sie dann vielleicht nicht mehr an.", ["Weil sie kalt sind.", "Weil sie dann schneller wachsen.", "Weil sie sonst wegfliegen."],
      "Das Junge riecht dann nach Mensch. Wer kommt zurück und schnuppert daran?"),
    T(3, "Warum bleiben wir auf den Wegen?", "Damit wir keine Pflanzen zertreten und keine Tiere stören.", ["Weil das Gras daneben nass ist.", "Damit die Schuhe sauber bleiben.", "Weil der Wald sonst kleiner wird."],
      "Neben dem Weg wachsen kleine Pflanzen, und Tiere verstecken sich dort.")
  ];

  /* ---------- 8: Tiere des Waldes ---------- */
  var ANIMALS = [
    ["🦊", "Fuchs", "Rotes Fell, buschiger Schwanz, lebt im Bau."], ["🐿️", "Eichhörnchen", "Es klettert flink und sammelt Nüsse."],
    ["🦔", "Igel", "Es hat Stacheln und rollt sich zu einer Kugel."], ["🦌", "Hirsch", "Es ist gross und trägt ein Geweih."],
    ["🐗", "Wildschwein", "Es grunzt und wühlt im Boden."], ["🦉", "Eule", "Ein Vogel der Nacht mit grossen Augen."],
    ["🦇", "Fledermaus", "Es fliegt in der Nacht und schläft kopfüber."], ["🐜", "Ameise", "Winzig, sechs Beine, lebt mit vielen anderen in einem Haufen."],
    ["🦡", "Dachs", "Schwarz-weiss gestreiftes Gesicht, kurze Beine."], ["🐇", "Hase", "Lange Ohren, hoppelt schnell davon."],
    ["🐌", "Schnecke", "Sie trägt ihr Haus auf dem Rücken."], ["🐛", "Raupe", "Sie frisst Blätter und wird später ein Schmetterling."],
    ["🕷️", "Spinne", "Acht Beine, baut ein Netz."], ["🐭", "Maus", "Klein, grau, mit langem dünnem Schwanz."],
    ["🪱", "Regenwurm", "Lang, rosa, lebt in der Erde."], ["🐸", "Frosch", "Grün, hüpft und quakt."]
  ];
  var FREMD = [["🐧", "Pinguin"], ["🦁", "Löwe"], ["🐬", "Delfin"], ["🐫", "Kamel"], ["🦓", "Zebra"], ["🐘", "Elefant"], ["🦈", "Hai"]];
  function others(a, n) { return ui.shuffle(ANIMALS.filter(function (x) { return x !== a; })).slice(0, n); }
  var TIERE = [
    { lv: 1, f: function () {
      var a = pick(ANIMALS);
      return { kind: "text", pic: a[0], q: "Welches Waldtier ist das?", ans: a[1], opts: [a[1]].concat(others(a, 3).map(function (x) { return x[1]; })),
               hint: "Schau genau hin: Fell, Federn oder Stacheln? Wie viele Beine? Wie gross ist es?" };
    } },
    { lv: 2, f: function () {
      var a = pick(ANIMALS);
      return { kind: "pic", q: "Tippe auf das Bild: " + a[1], ans: a[0], opts: [a[0]].concat(others(a, 3).map(function (x) { return x[0]; })), hint: a[2] };
    } },
    { lv: 2, f: function () {
      var f = pick(FREMD), lab = f[0] + " " + f[1];
      return { kind: "text", q: "Welches Tier lebt NICHT bei uns im Wald?", ans: lab, opts: [lab].concat(others(null, 3).map(function (x) { return x[0] + " " + x[1]; })),
               hint: "Drei von diesen Tieren kannst du bei uns im Wald treffen. Eines lebt weit weg – im Meer, im Eis oder in einem heissen Land." };
    } },
    { lv: 3, f: function () {
      var ins = pick(["Ameise", "Käfer", "Schmetterling"]);
      return { kind: "text", q: "Welches Tier ist ein Insekt?", ans: ins, opts: [ins, "Spinne", "Schnecke", "Regenwurm"],
               hint: "Insekten haben genau sechs Beine. Zähl im Kopf nach." };
    } },
    { lv: 3, f: function () {
      var v = pick(["Specht", "Eule", "Kuckuck"]);
      return { kind: "text", q: "Welches Tier ist ein Vogel?", ans: v, opts: [v, "Fledermaus", "Eichhörnchen", "Schmetterling"],
               hint: "Nicht alles, was fliegt oder klettert, ist ein Vogel. Wer hat Federn und einen Schnabel?" };
    } }
  ];

  /* ---------- 9: Vom Baum zum Papier ---------- */
  var PAPIER = [
    ORD(1, "Vom Baum zum Papier: Was kommt zuerst?", ["🌳 Ein Baum wird gesucht.", "🪚 Der Baum wird gefällt und getrocknet.",
      "🥣 Aus Holzfasern und Wasser wird Papierbrei.", "🧺 Das Papier wird getrocknet.", "📄 Das Papier wird in Stücke geschnitten."], [
      "Was braucht man als Erstes, bevor man sägen kann?",
      "Der Baum ist gefunden. Was macht der Waldarbeiter jetzt mit der Säge?",
      "Jetzt wird das Holz ganz klein gemacht und mit Wasser gemischt.",
      "Der Brei ist nass. Was muss damit passieren, bevor man darauf schreiben kann?"]),
    RF(1, "Papier wächst an Bäumen.", false, "Hast du schon einmal ein Blatt Papier an einem Ast hängen sehen? Oder wird es gemacht?"),
    RF(1, "Papier wird aus Bäumen hergestellt.", true, "Woher kommen die Holzfasern im Papierbrei?"),
    RF(1, "Papier kann man wiederverwenden.", true, "Was passiert mit dem Altpapier, das wir sammeln?"),
    RF(1, "Für Papier braucht man Wasser.", true, "Womit werden die Holzfasern zu Brei gemischt?"),
    RF(1, "Wir brauchen Bäume für Sauerstoff.", true, "Was brauchen wir zum Atmen? Und wer macht die frische Luft?"),
    RF(1, "Papier kann man nur bei Nacht erstellen.", false, "Arbeitet eine Papierfabrik nur, wenn es dunkel ist?"),
    RF(1, "Das erste Papier hiess Papyrus.", true, "Hör genau hin: Welches Wort klingt fast wie «Papier»?"),
    T(2, "Woraus wird Papierbrei gemacht?", "aus Holzfasern und Wasser", ["aus Blättern und Sand", "aus Steinen und Milch", "aus Nadeln und Schnee"],
      "Das Holz vom Baum wird ganz klein gemacht. Und was macht es zu Brei?"),
    T(2, "Wie hiess das erste Papier?", "Papyrus", ["Papagei", "Paprika", "Pappel"], "Es klingt fast wie «Papier» und hört mit -us auf."),
    T(3, "Was können wir tun, damit weniger Bäume gefällt werden?", "Altpapier sammeln und wiederverwenden", ["mehr Papier wegwerfen", "jedes Blatt nur auf einer Seite benutzen", "Papier verbrennen"],
      "Aus altem Papier kann neues Papier werden.")
  ];

  var POOLS = { kette: KETTE, jahr: JAHR, laub: LAUBQ, stock: STOCK, baum: BAUM, ameise: AMEISE, fakten: FAKTEN, regeln: REGELN, tiere: TIERE, papier: PAPIER };
  var lastQ = {};   // per tema: l'ultima domanda, per non ripeterla subito nella sessione dopo

  function fromPool(topic, level) {
    var pool = POOLS[topic].filter(function (x) { return x.lv <= level; });
    var hard = pool.filter(function (x) { return x.lv >= 2; });
    var r, guard = 0;
    do {
      var src = (level >= 2 && hard.length && Math.random() < (level >= 4 ? 0.75 : 0.5)) ? hard : pool;
      r = pick(src).f(level);
    } while (r.q === lastQ[topic] && guard++ < 6);
    lastQ[topic] = r.q;
    r.topic = topic;
    r.n = r.kind === "rf" ? 2 : Math.min(r.opts ? r.opts.length : 0, level <= 1 ? 3 : 4);
    return r;
  }

  function subset(ans, opts, n) {
    var uniq = opts.filter(function (o, i) { return o !== ans && opts.indexOf(o) === i; });
    return ui.shuffle([ans].concat(ui.shuffle(uniq).slice(0, n - 1)));
  }

  /* ---------- disegno dell'albero con un "?" sulla parte da nominare ---------- */
  function treeSvg(part) {
    var S = ui.svg, s = S("svg", { viewBox: "0 0 250 250", width: 250, height: 250, class: "wald-tree" });
    function add(tag, a, txt) { var n = S(tag, a, txt); s.appendChild(n); return n; }
    add("rect", { x: 4, y: 180, width: 242, height: 66, rx: 14, fill: "#e6cfae" });
    [[120, 62, 64], [72, 80, 42], [168, 80, 42]].forEach(function (c) { add("circle", { cx: c[0], cy: c[1], r: c[2], fill: "#8fd98a", opacity: 0.6 }); });
    ["M112 182 C100 200 82 206 58 222", "M120 182 C119 204 117 216 123 238", "M128 182 C140 200 160 206 186 220", "M100 200 C90 214 86 222 84 236", "M146 202 C154 214 158 224 158 236"]
      .forEach(function (d, i) { add("path", { d: d, fill: "none", stroke: "#7a4a21", "stroke-width": i < 3 ? 7 : 4, "stroke-linecap": "round" }); });
    add("path", { d: "M105 184 L110 108 L130 108 L135 184 Z", fill: "#8a5a2b" });
    [[120, 112, 70, 70, 9], [120, 112, 170, 68, 9], [120, 112, 120, 50, 8]].forEach(function (b) {
      add("line", { x1: b[0], y1: b[1], x2: b[2], y2: b[3], stroke: "#8a5a2b", "stroke-width": b[4], "stroke-linecap": "round" });
    });
    var twigs = [[70, 70, 45, 55], [70, 70, 62, 40], [170, 68, 198, 50], [170, 68, 180, 38], [120, 50, 104, 26], [120, 50, 138, 24]];
    twigs.forEach(function (w) { add("line", { x1: w[0], y1: w[1], x2: w[2], y2: w[3], stroke: "#8a5a2b", "stroke-width": 3.5, "stroke-linecap": "round" }); });
    twigs.concat([[0, 0, 88, 52], [0, 0, 150, 48], [0, 0, 40, 80], [0, 0, 205, 82], [0, 0, 120, 14]]).forEach(function (w, i) {
      add("ellipse", { cx: w[2], cy: w[3], rx: 10, ry: 5.5, fill: "#2f9e44", transform: "rotate(" + (i * 47 % 180) + " " + w[2] + " " + w[3] + ")" });
    });
    var L = LABELS[part], p = L[1], q = L[2];
    if (part === "krone") add("ellipse", { cx: 120, cy: 64, rx: 104, ry: 68, fill: "none", stroke: "#e64980", "stroke-width": 3, "stroke-dasharray": "7 6" });
    else add("circle", { cx: p[0], cy: p[1], r: 11, fill: "none", stroke: "#e64980", "stroke-width": 3 });
    add("line", { x1: q[0], y1: q[1], x2: p[0], y2: p[1], stroke: "#e64980", "stroke-width": 3, "stroke-linecap": "round" });
    add("circle", { cx: q[0], cy: q[1], r: 15, fill: "#e64980" });
    add("text", { x: q[0], y: q[1] + 7, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: "#fff" }, "?");
    return s;
  }

  MM.games.wald = {
    id: "wald", nameKey: "g_wald", subKey: "g_wald_sub", emoji: "🌲", gem: "🍄", rounds: 10, lang: "de",

    // 10 round = i 10 temi in ordine. Livello 1: le cose dei fogli, 3 scelte. Livello 2: + domande al contrario,
    // "was fehlt", "warum", 4 scelte. Livello 3+: + come si adattano gli animali, insetto/uccello, perché delle regole.
    makeRound: function (level, idx) { return fromPool(TOPICS[(idx || 0) % TOPICS.length], level); },

    render: function (mount, round, api) {
      if (round.kind === "rf") {
        api.prompt("Richtig oder falsch?", true);
        mount.appendChild(ui.el("div", { class: "gram-card" }, [round.q]));
        MM.audio.speak(round.q);
      } else api.prompt(round.q);

      if (round.kind === "label") mount.appendChild(ui.el("div", { class: "maps-pic" }, [treeSvg(round.part)]));
      if (round.pic) mount.appendChild(ui.el("div", { class: "wald-pic" }, [round.pic]));
      if (round.card) mount.appendChild(ui.el("div", { class: "gram-card big" }, [round.card]));

      var holder = ui.el("div", { class: "holder words gram-holder wald-holder" + (round.kind === "pic" ? " wald-emoji" : "") });

      if (round.kind === "order") {
        var chain = ui.el("div", { class: "wald-chain" });
        mount.appendChild(chain); mount.appendChild(holder);
        var step = 0;
        var place = function (label) {
          if (chain.childNodes.length) chain.appendChild(ui.el("span", { class: "wald-arrow" }, ["↓"]));
          chain.appendChild(ui.el("span", { class: "wald-chip" }, [label]));
        };
        var ask = function () {
          var rest = round.items.slice(step);
          ui.askChoices(holder, round.items[step], function () { return ui.shuffle(rest); }, function (ok) {
            if (!ok) { api.submit(false, { hint: round.hints[step] }); return; }
            place(round.items[step]); step++;
            if (step >= round.items.length - 1) {   // l'ultimo resta da solo: va al suo posto senza chiedere
              place(round.items[round.items.length - 1]);
              ui.clear(holder);
              api.submit(true, { recall: true });
            } else { MM.audio.sfx("tap"); ask(); }
          });
        };
        ask();
        return;
      }

      mount.appendChild(holder);
      var gen = round.kind === "rf" ? function () { return round.opts; } : function () { return subset(round.ans, round.opts, round.n); };
      ui.askChoices(holder, round.ans, gen, function (ok) { api.submit(ok, { recall: true, hint: round.hint }); });
    }
  };

  MM.wald = { TOPICS: TOPICS, POOLS: POOLS, LABELS: LABELS };
})();
