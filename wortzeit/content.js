// One row per sense. Brackets mark exactly the material to retrieve.
const source = `A1|sein|ser / estar|IA|ist|war|ist gewesen|Heute [ist] der Markt offen.|Hoy el mercado está abierto.
A1|haben|tener|IA|hat|hatte|hat gehabt|Mila [hat] zwei Brüder.|Mila tiene dos hermanos.
A1|lernen|aprender / estudiar|R|lernt|lernte|hat gelernt|Jonas [lernt] abends Deutsch.|Jonas estudia alemán por las tardes.
A1|gehen|ir a pie / ir|I|geht|ging|ist gegangen|Lina [geht] zu Fuß zur Arbeit.|Lina va andando al trabajo.
A1|anrufen|llamar por teléfono / llamar|IS|ruft an|rief an|hat angerufen|Leo [ruft] seine Oma [an].|Leo llama a su abuela por teléfono.
A1|können|poder / saber hacer algo|IM|kann|konnte|hat gekonnt|Meine Schwester [kann] gut schwimmen.|Mi hermana sabe nadar bien.
A1|suchen|buscar|R|sucht|suchte|hat gesucht|Er [sucht] seine Brille.|Él busca sus gafas.
A1|fahren|ir en vehículo / conducir|I|fährt|fuhr|ist gefahren|Der Bus [fährt] zum Bahnhof.|El autobús va a la estación.
A1|essen|comer|I|isst|aß|hat gegessen|Sie [isst] eine Birne.|Ella se come una pera.
A1|aufstehen|levantarse|IS|steht auf|stand auf|ist aufgestanden|Emil [steht] um sechs [auf].|Emil se levanta a las seis.
A1|sprechen|hablar|I|spricht|sprach|hat gesprochen|Er [spricht] mit der Ärztin.|Él habla con la médica.|mit|dativo
A1|arbeiten|trabajar|R|arbeitet|arbeitete|hat gearbeitet|Ada [arbeitet] im Krankenhaus.|Ada trabaja en el hospital.
A1|müssen|tener que / deber por obligación|IM|muss|musste|hat gemusst|Sie [muss] heute arbeiten.|Ella tiene que trabajar hoy.
A1|wollen|querer|IM|will|wollte|hat gewollt|Er [will] nach Wien ziehen.|Él quiere mudarse a Viena.
A1|lesen|leer|I|liest|las|hat gelesen|Mia [liest] die Zeitung.|Mia lee el periódico.
A1|schreiben|escribir|I|schreibt|schrieb|hat geschrieben|Nora [schreibt] eine Karte.|Nora escribe una postal.
A1|kaufen|comprar|R|kauft|kaufte|hat gekauft|Paul [kauft] frisches Brot.|Paul compra pan fresco.
A1|trinken|beber|I|trinkt|trank|hat getrunken|Eva [trinkt] kalten Tee.|Eva bebe té frío.
A1|kommen|venir / llegar|I|kommt|kam|ist gekommen|Der Zug [kommt] gleich.|El tren llega enseguida.
A1|verstehen|entender / comprender|IN|versteht|verstand|hat verstanden|Sie [versteht] die Frage.|Ella entiende la pregunta.
A1|mögen|gustar|IM|mag|mochte|hat gemocht|Lara [mag] diese Musik.|A Lara le gusta esta música.
A1|spielen|jugar / tocar un instrumento|R|spielt|spielte|hat gespielt|Ben [spielt] jeden Freitag Fußball.|Ben juega al fútbol todos los viernes.
A1|sehen|ver|I|sieht|sah|hat gesehen|Man [sieht] den Turm von hier.|Desde aquí se ve la torre.
A1|machen|hacer|R|macht|machte|hat gemacht|Sie [macht] eine Pause.|Ella hace una pausa.
A2|werden|convertirse en / llegar a ser|IA|wird|wurde|ist geworden|Lena [wird] Ingenieurin.|Lena va a ser ingeniera.
A2|dürfen|tener permiso para / poder con permiso|IM|darf|durfte|hat gedurft|Er [darf] länger bleiben.|Él tiene permiso para quedarse más tiempo.
A2|sollen|deber por indicación ajena / deber|IM|soll|sollte|hat gesollt|Sie [soll] den Arzt anrufen.|Le han dicho que llame al médico.
A2|warten|esperar|R|wartet|wartete|hat gewartet|Anna [wartet] auf den Bus.|Anna espera el autobús.|auf|acusativo
A2|denken|pensar|I|denkt|dachte|hat gedacht|Er [denkt] an den Urlaub.|Él piensa en las vacaciones.|an|acusativo
A2|sich freuen|alegrarse por algo futuro / alegrarse|RF|freut sich|freute sich|hat sich gefreut|Sie [freut sich] auf den Sommer.|Ella tiene ganas de que llegue el verano.|auf|acusativo
A2|studieren|cursar estudios universitarios / estudiar en la universidad|R|studiert|studierte|hat studiert|Luis [studiert] Biologie.|Luis estudia Biología.
A2|anfangen|empezar / comenzar|IS|fängt an|fing an|hat angefangen|Der Film [fängt] um acht [an].|La película empieza a las ocho.
A2|kennen|conocer|I|kennt|kannte|hat gekannt|Sie [kennt] die Gegend gut.|Ella conoce bien la zona.
A2|wissen|saber un dato / saber|I|weiß|wusste|hat gewusst|Er [weiß] die Antwort.|Él sabe la respuesta.
A2|helfen|ayudar|I|hilft|half|hat geholfen|Nina [hilft] ihrem Vater.|Nina ayuda a su padre.
A2|besuchen|visitar|RN|besucht|besuchte|hat besucht|Sie [besucht] ihren Onkel.|Ella visita a su tío.
A2|sich anmelden|inscribirse / registrarse|RSF|meldet sich an|meldete sich an|hat sich angemeldet|Er [meldet sich] für den Kurs [an].|Él se inscribe en el curso.|für|acusativo
B1|sich erinnern|acordarse de / recordar|RFN|erinnert sich|erinnerte sich|hat sich erinnert|Sie [erinnert sich] an den Ausflug.|Ella se acuerda de la excursión.|an|acusativo
B1|teilnehmen|participar|IS|nimmt teil|nahm teil|hat teilgenommen|Er [nimmt] an der Sitzung [teil].|Él participa en la reunión.|an|dativo
B1|sich kümmern|ocuparse de / cuidar de|RF|kümmert sich|kümmerte sich|hat sich gekümmert|Er [kümmert sich] um den Hund.|Él cuida del perro.|um|acusativo
B1|sich bewerben|presentarse como candidato / postularse|IFN|bewirbt sich|bewarb sich|hat sich beworben|Sie [bewirbt sich] um eine Stelle.|Ella se presenta a un puesto de trabajo.|um|acusativo
B1|sich verlassen|fiarse de / confiar en|IFN|verlässt sich|verließ sich|hat sich verlassen|Er [verlässt sich] auf seinen Bruder.|Él se fía de su hermano.|auf|acusativo
B2|verzichten|renunciar a|RN|verzichtet|verzichtete|hat verzichtet|Sie [verzichtet] auf den Zuschuss.|Ella renuncia a la subvención.|auf|acusativo
B2|bestehen|insistir en|IN|besteht|bestand|hat bestanden|Er [besteht] auf einer Erklärung.|Él insiste en recibir una explicación.|auf|dativo
B2|widersprechen|contradecir|IN|widerspricht|widersprach|hat widersprochen|Dieser Befund [widerspricht] der These.|Este hallazgo contradice la tesis.
C1|bedürfen|precisar / requerir|IN|bedarf|bedurfte|hat bedurft|Der Entwurf [bedarf] einer Überarbeitung.|El borrador requiere una revisión.
C1|sich beziehen|referirse a|IFN|bezieht sich|bezog sich|hat sich bezogen|Der Bericht [bezieht sich] auf den Vorfall.|El informe se refiere al incidente.|auf|acusativo
C2|gedenken|conmemorar / recordar solemnemente|IN|gedenkt|gedachte|hat gedacht|Die Stadt [gedenkt] der Opfer.|La ciudad rinde homenaje a las víctimas.`;
export const tags = {
  R: "Regular",
  I: "Irregular",
  A: "Auxiliar",
  M: "Modal",
  F: "Reflexivo",
  S: "Separable",
  N: "Inseparable",
  P: "Con preposición",
  U: "Personal",
};
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const verbs = source.split("\n").map((line) => {
  let [level, de, es, type, present, past, perfect, mask, tr, prep, cas] =
    line.split("|");
  let goetheA1 =
    level === "A1" ||
    (level === "A2" && de !== "denken") ||
    de === "sich kümmern";
  return {
    id: de,
    de,
    es,
    goetheA1,
    type: type + (prep ? "P" : ""),
    level,
    present,
    past,
    perfect,
    mask,
    tr,
    prep,
    cas,
    sentence: mask.replace(/[\[\]]/g, ""),
  };
});
export const modes = [
  "Alemán → español",
  "Español → alemán",
  "Conjugación",
  "Completar frases",
  "Tiempo verbal",
  "Prefijos",
  "Preposiciones",
  "Comprensión",
  "Dictado",
  "Asociación",
];
export const times = ["Präsens", "Präteritum", "Perfekt"];
export function cards(list) {
  return list.flatMap((v, i) => {
    let { de, es, present, past, perfect, mask, tr, prep, sentence, type } = v;
    let out = [];
    function add(m, q, a, h = "", options = null, key = m) {
      out.push({ id: v.id + ":" + key, v, m, q, a, h, options });
    }
    add(0, de, es, "Traduce al español");
    add(1, es.split(" / ")[0], de, "Escribe el infinitivo alemán");
    if (!mask) return out;
    let forms = [present, past, perfect];
    forms.forEach((f, j) =>
      add(2, de, f, "er / sie / es · " + times[j], null, "form" + j),
    );
    add(
      3,
      mask.replace(/\[.*?\]/g, "___"),
      present,
      tr + " · Präsens · Escribe solo lo que falta, en orden.",
    );
    let j = i % 3;
    add(4, "er " + forms[j], times[j], "Identifica el tiempo", times);
    if (/[SN]/.test(type))
      add(
        5,
        de,
        type.includes("S") ? "Separable" : "Inseparable",
        "¿Cómo se comporta el prefijo?",
        ["Separable", "Inseparable"],
      );
    if (prep)
      add(
        6,
        sentence.replace(" " + prep + " ", " ___ "),
        prep,
        tr + " · Escribe la preposición",
      );
    for (let m of [7, 9]) {
      let key = m === 7 ? "tr" : "de",
        opts = [
          v[key],
          ...verbs
            .filter((x) => x.id !== v.id)
            .slice((i * 5) % 43, ((i * 5) % 43) + 2)
            .map((x) => x[key]),
        ];
      add(
        m,
        m === 7 ? sentence : es.split(" / ")[0],
        opts[0],
        m === 7 ? "Elige la traducción" : "Elige el infinitivo",
        opts,
      );
    }
    add(8, "Escucha y escribe", sentence, "Transcribe la frase en alemán");
    return out;
  });
}
