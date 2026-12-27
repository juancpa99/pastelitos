import { verbs, levels } from "./content.js";
import { contrasts } from "./contrasts.js";
// Each pair trains both directions. The choice is a form in a new sentence.
const rows = `
kennen|wissen|Ich [kenne] deinen Bruder.|Ich [weiß], wo er wohnt.|Kennen se usa con una persona, un lugar o algo familiar. Wissen introduce datos y respuestas.
lernen|studieren|Die Kinder [lernen] gerade lesen.|Wir [studieren] Medizin an der Uni.|Lernen describe el proceso de aprender. Studieren se usa para cursar una carrera.
suchen|finden|Ich [suche] noch nach einer Lösung.|Endlich [finde] ich den Schlüssel wieder.|Suchen expresa el intento. Finden señala que la búsqueda ha dado resultado.
geben|nehmen|Ich [gebe] dir mein Ticket.|Ich [nehme] den letzten Bus.|Geben expresa una entrega. Nehmen se usa, entre otras cosas, para tomar un medio de transporte.
gehen|kommen|Ich [gehe] jeden Morgen zu Fuß zur Arbeit.|Woher [komme] ich ursprünglich?|Gehen suele describir un desplazamiento a pie. Con woher se pregunta por la procedencia con kommen.
müssen|dürfen|Wir [müssen] nicht zahlen. Der Eintritt ist frei.|Wir [dürfen] hier nicht parken. Es ist verboten.|Nicht müssen elimina la obligación. Nicht dürfen expresa una prohibición.
holen|bringen|Ich [hole] dich vom Bahnhof.|Ich [bringe] dich zum Bahnhof.|Holen indica ir a buscar a alguien. Bringen significa llevarlo a su destino.
stehen|stellen|Die Tassen [stehen] auf dem Tisch.|Die Gäste [stellen] die Tassen auf den Tisch.|Stehen expresa posición. Stellen indica que alguien coloca algo. Aquí auf lleva dativo para el lugar y acusativo para el destino.
liegen|legen|Die Schlüssel [liegen] im Flur.|Wir [legen] die Schlüssel auf das Regal.|Liegen describe dónde está algo. Legen expresa la acción de colocarlo.
sitzen|sich setzen|Die Gäste [sitzen] schon am Tisch.|Die Gäste [setzen] sich an den Tisch.|Sitzen describe la posición. Sich setzen indica el cambio a esa posición.
denken|nachdenken|Ich denke oft [an] dich.|Ich denke [über] das Problem nach.|Denken an es pensar en alguien o algo. Nachdenken über es reflexionar y la partícula nach se separa.
sich freuen|sich freuen über|Ich freue mich [auf] unseren Urlaub nächste Woche.|Ich freue mich [über] deinen Brief von gestern.|Auf anticipa una experiencia futura. Über señala el motivo de la alegría que ya sientes.
antworten|beantworten|Wir [antworten] dem Kunden sofort.|Wir [beantworten] seine Frage sofort.|Se responde a una persona en dativo con antworten. La pregunta es el objeto directo de beantworten.
sich erinnern|erinnern|Ich erinnere [mich] noch gut an meine erste Reise.|Ich erinnere [dich] an deinen Termin, wie du mich gebeten hast.|El reflexivo indica que recuperas un recuerdo. Con una persona en acusativo le recuerdas algo a ella.
steigen|steigern|Die Kosten [steigen] weiter.|Wir [steigern] die Qualität.|Steigen indica que algo sube. Steigern exige que alguien aumente algo.
umziehen|sich umziehen|Ich [bin] nach Köln umgezogen.|Ich [habe] mich vor dem Training umgezogen.|Para la mudanza se usa sein. Cambiarse de ropa lleva el pronombre reflexivo y haben.
bieten|bitten|Wir [bieten] Ihnen einen Rabatt.|Wir [bitten] Sie um Geduld.|Bieten significa ofrecer algo a alguien en dativo. Bitten pide una persona en acusativo y um para la petición.
bestehen aus|bestehen|Die Gruppe besteht [aus] vier Personen.|Der Kunde besteht [auf] einer Rechnung.|Aus introduce los componentes. Auf con dativo expresa aquello en lo que alguien insiste.
bestehen~examen|bestehen aus|Sie hat die Prüfung [bestanden].|Der Kurs [besteht] aus zwei Modulen.|Para aprobar usa un objeto directo. Para describir la composición usa aus con dativo.
schaffen~lograr|schaffen~crear|Wir haben es endlich [geschafft].|Wir haben neue Möglichkeiten [geschaffen].|Para lograr algo usa schaffte y geschafft. Para crear algo usa schuf y geschaffen.
hängen~estado|hängen~accion|Das Foto [hing] früher im Büro.|Ich [hängte] das Foto ins Büro.|La posición se expresa con hing. Para la acción de colgar algo usa hängte.
scheinen~parecer|scheinen~brillar|Er scheint [zu] schlafen.|Die Sonne scheint [durch] das Fenster.|Scheinen con zu presenta una impresión. Para la luz puedes indicar el trayecto con durch.
bewegen~mover|bewegen~motivar|Der Wind hat die Blätter [bewegt].|Was hat dich dazu [bewogen]?|Para un movimiento físico se usa bewegt. Para una motivación es habitual bewogen, sobre todo en un registro cuidado.
sich bedanken|sich beschweren|Ich bedanke mich [für] die Hilfe.|Ich beschwere mich [über] den Lärm.|El motivo del agradecimiento se introduce con für. El de una queja se introduce con über.
sich bewerben|teilnehmen|Ich bewerbe mich [um] ein Stipendium.|Ich nehme [an] einem Kurs teil.|Bewerben um pide acusativo para la plaza solicitada. Teilnehmen an pide dativo para la actividad.
sich verlassen|abhängen|Ich verlasse mich [auf] meinen Bruder.|Das hängt [von] meinem Bruder ab.|Sich verlassen auf expresa confianza y pide acusativo. Abhängen von expresa dependencia y pide dativo.
sich interessieren|sich beschäftigen|Wir interessieren uns [für] den Fall.|Wir beschäftigen uns [mit] dem Fall.|Interesarse por algo se construye con für y acusativo. Ocuparse de ello lleva mit y dativo.
sich entscheiden|verzichten|Wir entscheiden uns [für] das Angebot.|Wir verzichten [auf] das Angebot.|Sich entscheiden für implica elegir una opción. Verzichten auf expresa que se renuncia a ella.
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
