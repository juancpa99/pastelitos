// Each row describes one sense. Store inflection separately from its complements.
export const expansion = `
A1|geben|dar|I|gebe gibst gibt geben gebt|gab|hat gegeben|Mara [gibt] mir den Schlüssel.|Mara me da la llave.
A1|nehmen|tomar / coger|I|nehme nimmst nimmt nehmen nehmt|nahm|hat genommen|Max [nimmt] den Bus.|Max coge el autobús.|acusativo
A1|finden|encontrar|I|finde findest findet finden findet|fand|hat gefunden|Anna [findet] ihre Brille.|Anna encuentra sus gafas.|acusativo
A1|bleiben|quedarse / permanecer|I|bleibe bleibst bleibt bleiben bleibt|blieb|ist geblieben|Er [bleibt] zu Hause.|Él se queda en casa.
A1|laufen|correr / ir a pie|I|laufe läufst läuft laufen lauft|lief|ist gelaufen|Sie [läuft] zum Bahnhof.|Ella corre hacia la estación.
A2|bringen|traer / llevar algo|I|bringe bringst bringt bringen bringt|brachte|hat gebracht|Er [bringt] mir einen Kaffee.|Él me trae un café.
A2|holen|ir a buscar|R|hole holst holt holen holt|holte|hat geholt|Sie [holt] den Ball.|Ella va a buscar la pelota.|acusativo
A2|stehen|estar de pie|I|stehe stehst steht stehen steht|stand|hat gestanden|Leo [steht] vor der Tür.|Leo está de pie delante de la puerta.
A2|stellen|poner en posición vertical|R|stelle stellst stellt stellen stellt|stellte|hat gestellt|Mia [stellt] das Glas auf den Tisch.|Mia pone el vaso sobre la mesa.|acusativo
A2|liegen|estar tumbado / estar en posición horizontal|I|liege liegst liegt liegen liegt|lag|hat gelegen|Das Buch [liegt] auf dem Sofa.|El libro está sobre el sofá.
A2|legen|poner en posición horizontal|R|lege legst legt legen legt|legte|hat gelegt|Tom [legt] den Brief auf den Tisch.|Tom pone la carta sobre la mesa.|acusativo
A2|sitzen|estar sentado|I|sitze sitzt sitzt sitzen sitzt|saß|hat gesessen|Nora [sitzt] am Fenster.|Nora está sentada junto a la ventana.
A2|sich setzen|sentarse|RF|setze setzt setzt setzen setzt|setzte sich|hat sich gesetzt|Nora [setzt sich] ans Fenster.|Nora se sienta junto a la ventana.
A2|treffen|encontrarse con / reunirse con|I|treffe triffst trifft treffen trefft|traf|hat getroffen|Sie [trifft] ihren Bruder.|Ella se reúne con su hermano.|acusativo
A2|vergessen|olvidar|IN|vergesse vergisst vergisst vergessen vergesst|vergaß|hat vergessen|Er [vergisst] seinen Pass.|Él olvida su pasaporte.|acusativo
B1|verlieren|perder|IN|verliere verlierst verliert verlieren verliert|verlor|hat verloren|Sie [verliert] den Überblick.|Ella pierde la visión de conjunto.|acusativo
B1|gewinnen|ganar una competición|IN|gewinne gewinnst gewinnt gewinnen gewinnt|gewann|hat gewonnen|Mila [gewinnt] das Rennen.|Mila gana la carrera.|acusativo
B1|leihen|prestar|I|leihe leihst leiht leihen leiht|lieh|hat geliehen|Er [leiht] mir sein Fahrrad.|Él me presta su bicicleta.
B1|empfehlen|recomendar|IN|empfehle empfiehlst empfiehlt empfehlen empfehlt|empfahl|hat empfohlen|Sie [empfiehlt] uns ein Hotel.|Ella nos recomienda un hotel.
B1|beginnen|comenzar|IN|beginne beginnst beginnt beginnen beginnt|begann|hat begonnen|Er [beginnt] mit dem Bericht.|Él empieza con el informe.|mit dativo
B1|tragen|llevar puesto / transportar|I|trage trägst trägt tragen tragt|trug|hat getragen|Sie [trägt] einen Mantel.|Ella lleva puesto un abrigo.|acusativo
B1|lassen|dejar / permitir|I|lasse lässt lässt lassen lasst|ließ|hat gelassen|Er [lässt] das Fenster offen.|Él deja la ventana abierta.
B1|fragen|preguntar por|R|frage fragst fragt fragen fragt|fragte|hat gefragt|Er [fragt] nach dem Weg.|Él pregunta por el camino.|nach dativo
B1|antworten|responder a una persona|R|antworte antwortest antwortet antworten antwortet|antwortete|hat geantwortet|Sie [antwortet] ihrem Vater.|Ella responde a su padre.|dativo
B1.2|beantworten|contestar una pregunta|RN|beantworte beantwortest beantwortet beantworten beantwortet|beantwortete|hat beantwortet|Sie [beantwortet] die Frage.|Ella responde a la pregunta.|acusativo
B1.2|bieten|ofrecer|I|biete bietest bietet bieten bietet|bot|hat geboten|Die Stadt [bietet] viele Möglichkeiten.|La ciudad ofrece muchas posibilidades.|acusativo
B1.2|verbieten|prohibir|IN|verbiete verbietest verbietet verbieten verbietet|verbot|hat verboten|Das Gesetz [verbietet] den Verkauf.|La ley prohíbe la venta.|acusativo
B1.2|verzeihen|perdonar a alguien|IN|verzeihe verzeihst verzeiht verzeihen verzeiht|verzieh|hat verziehen|Sie [verzeiht] ihrem Freund.|Ella perdona a su amigo.|dativo
B1.2|steigen|subir / aumentar|I|steige steigst steigt steigen steigt|stieg|ist gestiegen|Der Preis [steigt] jedes Jahr.|El precio sube cada año.
B1.2|steigern|incrementar algo|R|steigere steigerst steigert steigern steigert|steigerte|hat gesteigert|Die Firma [steigert] den Umsatz.|La empresa incrementa la facturación.|acusativo
B1.2|fallen|caer|I|falle fällst fällt fallen fallt|fiel|ist gefallen|Der Schnee [fällt] leise.|La nieve cae suavemente.
B1.2|ziehen|tirar de|I|ziehe ziehst zieht ziehen zieht|zog|hat gezogen|Der Hund [zieht] an der Leine.|El perro tira de la correa.|an dativo
B1.2|umziehen|mudarse|IS|ziehe ziehst zieht ziehen zieht|zog um|ist umgezogen|Mila [zieht] im Mai [um].|Mila se muda en mayo.
B1.2|sich umziehen|cambiarse de ropa|IFS|ziehe ziehst zieht ziehen zieht|zog sich um|hat sich umgezogen|Tom [zieht sich] schnell [um].|Tom se cambia de ropa rápidamente.
B1.2|erinnern|recordarle algo a alguien|RN|erinnere erinnerst erinnert erinnern erinnert|erinnerte|hat erinnert|Sie [erinnert] mich an den Termin.|Ella me recuerda la cita.|an acusativo
B1.2|sich freuen über|alegrarse por algo presente o pasado|RF|freue freust freut freuen freut|freute sich|hat sich gefreut|Mia [freut sich] über das Geschenk.|Mia se alegra del regalo.|über acusativo
B1.2|bestehen|aprobar un examen|IN|bestehe bestehst besteht bestehen besteht|bestand|hat bestanden|Mia [besteht] die Prüfung.|Mia aprueba el examen.|acusativo|examen
B1.2|schaffen|conseguir / lograr|R|schaffe schaffst schafft schaffen schafft|schaffte|hat geschafft|Er [schafft] die Aufgabe allein.|Él consigue hacer la tarea solo.|acusativo|lograr
B2|schaffen|crear|I|schaffe schaffst schafft schaffen schafft|schuf|hat geschaffen|Die Firma [schafft] neue Arbeitsplätze.|La empresa crea nuevos puestos de trabajo.|acusativo|crear
B2|hängen|estar colgado|I|hänge hängst hängt hängen hängt|hing|hat gehangen|Das Bild [hängt] an der Wand.|El cuadro está colgado en la pared.||estado
B2|hängen|colgar algo|R|hänge hängst hängt hängen hängt|hängte|hat gehängt|Er [hängt] den Mantel an den Haken.|Él cuelga el abrigo en el gancho.|acusativo|accion
B2|scheinen|parecer|I|scheine scheinst scheint scheinen scheint|schien|hat geschienen|Sie [scheint] müde zu sein.|Ella parece estar cansada.||parecer
B1|scheinen|brillar|I|scheine scheinst scheint scheinen scheint|schien|hat geschienen|Die Sonne [scheint] wieder.|El sol vuelve a brillar.||brillar
B2|leiden|sufrir por|I|leide leidest leidet leiden leidet|litt|hat gelitten|Er [leidet] unter dem Lärm.|Él sufre por el ruido.|unter dativo
B2|genießen|disfrutar de|IN|genieße genießt genießt genießen genießt|genoss|hat genossen|Sie [genießt] den Urlaub.|Ella disfruta de las vacaciones.|acusativo
B2|gelten|considerarse / tener fama de|I|gelte giltst gilt gelten geltet|galt|hat gegolten|Er [gilt] als Experte.|Se le considera un experto.
B2|meiden|evitar|I|meide meidest meidet meiden meidet|mied|hat gemieden|Sie [meidet] den Verkehr.|Ella evita el tráfico.|acusativo
C1|erwägen|plantearse / considerar|IN|erwäge erwägst erwägt erwägen erwägt|erwog|hat erwogen|Sie [erwägt] einen Umzug.|Ella se plantea una mudanza.|acusativo
C1|erwerben|adquirir|IN|erwerbe erwirbst erwirbt erwerben erwerbt|erwarb|hat erworben|Er [erwirbt] neue Kenntnisse.|Él adquiere nuevos conocimientos.|acusativo
C1|bewegen|mover algo|RN|bewege bewegst bewegt bewegen bewegt|bewegte|hat bewegt|Sie [bewegt] den Arm.|Ella mueve el brazo.|acusativo|mover
C1|bewegen|inducir a / motivar a|IN|bewege bewegst bewegt bewegen bewegt|bewog|hat bewogen|Sie [bewegt] ihn zu einem Kompromiss.|Ella lo induce a llegar a un acuerdo.|zu dativo|motivar
C1|zwingen|obligar a|I|zwinge zwingst zwingt zwingen zwingt|zwang|hat gezwungen|Die Lage [zwingt] uns zu einer Entscheidung.|La situación nos obliga a tomar una decisión.|zu dativo
C2|gebieten|ordenar / imponer|IN|gebiete gebietest gebietet gebieten gebietet|gebot|hat geboten|Die Vorsicht [gebietet] Zurückhaltung.|La prudencia exige cautela.|acusativo
C2|bergen|entrañar / encerrar|I|berge birgst birgt bergen bergt|barg|hat geborgen|Der Plan [birgt] ein Risiko.|El plan entraña un riesgo.|acusativo
`
  .trim()
  .split("\n")
  .map((row) => {
    const [
      level,
      de,
      es,
      type,
      forms,
      past,
      perfect,
      mask,
      tr,
      reg = "",
      sense,
    ] = row.split("|");
    const finite = forms.split(" ");
    finite.push(finite[3]);
    const [cas, prep] = reg.split(" ").reverse();
    return {
      level,
      de,
      es,
      type: type + (prep ? "P" : ""),
      finite,
      past,
      perfect,
      mask,
      tr,
      cas,
      prep,
      id: sense ? de + "~" + sense : de,
      present: [...mask.matchAll(/\[(.*?)\]/g)].map((m) => m[1]).join(" "),
      sentence: mask.replace(/[\[\]]/g, ""),
    };
  });
