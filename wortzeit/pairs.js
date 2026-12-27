import { verbs, levels } from "./content.js";
import { contrasts } from "./contrasts.js";
// Each pair trains both directions. The choice is a form in a new sentence.
const rows = `
kennen|wissen|Ich [kenne] deinen Bruder.|Ich [weiß], wo er wohnt.|Usa «kennen» cuando conoces a una persona, como «deinen Bruder». Usa «wissen» cuando sabes un dato, como dónde vive esa persona.
lernen|studieren|Die Kinder [lernen] gerade lesen.|Wir [studieren] Medizin an der Uni.|«Lernen» significa aprender o estudiar algo. En la primera frase los niños aprenden a leer. «Studieren» se usa aquí porque Medicina es una carrera universitaria.
suchen|finden|Ich [suche] noch nach einer Lösung.|Endlich [finde] ich den Schlüssel wieder.|Con «suchen» todavía estás buscando una solución. Con «finden» ya has encontrado lo que buscabas. «Endlich» (por fin) refuerza esa idea.
geben|nehmen|Ich [gebe] dir mein Ticket.|Ich [nehme] den letzten Bus.|«Ich gebe dir mein Ticket» significa que te doy mi billete. Para decir que coges el último autobús, usa «nehmen».
gehen|kommen|Ich [gehe] jeden Morgen zu Fuß zur Arbeit.|Woher [komme] ich ursprünglich?|«Zu Fuß» indica que vas andando. Para preguntar de dónde vienes o cuál es tu origen, se usa «woher» con «kommen».
müssen|dürfen|Wir [müssen] nicht zahlen. Der Eintritt ist frei.|Wir [dürfen] hier nicht parken. Es ist verboten.|«Wir müssen nicht zahlen» significa que no hace falta pagar. «Wir dürfen hier nicht parken» significa que está prohibido aparcar aquí. La diferencia es si tienes libertad para elegir.
holen|bringen|Ich [hole] dich vom Bahnhof.|Ich [bringe] dich zum Bahnhof.|Con «holen» vas a buscar a alguien. «Vom Bahnhof» indica dónde lo recoges. Con «bringen» lo llevas a un destino, en este caso «zum Bahnhof».
stehen|stellen|Die Tassen [stehen] auf dem Tisch.|Die Gäste [stellen] die Tassen auf den Tisch.|Si las tazas ya están sobre la mesa, usa «stehen» y «auf dem Tisch» (dativo). Si alguien las coloca allí, usa «stellen» y «auf den Tisch» (acusativo).
liegen|legen|Die Schlüssel [liegen] im Flur.|Wir [legen] die Schlüssel auf das Regal.|«Liegen» indica dónde están las llaves. «Legen» indica que alguien las coloca en otro sitio. Por eso en la segunda frase hay una persona que realiza la acción.
sitzen|sich setzen|Die Gäste [sitzen] schon am Tisch.|Die Gäste [setzen] sich an den Tisch.|Con «sitzen», los invitados ya están sentados. Con «sich setzen», se sientan. En la segunda frase el pronombre «sich» forma parte del verbo.
denken|nachdenken|Ich denke oft [an] dich.|Ich denke [über] das Problem nach.|«Ich denke an dich» significa que pienso en ti. Cuando reflexionas sobre un problema se usa «über etwas nachdenken». En la oración principal, «nach» queda al final.
sich freuen|sich freuen über|Ich freue mich [auf] unseren Urlaub nächste Woche.|Ich freue mich [über] deinen Brief von gestern.|«Sich auf etwas freuen» expresa ilusión por algo que viene, como las vacaciones. «Sich über etwas freuen» expresa alegría por algo que ya la provoca, como una carta recibida.
antworten|beantworten|Wir [antworten] dem Kunden sofort.|Wir [beantworten] seine Frage sofort.|Con «antworten», la persona a la que respondes va en dativo, «dem Kunden». Con «beantworten», lo que respondes es la pregunta. Por eso se dice «seine Frage», en acusativo y sin preposición.
sich erinnern|erinnern|Ich erinnere [mich] noch gut an meine erste Reise.|Ich erinnere [dich] an deinen Termin, wie du mich gebeten hast.|«Ich erinnere mich» significa que yo me acuerdo. «Ich erinnere dich» significa que te recuerdo algo a ti. El pronombre indica quién necesita recordar la cita.
steigen|steigern|Die Kosten [steigen] weiter.|Wir [steigern] die Qualität.|Si los costes suben, «die Kosten» es el sujeto de «steigen». Si nosotros aumentamos la calidad, usamos «steigern». «Wir» es el sujeto y «die Qualität» es lo que aumentamos.
umziehen|sich umziehen|Ich [bin] nach Köln umgezogen.|Ich [habe] mich vor dem Training umgezogen.|«Ich bin nach Köln umgezogen» significa que me mudé a Colonia. «Ich habe mich umgezogen» significa que me cambié de ropa. El segundo uso es reflexivo y forma el Perfekt con «haben».
bieten|bitten|Wir [bieten] Ihnen einen Rabatt.|Wir [bitten] Sie um Geduld.|«Bieten» significa ofrecer. La persona que recibe la oferta va en dativo, «Ihnen». «Bitten» significa pedir. La persona a quien se lo pides va en acusativo, «Sie», y «um» introduce lo que pides, «um Geduld» (paciencia).
bestehen aus|bestehen|Die Gruppe besteht [aus] vier Personen.|Der Kunde besteht [auf] einer Rechnung.|«Bestehen aus» indica de qué se compone algo, como las cuatro personas del grupo. «Bestehen auf» significa insistir en algo, como recibir una factura. En ambos ejemplos se usa el dativo.
bestehen~examen|bestehen aus|Sie hat die Prüfung [bestanden].|Der Kurs [besteht] aus zwei Modulen.|«Eine Prüfung bestehen» significa aprobar un examen. Cuando explicas de qué partes consta un curso, se usa «bestehen aus» y el complemento va en dativo.
schaffen~lograr|schaffen~crear|Wir haben es endlich [geschafft].|Wir haben neue Möglichkeiten [geschaffen].|«Wir haben es geschafft» significa «Lo hemos conseguido». Si se trata de crear algo nuevo, como oportunidades, el participio es «geschaffen».
hängen~estado|hängen~accion|Das Foto [hing] früher im Büro.|Ich [hängte] das Foto ins Büro.|Si la foto ya estaba colgada, se usa «hing». Si alguien la colgó, se usa «hängte». En el primer ejemplo se indica el lugar y en el segundo, el destino.
scheinen~parecer|scheinen~brillar|Er scheint [zu] schlafen.|Die Sonne scheint [durch] das Fenster.|Para decir que alguien parece estar durmiendo, se usa «scheinen» con «zu» e infinitivo. En la segunda frase el sol brilla y «durch das Fenster» indica por dónde entra la luz.
bewegen~mover|bewegen~motivar|Der Wind hat die Blätter [bewegt].|Was hat dich dazu [bewogen]?|Para mover físicamente un objeto, el participio es «bewegt». Para preguntar qué llevó a alguien a actuar se suele usar «bewogen».
sich bedanken|sich beschweren|Ich bedanke mich [für] die Hilfe.|Ich beschwere mich [über] den Lärm.|Con «sich bedanken», «für» introduce aquello que agradeces. Con «sich beschweren», «über» introduce el motivo de la queja. Ambos complementos van en acusativo.
sich bewerben|teilnehmen|Ich bewerbe mich [um] ein Stipendium.|Ich nehme [an] einem Kurs teil.|Para solicitar una beca, usa «sich um ein Stipendium bewerben». Para participar en un curso, usa «an einem Kurs teilnehmen». En la segunda frase «teil» va al final.
sich verlassen|abhängen|Ich verlasse mich [auf] meinen Bruder.|Das hängt [von] meinem Bruder ab.|«Ich verlasse mich auf meinen Bruder» significa que confío en mi hermano. «Das hängt von meinem Bruder ab» significa que eso depende de él. «Auf» lleva aquí acusativo y «von» lleva dativo.
sich interessieren|sich beschäftigen|Wir interessieren uns [für] den Fall.|Wir beschäftigen uns [mit] dem Fall.|«Sich für etwas interessieren» expresa interés por un tema. «Sich mit etwas beschäftigen» significa dedicarle tiempo o trabajar en él. Con «für» se usa acusativo y con «mit», dativo.
sich entscheiden|verzichten|Wir entscheiden uns [für] das Angebot.|Wir verzichten [auf] das Angebot.|«Sich für etwas entscheiden» significa elegir una opción. «Auf etwas verzichten» significa renunciar a ella. Los dos complementos van en acusativo, pero cambia la preposición.
`
  .trim()
  .split("\n");
export const pairs = rows.flatMap((row) => {
  const [a, b, x, y, rule] = row.split("|");
  const vs = [a, b].map((id) => verbs.find((v) => v.id === id));
  const level = levels[Math.max(...vs.map((v) => levels.indexOf(v.level)))];
  const options = [x, y].map((s) => s.match(/\[(.+?)\]/)[1]);
  const examples = [x, y].map((s) => s.replace(/[\[\]]/g, ""));
  return [x, y].map((s, i) => ({
    id: "pair:" + a + ":" + b + ":" + i,
    v: { ...vs[i], level },
    q: s.replace(/\[.+?\]/, "___"),
    a: options[i],
    m: 13,
    h: "Elige la forma que encaja",
    options,
    rule,
    examples,
    other: vs[1 - i].id,
  }));
});
export const sentences = contrasts.map((x) => ({
  id: "text:" + x.id,
  v: { id: "g" + x.num, level: x.level, type: "G" },
  m: 12,
  q: x.es,
  a: x.q.replace("___", x.a),
  h: "Escribe una frase completa · " + x.title,
  lesson: x,
}));
export const additional = [...pairs, ...sentences];
