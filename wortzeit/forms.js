export const persons = [
  "ich",
  "du",
  "er / sie / es",
  "wir",
  "ihr",
  "sie / Sie",
];
export const tenses = [
  "Präsens",
  "Präteritum",
  "Perfekt",
  "Plusquamperfekt",
  "Futur I",
  "Futur II",
];
// Explicit finite presents without the detached particle and pronoun.
const rows = `sein bin bist ist sind seid
haben habe hast hat haben habt
lernen lerne lernst lernt lernen lernt
gehen gehe gehst geht gehen geht
anrufen rufe rufst ruft rufen ruft
können kann kannst kann können könnt
suchen suche suchst sucht suchen sucht
fahren fahre fährst fährt fahren fahrt
essen esse isst isst essen esst
aufstehen stehe stehst steht stehen steht
sprechen spreche sprichst spricht sprechen sprecht
arbeiten arbeite arbeitest arbeitet arbeiten arbeitet
müssen muss musst muss müssen müsst
wollen will willst will wollen wollt
lesen lese liest liest lesen lest
schreiben schreibe schreibst schreibt schreiben schreibt
kaufen kaufe kaufst kauft kaufen kauft
trinken trinke trinkst trinkt trinken trinkt
kommen komme kommst kommt kommen kommt
verstehen verstehe verstehst versteht verstehen versteht
mögen mag magst mag mögen mögt
spielen spiele spielst spielt spielen spielt
sehen sehe siehst sieht sehen seht
machen mache machst macht machen macht
werden werde wirst wird werden werdet
dürfen darf darfst darf dürfen dürft
sollen soll sollst soll sollen sollt
warten warte wartest wartet warten wartet
denken denke denkst denkt denken denkt
freuen freue freust freut freuen freut
studieren studiere studierst studiert studieren studiert
anfangen fange fängst fängt fangen fangt
kennen kenne kennst kennt kennen kennt
wissen weiß weißt weiß wissen wisst
helfen helfe hilfst hilft helfen helft
besuchen besuche besuchst besucht besuchen besucht
anmelden melde meldest meldet melden meldet
erinnern erinnere erinnerst erinnert erinnern erinnert
teilnehmen nehme nimmst nimmt nehmen nehmt
kümmern kümmere kümmerst kümmert kümmern kümmert
bewerben bewerbe bewirbst bewirbt bewerben bewerbt
verlassen verlasse verlässt verlässt verlassen verlasst
verzichten verzichte verzichtest verzichtet verzichten verzichtet
bestehen bestehe bestehst besteht bestehen besteht
widersprechen widerspreche widersprichst widerspricht widersprechen widersprecht
bedürfen bedarf bedarfst bedarf bedürfen bedürft
beziehen beziehe beziehst bezieht beziehen bezieht
gedenken gedenke gedenkst gedenkt gedenken gedenkt
abhängen hänge hängst hängt hängen hängt
entscheiden entscheide entscheidest entscheidet entscheiden entscheidet
gewöhnen gewöhne gewöhnst gewöhnt gewöhnen gewöhnt
beschweren beschwere beschwerst beschwert beschweren beschwert
rechnen rechne rechnest rechnet rechnen rechnet
vorbereiten bereite bereitest bereitet bereiten bereitet
erkundigen erkundige erkundigst erkundigt erkundigen erkundigt
unterhalten unterhalte unterhältst unterhält unterhalten unterhaltet
bemühen bemühe bemühst bemüht bemühen bemüht
konzentrieren konzentriere konzentrierst konzentriert konzentrieren konzentriert
nachdenken denke denkst denkt denken denkt
verabschieden verabschiede verabschiedest verabschiedet verabschieden verabschiedet
beschäftigen beschäftige beschäftigst beschäftigt beschäftigen beschäftigt
interessieren interessiere interessierst interessiert interessieren interessiert
eignen eigne eignest eignet eignen eignet
ablehnen lehne lehnst lehnt lehnen lehnt
verschieben verschiebe verschiebst verschiebt verschieben verschiebt
vorschlagen schlage schlägst schlägt schlagen schlagt
stattfinden finde findest findet finden findet
bedanken bedanke bedankst bedankt bedanken bedankt
bitten bitte bittest bittet bitten bittet
ausgehen gehe gehst geht gehen geht
hinweisen weise weist weist weisen weist
beitragen trage trägst trägt tragen tragt
absehen sehe siehst sieht sehen seht
beruhen beruhe beruhst beruht beruhen beruht
beschränken beschränke beschränkst beschränkt beschränken beschränkt
enthalten enthalte enthältst enthält enthalten enthaltet
entziehen entziehe entziehst entzieht entziehen entzieht
bedienen bediene bedienst bedient bedienen bedient`;
const finite = Object.fromEntries(
  rows.split("\n").map((line) => {
    let [id, ...arr] = line.split(" ");
    return [id, [...arr, arr[3]]];
  }),
);
function past(stem, p) {
  let weak = stem.endsWith("e");
  let ends = weak
    ? ["", "st", "", "n", "t", "n"]
    : [
        "",
        /[dtßsz]$/.test(stem) ? "est" : "st",
        "",
        "en",
        /[dt]$/.test(stem) ? "et" : "t",
        "en",
      ];
  return stem + ends[p];
}
export function conjugate(v, t, p) {
  const lemma = v.de.replace(/^sich /, "").split(" ")[0];
  const refl = v.type.includes("F")
    ? " " + ["mich", "dich", "sich", "uns", "euch", "sich"][p]
    : "";
  const particle = v.type.includes("S")
    ? " " + v.present.split(" ").at(-1)
    : "";
  const aux = v.perfect.startsWith("ist ") ? "sein" : "haben";
  const pp = v.perfect.split(" ").at(-1);
  switch (t) {
    case 0:
      return (v.finite || finite[lemma])[p] + refl + particle;
    case 1:
      return past(v.past.split(" ")[0], p) + refl + particle;
    case 2:
      return finite[aux][p] + refl + " " + pp;
    case 3:
      return past(aux === "sein" ? "war" : "hatte", p) + refl + " " + pp;
    case 4:
      return finite.werden[p] + refl + " " + lemma;
    case 5:
      return finite.werden[p] + refl + " " + pp + " " + aux;
  }
}
