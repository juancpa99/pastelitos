import { verbs, tags, levels, modes, cards, times } from "./content.js";
import { plan, check, norm, review, recall } from "./memory.js";
import { read, save, validate } from "./data.js";
const $ = (s) => document.querySelector(s),
  main = $("main");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const paths = {
  hoy: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  biblioteca: "M3 4H7V20H3ZM10 4H13V20H10ZM15 5L18 4L22 19L19 20Z",
  progreso: "M4 20V14H7V20ZM11 20V9H14V20ZM18 20V4H21V20Z",
  ajustes: "M3 7H8M13 7H21M3 17H13M18 17H21M8 5H13V9H8ZM13 15H18V19H13Z",
  audio: "M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18",
  arrow: "M3 12H21M14 5L21 12L14 19",
  cards: "M4 7H18V21H4ZM8 3H22V17",
  pen: "M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10",
  chat: "M3 4H21V17H10L5 21V17H3ZM7 9H17M7 13H13",
};
const icon = (k) =>
  `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const btn = (a, t, cl = "", k = "") =>
  `<button type="button" class="${cl}" data-a="${a}" data-k="${esc(k)}">${t}</button>`;
const audio = (t) => btn("audio", icon("audio") + " Escuchar", "soft", t);
const options = (a, current, empty) =>
  `<option value="">${empty}</option>` +
  Object.entries(a)
    .map(
      ([v, t]) =>
        `<option value="${v}" ${v == current ? "selected" : ""}>${t}</option>`,
    )
    .join("");
let d,
  all,
  deck,
  queue,
  idx,
  answer,
  choices,
  busy = false,
  search = "",
  level = "",
  cat = "",
  mode = "",
  score,
  timer;
const levelopts = Object.fromEntries(levels.map((v) => [v, v]));
const refresh = () => {
  all = [...d.custom, ...verbs];
  deck = cards(all);
  document.documentElement.dataset.theme = d.theme;
};
const day = (x) => new Date(x).toLocaleDateString("sv-SE");
const today = () => d.log.filter((e) => day(e.time) === day(Date.now()));
const pool = () =>
  deck.filter(
    (c) =>
      (!d.level || !c.v.level || c.v.level === d.level || d.states[c.id]) &&
      c.m !== 8,
  );
const daily = () => plan(pool(), d, Math.max(1, d.goal - today().length));
const names = {
  hoy: "Hoy",
  biblioteca: "Biblioteca",
  progreso: "Progreso",
  ajustes: "Ajustes",
};
function notice(msg) {
  clearTimeout(timer);
  $("#notice").textContent = msg;
  timer = setTimeout(() => ($("#notice").textContent = ""), 4500);
}
function show(html, tab = "hoy") {
  $("nav").innerHTML = Object.entries(names)
    .map(
      ([k, v]) =>
        `<a href="#${k}" ${tab === k ? 'aria-current="page"' : ""}>${icon(k)}${v}</a>`,
    )
    .join("");
  main.innerHTML = html;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function home() {
  let n = today().length,
    q = daily(),
    due = pool().filter(
      (c) => new Date(d.states[c.id]?.due) <= new Date(),
    ).length;
  let count = n >= d.goal ? plan(pool(), d, 5).length : q.length;
  let date = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  show(`<div class="top"><div><small>${date}</small><h1>Tu alemán de hoy</h1></div><a class="pill" aria-label="Cambiar nivel" href="#ajustes">${d.level || "Todos"} ▾</a></div>
<section class="hero"><div><small>Sesión diaria</small><h2>${n >= d.goal ? "¡Meta cumplida!" : count ? count + " tarjeta" + (count === 1 ? "" : "s") : "Todo al día"}</h2><p>${count ? Math.min(due, count) + " de repaso · " + Math.max(0, count - due) + " nuevas" : "Vuelve cuando tengas repasos"}</p>
${count ? btn("start", (n >= d.goal ? "Practicar un poco más" : "Empezar sesión") + icon("arrow"), "primary") : btn("mix", "Práctica libre", "primary")}</div></section>
<div class="goal panel"><div class="ring" style="--pct:${Math.min(100, (n * 100) / d.goal)}%"><b>${Math.min(100, Math.round((n * 100) / d.goal))}%</b></div><div><strong>Objetivo diario</strong><p>${n} de ${d.goal} respuestas</p></div><a href="#progreso">Ver progreso</a></div>
<h2>Práctica libre</h2><div class="grid">${[
    ["cards", "Vocabulario", "Traduce y escribe", 1],
    ["pen", "Conjugación", "Practica tres tiempos", 2],
    ["chat", "En contexto", "Completa frases", 3],
    ["audio", "Dictado", "Escucha y escribe", 8],
  ]
    .map(([i, title, sub, k]) =>
      btn(
        "practice",
        `<i>${icon(i)}</i><span>${title}<em>${sub}</em></span>${icon("arrow")}`,
        "tile",
        k,
      ),
    )
    .join("")}</div>
${btn("mix", "Ver todos los ejercicios " + icon("arrow"), "link")}</p>`);
}
function library() {
  show(
    `<div class="top"><h1>Biblioteca</h1>${btn("new", "+ Añadir", "primary")}</div>
<input type="search" id="search" aria-label="Buscar en alemán o español" placeholder="Buscar en alemán o español" value="${esc(search)}">
<div class="filters"><select id="level" aria-label="Nivel">${options(levelopts, level, "Todos los niveles")}</select><select id="cat" aria-label="Categoría">${options(tags, cat, "Categorías")}</select></div>
<p class="muted">Niveles orientativos · <span id="results"></span></p><div id="list"></div>`,
    "biblioteca",
  );
  $("#search").oninput = (e) => {
    search = e.target.value;
    listing();
  };
  $("#level").onchange = (e) => {
    level = e.target.value;
    listing();
  };
  $("#cat").onchange = (e) => {
    cat = e.target.value;
    listing();
  };
  listing();
}
function listing() {
  let list = all.filter(
    (v) =>
      (!level || v.level === level) &&
      v.type.includes(cat) &&
      norm(v.de + " " + v.es).includes(norm(search)),
  );
  $("#results").textContent = list.length + " fichas";
  $("#list").innerHTML =
    list
      .map((v) =>
        btn(
          "detail",
          `<span class="badge">${v.level || "Tú"}</span><span lang="de">${esc(v.de)}</span><em>${esc(v.es)}</em>${icon("arrow")}`,
          "line",
          v.id,
        ),
      )
      .join("") || "Prueba con otros filtros.";
}
const info = (v) =>
  `<div class="example"><strong lang="de">${esc(v.sentence)}</strong><p>${esc(v.tr)}</p>${v.prep ? `<b>${v.prep} + ${v.cas}</b>` : ""}</div>`;
function detail(v) {
  show(
    `<div class="narrow">${btn("back", "← Biblioteca", "link")}<div class="panel"><small>${v.level ? v.level + " · Práctica estimada" + (v.goetheA1 ? " · Lema en Goethe A1" : "") : "Personal"}</small><h1 lang="de">${esc(v.de)}</h1><p>${esc(v.es)}</p>${audio(v.de)}
${
  v.mask
    ? `<p>${[...v.type].map((t) => tags[t]).join(" · ")}</p><h2>er / sie / es</h2>${[v.present, v.past, v.perfect].map((x, i) => `<p class="pair">${times[i]}<strong lang="de">${x}</strong></p>`).join("")}
${v.type.includes("M") ? '<p>Sin otro infinitivo. Con otro verbo se usa el doble infinitivo en perfecto, como en <i lang="de">er hat gehen müssen</i>.</p>' : ""}
${v.de === "fahren" ? "<p>Con desplazamiento se usa sein. Con objeto directo también puede llevar haben.</p>" : ""}
${info(v)}${audio(v.sentence)}`
    : btn("edit", "Editar", "soft", v.id) +
      btn("delete", "Eliminar", "soft", v.id)
}
</div>${btn("only", "Practicar esta ficha", "primary wide", v.id)}</div>`,
    "biblioteca",
  );
}
function custom(v) {
  show(
    `<form id="new" class="panel narrow"><h1>${v ? "Editar" : "Nueva"} tarjeta</h1><label>Alemán<input required maxlength="120" name="de" value="${esc(v?.de || "")}"></label><label>Español<input required maxlength="160" name="es" value="${esc(v?.es || "")}"></label><button class="primary">Guardar</button>${btn("back", "Cancelar", "link")}</form>`,
    "biblioteca",
  );
  $("#new").onsubmit = async (e) => {
    e.preventDefault();
    let data = new FormData(e.target),
      de = data.get("de").trim(),
      es = data.get("es").trim();
    if (!de || !es) return notice("Completa los dos campos");
    if (v) Object.assign(v, { de, es });
    else
      d.custom.unshift({ de, es, type: "U", id: "u-" + crypto.randomUUID() });
    await persist();
    cat = "U";
    level = search = "";
    library();
  };
}
function practice() {
  show(`<div class="narrow"><h1>Práctica libre</h1><p>Elige un tipo de ejercicio. Cuenta para tu objetivo y actualiza los repasos, incluso si practicas antes de tiempo.</p>
<div class="panel"><label>Ejercicio<select id="mode">${options(modes, String(mode), "Mezcla sin dictado")}</select></label><label>Nivel<select id="lv">${options(levelopts, d.level, "Todos")}</select></label><label>Categoría<select id="ct">${options(tags, "", "Todas")}</select></label>${btn("go", "Practicar hasta 10 tarjetas", "primary wide")}</div>${btn("home", "Volver", "link")}</div>`);
}
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function begin(list) {
  if (!list.length)
    return notice("No hay tarjetas para esa combinación. Prueba otro filtro.");
  queue = list;
  score = idx = 0;
  question();
}
function question() {
  answer = null;
  if (idx === queue.length)
    return show(
      `<section class="panel narrow"><small>Fin de sesión</small><h1>${score} de ${idx} aciertos</h1><p>Se han guardado tus respuestas y las próximas fechas de repaso.</p>${btn("home", "Volver al inicio", "primary")} <a href="#progreso">Ver progreso</a></section>`,
    );
  let c = queue[idx];
  choices = shuffle(c.options || []);
  show(`<div class="narrow"><div class="top"><b>${idx + 1} / ${queue.length}</b>${btn("home", "Salir ×", "link")}</div><progress aria-label="Tarjetas terminadas" value="${idx}" max="${queue.length}"></progress><section class="panel study"><small>${modes[c.m]}</small><h1 lang="${[0, 2, 3, 4, 5, 6, 7].includes(c.m) ? "de" : "es"}">${esc(c.q)}</h1><p>${esc(c.h)}</p>
${c.m === 8 ? audio(c.a) : ""}
<div id="response">${choices.length ? choices.map((s, i) => btn("choice", esc(s), "option", i)).join("") : `<form id="write"><input id="word" maxlength="300" aria-label="Tu respuesta" placeholder="Tu respuesta" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${c.m === 0 ? "es" : "de"}">${c.m !== 0 ? `<div class="keys">${[..."äöüß"].map((x) => btn("key", x, "", x)).join("")}</div>` : ""}<button class="primary wide">Comprobar</button></form>`}
${btn("skip", "No lo sé", "link")}</div></section></div>`);
  if ($("#write"))
    $("#write").onsubmit = (e) => {
      e.preventDefault();
      if ($("#word").value.trim()) reveal($("#word").value);
    };
}
function reveal(input) {
  if (answer) return;
  let c = queue[idx],
    error = check(input, c),
    v = c.v;
  let other =
    error &&
    input &&
    [1, 2, 3].includes(c.m) &&
    verbs.find(
      (x) =>
        x.id !== v.id &&
        [x.de, x.present, x.past, x.perfect].includes(norm(input)),
    );
  if (other) error = "Confusión con " + other.de;
  answer = {
    id: c.id,
    input,
    error,
    q: c.m === 8 ? "Dictado" : c.q,
    answer: c.a,
  };
  $("#response").innerHTML =
    `<div role="status"><b>${error ? "Para repasar" : "¡Correcto!"}</b>${input && error ? `<p>Tu respuesta · ${esc(input)}</p>` : ""}<h2>${esc(c.a)}</h2>${other ? "<p>" + esc(other.de) + " · " + esc(other.es) + "</p>" : ""}${v.mask ? info(v) : ""}${audio(v.sentence || v.de)}</div>
${error ? btn("grade", "Guardar fallo y seguir", "primary wide", 1) + (input && [0, 1, 7, 8].includes(c.m) ? btn("grade", "Mi variante también es correcta", "link", 3) : "") : `<p>¿Cuánto te ha costado?</p><div class="grades">${["Mucho", "Normal", "Poco"].map((t, i) => btn("grade", t, "soft", i + 2)).join("")}</div>`}`;
  $("#response button[data-a=grade]").focus({ preventScroll: true });
}

function progress() {
  let l = d.log,
    fail = l.filter((e) => e.error),
    states = Object.values(d.states),
    recent = l.slice(-30);
  let ret = states.filter((s) => s.state === 2);
  let next = states.map((s) => +new Date(s.due)).sort((a, b) => a - b)[0];
  show(
    `<h1>Tu progreso</h1><div class="grid">${[
      ["Respuestas", l.length],
      [
        "Aciertos · últimas 30",
        recent.length
          ? Math.round(
              (recent.filter((e) => !e.error).length / recent.length) * 100,
            ) + "%"
          : "—",
      ],
      ["Tarjetas iniciadas", states.length],
      [
        "Recuerdo estimado",
        ret.length
          ? Math.round(
              (ret.reduce((a, b) => a + recall(b), 0) / ret.length) * 100,
            ) + "%"
          : "—",
      ],
    ]
      .map(
        ([label, n]) =>
          `<div class="panel"><small>${label}</small><h2>${n}</h2></div>`,
      )
      .join("")}</div>
<p class="muted">FSRS estima el recuerdo de las tarjetas en fase de repaso. No incluye las que aún estás aprendiendo.</p>
<p>${next ? "Próximo repaso · " + (next <= Date.now() ? "Disponible ahora" : new Date(next).toLocaleString("es-ES")) : "Empieza una sesión para programar tus repasos."}</p>
<h2>Historial de errores (${fail.length})</h2>${fail.length ? btn("retry", "Practicar fallos pendientes", "soft") : ""}
${
  fail
    .slice()
    .reverse()
    .map(
      (e) =>
        `<div class="panel"><small>${esc(e.error)} · ${new Date(e.time).toLocaleString("es-ES")}</small><p>${esc(e.q)}</p><del>${esc(e.input || "Sin respuesta")}</del> → <strong>${esc(e.answer)}</strong></div>`,
    )
    .join("") || "<p>Aún no hay errores.</p>"
}`,
    "progreso",
  );
}
function settings() {
  show(
    `<div class="narrow"><h1>Ajustes</h1><form id="prefs" class="panel"><label>Respuestas al día<input id="goal" type="number" min="1" max="100" required value="${d.goal}"></label>
<label>Nivel de las tarjetas nuevas<select id="lv">${options(levelopts, d.level, "Todos")}</select></label><p>Los repasos pendientes y tus tarjetas personales se mantienen al cambiar de nivel.</p>
<label>Apariencia<select id="theme">${options({ light: "Claro", dark: "Oscuro" }, d.theme, "Sistema")}</select></label><button class="primary">Guardar ajustes</button></form>
<section class="panel"><h2>Copia de seguridad</h2><p>Tu progreso se guarda en este navegador. Exporta una copia antes de cambiar de dispositivo, instalar la app o borrar datos.</p>
${btn("export", "Exportar JSON", "soft")}${btn("import", "Importar copia", "soft")}<input hidden type="file" id="file" accept=".json,application/json"></section>
<section class="panel"><h2>Wortzeit 1.0</h2><p>En Safari, abre Compartir y elige Añadir a pantalla de inicio. Abre la app con conexión la primera vez. Para actualizar, cierra las ventanas de la app y vuelve a abrirla con conexión.</p><p>El audio usa la voz alemana del sistema. Algunas voces necesitan conexión y pueden enviar el texto a su proveedor.</p><p>Gramática basada en <cite>Verbos alemanes</cite> de José Manuel Pineda Benedicto, Espasa. Frases originales. El nivel de práctica es orientativo. La marca Goethe A1 indica que el infinitivo aparece en su lista de vocabulario.</p></section></div>`,
    "ajustes",
  );
  $("#prefs").onsubmit = async (e) => {
    e.preventDefault();
    d.goal = +$("#goal").value;
    d.theme = $("#theme").value || "auto";
    d.level = $("#lv").value;
    await persist();
    notice("Ajustes guardados");
  };
  $("#file").onchange = async (e) => {
    let file = e.target.files[0];
    if (!file) return;
    let data;
    try {
      if (file.size > 25000000) throw Error();
      data = validate(
        JSON.parse(await file.text()),
        (custom) => new Set(cards([...custom, ...verbs]).map((c) => c.id)),
      );
    } catch {
      return notice("Copia no válida. Se conserva tu progreso.");
    }
    if (
      confirm(
        "Se sustituirá todo el progreso actual por " +
          data.log.length +
          " respuestas y " +
          data.custom.length +
          " fichas personales. ¿Continuar?",
      )
    ) {
      d = data;
      await persist();
      settings();
      notice("Copia restaurada");
    }
  };
}
async function persist() {
  try {
    await save(d);
    refresh();
  } catch (e) {
    main.textContent =
      "No se pudo guardar. Comprueba el espacio disponible y vuelve a abrir la app.";
    throw e;
  }
}
function speak(t) {
  if (!window.speechSynthesis)
    return notice("Este navegador no admite lectura en voz alta.");
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(t);
  u.lang = "de-DE";
  u.rate = 0.88;
  let voices = speechSynthesis
    .getVoices()
    .filter((v) => v.lang.startsWith("de"));
  if (voices.length) u.voice = voices.find((v) => v.localService) || voices[0];
  u.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error))
      notice("Comprueba la voz alemana y la conexión.");
  };
  speechSynthesis.speak(u);
}
async function action(a, k) {
  let v = all.find((x) => x.id === k);
  switch (a) {
    case "home":
      if (location.hash === "#hoy") home();
      else location.hash = "hoy";
      break;
    case "start":
      begin(today().length >= d.goal ? plan(pool(), d, 5) : daily());
      break;
    case "mix":
      mode = "";
      practice();
      break;
    case "practice":
      mode = k;
      practice();
      break;
    case "go": {
      mode = $("#mode").value;
      let lv = $("#lv").value,
        ct = $("#ct").value;
      if (ct === "U") lv = "";
      let list = shuffle(
        deck.filter(
          (c) =>
            (mode === "" ? c.m !== 8 : c.m === +mode) &&
            (!lv || c.v.level === lv) &&
            c.v.type.includes(ct),
        ),
      );
      begin([...new Map(list.map((c) => [c.v.id, c])).values()].slice(0, 10));
      break;
    }
    case "retry": {
      let last = new Map(d.log.map((e) => [e.id, e.error]));
      let set = deck.filter((c) => last.get(c.id));
      if (!set.length) return notice("Ya has corregido los fallos pendientes.");
      begin(shuffle(set).slice(0, 10));
      break;
    }
    case "back":
      library();
      break;
    case "detail":
      detail(v);
      break;
    case "only":
      begin(shuffle(deck.filter((c) => c.v === v && c.m !== 8)));
      break;
    case "audio":
      speak(k);
      break;
    case "new":
      custom();
      break;
    case "edit":
      custom(v);
      break;
    case "delete":
      if (confirm("¿Eliminar la tarjeta y todo su historial?")) {
        d.custom = d.custom.filter((t) => t !== v);
        for (let id in d.states)
          if (id.startsWith(k + ":")) delete d.states[id];
        d.log = d.log.filter((e) => !e.id.startsWith(k + ":"));
        await persist();
        library();
      }
      break;
    case "choice":
      reveal(choices[k]);
      break;
    case "skip":
      reveal("");
      break;
    case "key": {
      let w = $("#word");
      w.setRangeText(k, w.selectionStart, w.selectionEnd, "end");
      w.focus();
      break;
    }
    case "grade": {
      if (!answer) return;
      let grade = +k,
        time = new Date(),
        id = answer.id;
      if (grade > 1) {
        score++;
        answer.error = "";
      }
      d.states[id] = review(d.states[id], grade, time);
      d.log.push({ ...answer, grade, time });
      answer = null;
      idx++;
      await persist();
      question();
      break;
    }
    case "export": {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(d)], { type: "application/json" }),
      );
      a.download = "wortzeit-" + day(Date.now()) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      break;
    }
    case "import":
      $("#file").value = "";
      $("#file").click();
      break;
  }
}
document.addEventListener("visibilitychange", async () => {
  if (!document.hidden && $(".hero")) {
    d = await read();
    refresh();
    home();
  }
});
setInterval(() => {
  if (
    $(".hero") &&
    !document.hidden &&
    !document.querySelector("button:focus,a:focus")
  ) {
    let scroll = window.scrollY;
    home();
    window.scrollTo(0, scroll);
  }
}, 60000);
function route() {
  (
    ({ biblioteca: library, ajustes: settings, progreso: progress })[
      location.hash.slice(1)
    ] || home
  )();
}
document.addEventListener("click", async (e) => {
  let a = e.target.closest("a");
  if (a && a.hash === location.hash) {
    e.preventDefault();
    route();
    return;
  }
  let b = e.target.closest("button[data-a]");
  if (!b || busy) return;
  busy = true;
  try {
    await action(b.dataset.a, b.dataset.k);
  } finally {
    busy = false;
  }
});
try {
  d = await read();
  refresh();
  route();
  window.onhashchange = route;
} catch (e) {
  main.textContent =
    "No se pudo abrir el progreso. Permite el almacenamiento local y recarga.";
  console.error(e);
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      notice("Sin modo offline. Vuelve a abrir la app con conexión."),
    );
