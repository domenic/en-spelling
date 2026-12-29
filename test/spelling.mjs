import assert from "node:assert/strict";
import { test } from "node:test";

import { toGB, toUS } from "en-spelling";

test("converts prose in either direction without changing punctuation or spacing", () => {
  const gb = "What's your favourite colour?\nThe neighbours’ grey, woollen pyjamas\tlook cosy.";
  const us = "What's your favorite color?\nThe neighbors’ gray, woolen pajamas\tlook cozy.";
  assert.equal(toUS(gb), us);
  assert.equal(toGB(us), gb);
  assert.equal(toUS("colour (color, colour)"), "color (color, color)");
  assert.equal(toUS(""), "");
  assert.equal(toGB("  … \n"), "  … \n");
});

test("can be passed directly to map", () => {
  assert.deepEqual(["flavour", "flavor", "colour"].map(toUS), ["flavor", "flavor", "color"]);
  assert.deepEqual(["flavour", "flavor", "color"].map(toGB), ["flavour", "flavour", "colour"]);
});

test("recognizes inflections, compounds and both common British -ise and -ize forms", () => {
  const gb =
    "accessorised unskilful travelling manoeuvring paediatric anaesthesia colourisation analysed";
  const us =
    "accessorized unskillful traveling maneuvering pediatric anesthesia colorization analyzed";
  assert.equal(toUS(gb), us);
  assert.equal(toGB(us), gb);
  assert.equal(toUS("colourization anaesthetized"), "colorization anesthetized");
  assert.equal(toGB("colourization anaesthetized"), "colourisation anaesthetised");
  assert.equal(
    toUS("watercolourist behaviour honourable realises reorganisation"),
    "watercolorist behavior honorable realizes reorganization",
  );
});

test("preserves capitalization, including changes in word length", () => {
  assert.equal(toUS("Colour COLOUR colour CoLOUr"), "Color COLOR color CoLOr");
  assert.equal(toGB("CoLOr orgAniZed snowPloW"), "CoLOUr orgAniSed snowPloUGH");
  assert.equal(toGB("Estrogen ESTROGEN EstroGEN"), "Oestrogen OESTROGEN OEstroGEN");
  assert.equal(toUS("Oestrogen OESTROGEN OEstroGEN"), "Estrogen ESTROGEN EstroGEN");
});

test("mixed case stays in place when letters swap", () => {
  assert.equal(toGB("centEr centeR"), "centRe centrE");
  assert.equal(toUS("centRe centrE"), "centEr centeR");
});

test("mixed case follows multiple spelling changes in one word", () => {
  assert.equal(toGB("coloRiZe maneuVering"), "colouRiSe manoeuVring");
  assert.equal(toUS("colouRiSe manoeuVring storEys"), "coloRiZe maneuVEring storIes");
});

test("lowercaseOnly skips words containing uppercase letters in either direction", () => {
  const options = { lowercaseOnly: true };
  assert.equal(toUS("My favourite tea is Earl Grey.", options), "My favorite tea is Earl Grey.");
  assert.equal(toGB("a theater in Ann Arbor", options), "a theatre in Ann Arbor");
  assert.equal(toUS("Colour COLOUR colOur colour", options), "Colour COLOUR colOur color");
  assert.equal(toGB("Gray-colored gray-COLORED", options), "Gray-coloured grey-COLORED");
});

test("lowercaseOnly is off by default", () => {
  assert.equal(toUS("Grey's Anatomy", {}), "Gray's Anatomy");
  assert.equal(toGB("Gray's Anatomy", { lowercaseOnly: false }), "Grey's Anatomy");
  assert.deepEqual(["Grey", "Colour"].map(toUS), ["Gray", "Color"]);
});

test("exceptions preserve only the specified words and phrases, with exact case", () => {
  const options = { exceptions: ["Earl Grey", "Louvre"] };
  assert.equal(
    toUS("Grey is my favourite colour. Earl Grey is my favourite tea.", options),
    "Gray is my favorite color. Earl Grey is my favorite tea.",
  );
  assert.equal(
    toUS("Louvre, louvre, LOUVRE; Earl grey, EARL GREY", options),
    "Louvre, louver, LOUVER; Earl gray, EARL GRAY",
  );
  assert.equal(
    toGB("Ann Arbor's theater and Ann Arbor’s art center", { exceptions: ["Ann Arbor"] }),
    "Ann Arbor's theatre and Ann Arbor’s art centre",
  );
});

test("exceptions respect the same boundaries as words", () => {
  const options = { exceptions: ["Earl Grey", "Grey Tea", "colour"] };
  assert.equal(
    toUS("Earl Grey-flavoured, (Grey Tea), colour-coded, watercolour", options),
    "Earl Grey-flavored, (Grey Tea), colour-coded, watercolor",
  );
  assert.equal(
    toUS("éEarl Grey, 1Earl Grey, _Earl Grey; Grey Teas, Grey Tea\u0301, Grey Tea色", options),
    "éEarl Gray, 1Earl Gray, _Earl Gray; Gray Teas, Gray Tea\u0301, Gray Tea色",
  );
});

test("exceptions are literal, including punctuation and whitespace", () => {
  const options = { exceptions: ["Gray & Co.", "Color (Center)", "Gray's Anatomy"] };
  assert.equal(
    toGB("Gray & Co. / Gray & Cox / Color (Center) / Gray's Anatomy / Gray’s Anatomy", options),
    "Gray & Co. / Grey & Cox / Color (Center) / Gray's Anatomy / Grey’s Anatomy",
  );
  assert.equal(toGB("Gray  & Co.", options), "Grey  & Co.");
});

test("overlapping exceptions protect all matches in either order, even on a second pass", () => {
  const input = "My favorite color center and favorite color center";
  const exceptions = Object.freeze(["favorite color", "color center"]);
  for (const list of [exceptions, exceptions.toReversed()]) {
    assert.equal(toGB(input, { exceptions: list }), input);
  }
  assert.equal(toUS("grey grey grey", { exceptions: ["grey grey"] }), "grey grey grey");
  const options = { exceptions: ["colour grey", "color colour"] };
  const result = toUS("colour colour grey", options);
  assert.equal(result, "color colour grey");
  assert.equal(toUS(result, options), result);
});

test("exceptions combine with lowercaseOnly and empty entries have no effect", () => {
  const options = { lowercaseOnly: true, exceptions: ["", "grey tea", "grey tea"] };
  assert.equal(toUS("Colour, grey tea, grey, colour", options), "Colour, grey tea, gray, color");
  assert.equal(toGB("Color and color", { exceptions: [] }), "Colour and colour");
  assert.equal(toGB("Color and color", { exceptions: [""] }), "Colour and colour");
});

test("converts whole words, never parts of identifiers or non-English words", () => {
  const unchanged =
    "décolour colouré 色colour colour色 colour\u0301 colour2 1colour my_colour colour_name xcolour";
  assert.equal(toUS(unchanged), unchanged);
  assert.equal(toUS("色（colour）・「grey」"), "色（color）・「gray」");
  assert.equal(
    toGB("pre-approved color-coded (gray–blue)"),
    "pre-approved colour-coded (grey–blue)",
  );
  assert.equal(toUS("COLOUR-BLIND labour-saving"), "COLOR-BLIND labor-saving");
});

test("handles combining forms only at a hyphen", () => {
  assert.equal(
    toUS("leuc leuc- foeto foeto- oestr- palaeo-"),
    "leuc leuk- foeto feto- estr- paleo-",
  );
  assert.equal(toGB("estr- paleo-"), "oestr- palaeo-");
});

test("leaves inherited object keys alone", () => {
  const keys = "constructor Constructor CONSTRUCTOR __proto__ toString valueOf hasOwnProperty";
  assert.equal(toUS(keys), keys);
  assert.equal(toGB(keys), keys);
  assert.equal(
    toGB("constructor-color Constructor-color"),
    "constructor-colour Constructor-colour",
  );
});

test("preserves established American spellings", () => {
  const shared =
    "cancellation cancellations buses busing minibuses aesthetic aesthetics aesthetically aesthete aesthetes";
  assert.equal(toUS(shared), shared);
  assert.equal(toUS("cancelled cancelling anaesthetic"), "canceled canceling anesthetic");
  assert.equal(
    toGB("cancelation cancelations minibusses esthetic esthetics esthetically esthete esthetes"),
    "cancellation cancellations minibuses aesthetic aesthetics aesthetically aesthete aesthetes",
  );
});

test("does not conflate terms that can differ in meaning", () => {
  const text =
    "dialog box, dialogue, dialogs, dialogues, gauges, gages, gauge, gage, gauging, gaging, gauged, gaged, buses, busses, busing, bussing, disc, disk, tonne, ton";
  assert.equal(toUS(text), text);
  assert.equal(toGB(text), text);
  assert.equal(toGB("his armor as a gage"), "his armour as a gage");
  assert.equal(toUS("two analyses and a metre of film"), "two analyses and a meter of film");
  assert.equal(toGB("he analyzes"), "he analyses");
  assert.equal(
    toGB(
      "check the gas meter, tire easily, a story, medical practice, license software, a computer program, a draft",
    ),
    "check the gas meter, tire easily, a story, medical practice, license software, a computer program, a draft",
  );
  assert.equal(
    toUS("cheques tyres three storeys practise driving licence TV programme"),
    "checks tires three stories practice driving license TV program",
  );
});

test("preserves grammar and units", () => {
  assert.equal(
    toUS("pummelled pummelling snowploughs tranquilly tranquillity"),
    "pummeled pummeling snowplows tranquilly tranquility",
  );
  assert.equal(
    toGB("pummeled pummeling snowplows edema filter"),
    "pummelled pummelling snowploughs oedema filter",
  );
  assert.equal(toUS("tonne-kilometre"), "tonne-kilometer");
  assert.equal(toUS("Blu-ray Disc"), "Blu-ray Disc");
  assert.equal(toUS("a love philtre"), "a love philter");
});

test("converts everyday and technical vocabulary to US spelling", () => {
  assert.equal(toUS("before one realises"), "before one realizes");
  assert.equal(
    toUS("enquiry acknowledgement wilful speciality"),
    "inquiry acknowledgment willful specialty",
  );
  assert.equal(
    toUS("deodorisation itemisation carbonisation computerisation"),
    "deodorization itemization carbonization computerization",
  );
  assert.equal(
    toUS("discolouration varicoloured haemostasis traveller's cheque"),
    "discoloration varicolored hemostasis traveler's check",
  );
  assert.equal(toUS("autoimmune haemolytic anaemia"), "autoimmune hemolytic anemia");
  assert.equal(toUS("leucorrhoea leucorrhea leukorrhoea"), "leukorrhea leukorrhea leukorrhea");
  assert.equal(
    toUS("mise en place, Caesar, colorectal, advise, surprise"),
    "mise en place, Caesar, colorectal, advise, surprise",
  );
});
