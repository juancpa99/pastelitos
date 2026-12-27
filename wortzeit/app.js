import { bindSpeech, clearSpeech, speak, stopSpeech } from "./speech.js";
import { bindSwipe, leave } from "./swipe.js";
import { streak, localDay } from "./habits.js";
import { patterns, followUps } from "./reinforce.js";
import {
  firstName,
  saveName,
  clearName,
  welcome,
  bindReminder,
  offerReminder,
  checkReminder,
  clearReminder,
} from "./reminders.js";
import { clean, pageOf, mistakes } from "./browse.js";
import { additional, pairs } from "./pairs.js";
import { learning, sentenceHint, delayed } from "./memory.js";
import { persons, tenses, conjugate } from "./forms.js";
function table(v, t) {
  return persons
    .map((p, i) =>
      v.de === "stattfinden" && ![2, 5].includes(i)
        ? ""
        : `<div class="pair"><span>${p}</span><strong lang="de">${conjugate(v, t, i)}</strong></div>`,
    )
    .join("");
}
function tensePanel(v) {
  return `<label>Indicativo<select id="tense">${tenses.map((name, i) => `<option value="${i}">${name}</option>`).join("")}</select></label><div id="forms">${table(v, 0)}</div>${btn("forms", "Practicar este tiempo", "soft", v.id)}${v.de === "stattfinden" ? "<p>Se usa normalmente en tercera persona con un acontecimiento como sujeto.</p>" : ""}`;
}
import { lessons, drills } from "./grammar.js";
function notes(v) {
  if (!v.mask) return "";
  let lines = [];
  if (!v.prep && regime(v))
    lines.push(
      "En esta frase, el complemento de " + v.de + " va en " + regime(v) + ".",
    );
  if (v.prep)
    lines.push(
      `<b>${v.de.endsWith(" " + v.prep) ? v.de.slice(0, -v.prep.length - 1) : v.de} + ${v.prep} + ${v.cas}</b><br>En el ejemplo, «${v.sentence
        .split(" " + v.prep + " ")[1]
        .replace(/\.$/, "")
        .replace(
          v.type.includes("S") ? " " + v.present.split(" ").at(-1) : "§",
          "",
        )}» va en ${v.cas} después de «${v.prep}».`,
    );
  if (v.type.includes("S"))
    lines.push(
      `Cuando conjugas este verbo en presente en una oración principal, «${v.present.split(" ").at(-1)}» se separa y va al final. En el participio vuelve a unirse al verbo.`,
    );
  if (v.type.includes("N"))
    lines.push(
      "El prefijo se mantiene unido al verbo. Por eso el participio se forma sin añadir ge-.",
    );
  if (v.type.includes("F"))
    lines.push(
      "Aquí el pronombre reflexivo se refiere al sujeto. Con ich se usa mich o mir, según el caso. Con er, sie o es se usa sich.",
    );
  if (["studieren", "sich interessieren", "sich konzentrieren"].includes(v.de))
    lines.push(
      "Este verbo lleva el sufijo -ieren. Su participio termina en -iert y se forma sin ge-.",
    );
  if (v.type.includes("M"))
    lines.push(
      "En el Perfekt, si el modal acompaña a otro verbo, los dos van en infinitivo. «Sie hat arbeiten müssen» significa «Tuvo que trabajar».",
    );
  return `<details><summary>${lines.length ? "¿Por qué se usa así?" : "Formas del verbo"}</summary>${lines.map((t) => "<p>" + t + "</p>").join("")}
 <div class="principalForms">${["Presente", "Präteritum", "Perfekt"].map((t, i) => `<div><span>${t}</span> <b lang="de">${[v.present, v.past, v.perfect][i]}</b></div>`).join("")}</div></details>`;
}
const chapters = [
  "La oración y el verbo",
  "Infinitivo, participios y tiempos",
  "Imperativo, hipótesis y pasiva",
  "Casos, modales y reflexivos",
  "Prefijos y familias",
  "Conjugación y usos especiales",
];
const starts = [1, 4, 7, 10, 15, 19];
function guide() {
  show(
    `<div class="narrow guidebook">${btn("back", "← Biblioteca", "link")}<h1>Gramática</h1>
<p>23 temas con ejemplos y excepciones.</p>
${btn("grammar", d.level ? "Practicar hasta " + d.level + " " + icon("arrow") : "Practicar todos los niveles", "primary", "all")}
<input type="search" id="findTopic" aria-label="Buscar tema o ejemplo" placeholder="Buscar por tema, verbo o ejemplo…">
<p id="topicCount" aria-live="polite"></p>
${lessons
  .map(
    (
      l,
    ) => `${starts.includes(l.num) ? (l.num === 1 ? "" : "</div></section>") + '<section class="chapter"><button class="chapterTitle" aria-expanded="false">' + chapters[starts.indexOf(l.num)] + "</button><div hidden>" : ""}<details name="topics"><summary><span>${String(l.num).padStart(2, "0")}</span>${l.title}</summary>
<p>${l.rule}</p>
<div class="syntax">${l.map.map(([word, label]) => `<div><b lang="de">${word}</b><span>${label}</span></div>`).join("")}</div>
${l.tasks.map(([q, h, a]) => `<div class="sample"><span lang="de">${q.includes("___") ? q.replace("___", "<mark>" + a + "</mark>") : q}</span><em>${q.includes("___") ? h : a}</em></div>`).join("")}
${l.more.map((x) => `<section class="nuance"><h3>${x.title}</h3><p>${x.rule}</p><div class="sample"><span lang="de">${x.q.replace("___", "<mark>" + x.a + "</mark>")}</span><em>${x.es}</em></div>${btn("one", "Practicar esta regla " + icon("arrow"), "link", "rule:" + x.id)}${btn("one", "Escribir la frase", "link", "text:" + x.id)}</section>`).join("")}
${btn("grammar", "Practicar este tema " + icon("arrow"), "soft", l.num)}</details>`,
  )
  .join("")}</div></section></div>`,
    "biblioteca",
  );
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  const nodes = [...main.querySelectorAll(".guidebook details")];
  const headings = [...main.querySelectorAll(".chapterTitle")];
  function expand(head, open) {
    head.setAttribute("aria-expanded", String(open));
    head.nextElementSibling.hidden = !open;
  }
  headings.forEach(
    (head) =>
      (head.onclick = () => {
        const open = head.nextElementSibling.hidden;
        for (const h of headings) expand(h, h === head ? open : false);
        head.scrollIntoView({ block: "nearest" });
      }),
  );
  $("#findTopic").oninput = (e) => {
    const q = clean(e.target.value);
    nodes.forEach((el) => {
      el.hidden = !clean(el.textContent).includes(q);
      const details = [...el.querySelectorAll(".nuance")];
      const filtered = details.filter((x) => clean(x.textContent).includes(q));
      for (const section of details)
        section.hidden =
          !!q && filtered.length > 0 && !filtered.includes(section);
    });
    for (const head of headings) {
      const visible = head.nextElementSibling.querySelector(
        "details:not([hidden])",
      );
      head.parentElement.hidden = !visible;
      expand(head, !!q && !!visible);
    }
    const count = nodes.filter((el) => !el.hidden).length;
    $("#topicCount").textContent = q
      ? count === 1
        ? "1 tema"
        : count + " temas"
      : "";
  };
}
function practiceQueue(list, level, exact = false) {
  const ratio = learning(deck, { ...d, level }).slots;
  const random = shuffle(
    list.filter((c) => !level || !exact || c.v.level === level),
  );
  const unique = [
    ...new Map(
      random
        .filter(
          (c) => !level || levels.indexOf(c.v.level) <= levels.indexOf(level),
        )
        .map((c) => [c.v.id, c]),
    ).values(),
  ];
  const first = interleave(
    unique,
    level,
    10,
    0,
    Math.floor(Math.random() * Math.max(1, levels.indexOf(level))),
    ratio,
  );
  const used = new Set(first.map((c) => c.id));
  return first.concat(
    interleave(
      random.filter((c) => !used.has(c.id)),
      level,
      10 - first.length,
      first.length,
      0,
      ratio,
    ),
  );
}
import { regime, verbs, tags, levels, modes, cards, times } from "./content.js";
import {
  dailyPlan,
  interleave,
  check,
  norm,
  review,
  recall,
} from "./memory.js";
const demoMode = new URLSearchParams(location.search).get("demo") === "90";
const { read, save, validate, reset } = await import(
  demoMode ? "./demo.js" : "./data.js"
);
if (demoMode) {
  document
    .querySelector("header")
    .insertAdjacentHTML(
      "beforebegin",
      '<div class="demo"><b>Simulación · 90 días</b><a href="./">Salir de la demo ×</a></div>',
    );
}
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
  sides: "M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5",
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
  deck = [...cards(all), ...drills, ...additional];
  document.documentElement.dataset.theme = d.theme;
};
const day = (x) => new Date(x).toLocaleDateString("sv-SE");
const today = () => d.log.filter((e) => day(e.time) === day(Date.now()));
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
const menu = $("#sections"),
  toggle = $("#menuToggle");
function setMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
toggle.onclick = () => setMenu(menu.hidden);
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener("focusin", (e) => {
  if (!menu.contains(e.target) && e.target !== toggle) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (
    ["ArrowLeft", "ArrowRight"].includes(e.key) &&
    !e.repeat &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    !$("dialog") &&
    menu.hidden
  ) {
    const button = $(
      '.dual [data-a="choice"][data-k="' +
        (e.key === "ArrowLeft" ? 0 : 1) +
        '"]',
    );
    if (button) {
      e.preventDefault();
      button.click();
      return;
    }
  }
  if (e.key === "Escape" && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
function show(html, tab = "hoy") {
  stopSpeech();
  setMenu(false);
  $("nav").innerHTML = Object.entries(names)
    .map(
      ([k, v]) =>
        `<a href="#${k}" ${tab === k ? 'aria-current="page"' : ""}>${icon(k)}${v}</a>`,
    )
    .join("");
  main.innerHTML = html;
  $("#quick").innerHTML = options(levelopts, d.level, "Todos");
  $("#quick").disabled = !$(".hero");
  $(".lang").hidden = !$(".hero");
  $("#quick").onchange = async (e) => {
    d.level = e.target.value;
    await persist();
    home();
  };
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
const flyer = `<svg class="fly" viewBox="0 0 310 120" aria-hidden="true">
<path d="M0 94Q33 89 51 59C82 3 108 74 68 75S52 12 135 47Q157 56 185 50" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 6"/>
<g class="bird"><path fill="#1a1b19" d="M167 4Q219 6 236 42Q254 21 270 42L294 48L267 54Q253 83 201 69L162 90L179 64L150 44L201 52Q176 35 167 4"/>
<path d="M180 14Q217 32 224 54M193 25L203 23M204 34L215 32M215 44L224 42" stroke="#fff9df" stroke-width="2.5" fill="none"/>
<circle cx="259" cy="43" r="3" fill="white"/>
<g transform="rotate(16 260 65)" stroke="#191914" stroke-width="2.5" stroke-linejoin="round"><path fill="#ff683b" d="M237 60h56v39h-56z"/><path d="M237 99l27-23 29 23M237 60l28 22 28-22" fill="#ff8052"/></g></g></svg>`;
function practiceList() {
  return `<aside>${flyer}<h2>Práctica libre</h2>
 ${btn("sides", icon("sides") + "Elegir entre dos" + icon("arrow"), "row")}
 ${[
   ["chat", 3],
   ["pen", 12],
   ["audio", 8],
 ]
   .map(([i, k]) =>
     btn("practice", icon(i) + modes[k] + icon("arrow"), "row", k),
   )
   .join("")}
 ${btn("mix", "Todos los ejercicios " + icon("arrow"), "link")}</aside>`;
}
const installed = () =>
  matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;
const ios = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (ios() && installed()) document.documentElement.classList.add("ios-app");
function dialog(title, content, confirmLabel, accept, destructive = false) {
  const el = document.createElement("dialog");
  el.setAttribute("aria-labelledby", "dialogTitle");
  el.innerHTML = `<form method="dialog"><h2 id="dialogTitle">${title}</h2>${content}<button class="primary wide ${destructive ? "danger" : ""}" value="yes">${confirmLabel}</button>${accept ? `<button class="link wide" ${destructive ? "autofocus" : ""} value="no">${destructive ? "Cancelar" : "Ahora no"}</button>` : ""}</form>`;
  document.body.append(el);
  el.onclose = () => {
    el.remove();
    if (el.returnValue === "yes") accept?.();
  };
  el.showModal();
}
function introduce() {
  const el = document.createElement("dialog");
  el.setAttribute("aria-labelledby", "helloTitle");
  el.innerHTML = `<form method="dialog"><img src="icon.png" alt="" width="50" height="50"><h2 lang="de" id="helloTitle">Wie heißt du?</h2>
  <label>¿Cómo te llamas?<input id="helloName" maxlength="30" autocomplete="given-name" placeholder="Tu nombre" required pattern=".*\\S.*"></label>
  <button class="primary wide" value="save">Empezar</button><button class="link wide" formnovalidate value="skip">Ahora no</button></form>`;
  document.body.append(el);
  el.onclose = async () => {
    const name =
      el.returnValue === "save" ? el.querySelector("input").value : "";
    el.remove();
    localStorage.setItem("wortzeit.introduced", "1");
    await saveName(name).catch(() =>
      notice("No se pudo guardar el nombre para los avisos."),
    );
    offerReminder(d, notice).catch(() => {});
    welcome().catch(() =>
      notice("No se pudo enviar el saludo. Prueba en Ajustes."),
    );
  };
  el.showModal();
}
function installHelp() {
  const share =
    '<svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V2m-5 5 5-5 5 5M6 10H3v12h18V10h-3"/></svg>';
  const embedded =
    /GSA\/|googlequicksearchbox|; wv\)|Instagram|FBAN|FBAV/i.test(
      navigator.userAgent,
    );
  const steps =
    (embedded
      ? "<li>Abre el enlace en <b>Chrome</b> desde el menú de la app.</li>"
      : "") +
    (ios()
      ? "<li>Pulsa " +
        share +
        " <b>Compartir</b>.</li><li>Elige <b>Añadir a pantalla de inicio</b> y pulsa <b>Añadir</b>.</li>"
      : "<li>Abre el menú ⋮ del navegador.</li><li>Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b> y confirma.</li>");
  dialog(
    "Wortzeit en tu móvil",
    `<img class="installLogo" src="icon.png" alt=""><p>Ábrela desde la pantalla de inicio y estudia sin conexión.</p><ol>${steps}</ol>`,
    "Entendido",
    () => {},
  );
}
function habitMark() {
  const s = streak(d.log);
  return `<button class="heat" data-a="habit" aria-label="Racha de ${s.count} días, ${s.ice} congeladores">🔥 ${s.count} <span aria-hidden="true">${[0, 1].map((i) => '<i class="' + (i >= s.ice ? "empty" : "") + '">🧊</i>').join("")}</span></button>`;
}
function showStreak() {
  const s = streak(d.log);
  const days = Array.from({ length: 7 }, (_, i) => {
    const t = new Date();
    t.setDate(t.getDate() + i - 6);
    const day = localDay(t);
    return `<span>${t.toLocaleDateString("es-ES", { weekday: "narrow" })}<b>${s.studied.has(day) ? "🔥" : s.frozen.has(day) ? "🧊" : "·"}</b></span>`;
  }).join("");
  dialog(
    s.count + " " + (s.count === 1 ? "día" : "días") + " de racha",
    `<div class="week">${days}</div><p>${s.active ? "Hoy ya has practicado." : "Guarda una respuesta para sumar hoy."}</p><p>🧊 ${s.ice} de 2 disponibles · Mejor racha: ${s.best}</p><p>Un congelador protege un día de descanso sin sumar puntos. Al perder la racha vuelves a tener dos.</p>`,
    "Listo",
  );
}
function askReset() {
  if (demoMode) return;
  dialog(
    "¿Borrar tus datos?",
    `<p>Se eliminarán ${d.log.length} respuestas, ${d.custom.length} tarjetas personales, la racha, los repasos y los ajustes de esta instalación.</p><p>Esta acción no se puede deshacer.</p>`,
    "Borrar y volver a B1.2",
    async () => {
      try {
        await clearReminder();
        await clearName();
        d = await reset();
        clearSpeech();
        localStorage.removeItem("wortzeit.intro");
        localStorage.removeItem("wortzeit.introduced");
        localStorage.setItem("wortzeit.reset", crypto.randomUUID());
        level = search = cat = shelf = lastVerb = "";
        bookPage = 0;
        refresh();
        history.replaceState(null, "", "#hoy");
        home();
        notice("Datos borrados");
      } catch {
        notice("Comprueba la conexión y vuelve a intentar el borrado.");
      }
    },
    true,
  );
}

function home() {
  let n = today().length;
  queue = dailyPlan(deck, d, n >= d.goal ? 5 : d.goal - n);
  idx = score = 0;
  answer = null;
  let pending = queue.filter((c) => d.states[c.id]).length;
  let reinforcement = queue.filter(
    (c) => !d.states[c.id] && d.level && c.v.level && c.v.level !== d.level,
  ).length;
  let sub = queue.length
    ? [
        pending ? pending + " de repaso" : "",
        queue.length - pending - reinforcement
          ? queue.length - pending - reinforcement + " nuevas"
          : "",
        reinforcement ? reinforcement + " de refuerzo" : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "Vuelve cuando tengas repasos";
  let date = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  show(`<div class="desk"><div class="hero"><div class="daily"><small class="date">${date}</small>${habitMark()}</div><div class="top"><h1>${n >= d.goal ? "¡Meta cumplida!" : queue.length ? "Sesión de hoy" : "Todo al día"}</h1><a class="goal" href="#progreso" aria-label="${n} de ${d.goal} respuestas. Ver progreso">${n}<span>/ ${d.goal}</span></a></div>
${meter(n, d.goal)}<div class="sub">${sub}</div>
${queue.length && n < d.goal ? sheet(queue[0]) : `<div class="end">${flyer}${queue.length ? btn("start", "Practicar " + queue.length + " más " + icon("arrow"), "primary") : btn("mix", "Elegir ejercicio", "primary")}</div>`}</div>${practiceList()}</div>`);
  bindForm();
}
function meter(n, total) {
  return `<div class="meter" role="progressbar" aria-label="Respuestas" aria-valuenow="${Math.min(n, total)}" aria-valuemin="0" aria-valuemax="${total}" style="--units:${Math.min(30, total)}"><div style="width:${Math.min(100, (n * 100) / total)}%"></div></div>`;
}
function clue(c) {
  const words = c.a.replace(/[.,!?]/g, "").split(/\s+/);
  return `<details id="clue"><summary>Necesito una pista</summary>Empieza por <b lang="de">${esc(words[0])}</b>. El modelo tiene ${words.length} palabras. <p lang="de">${esc(shuffle(words.slice(1)).join(" · "))}</p></details>`;
}
function sheet(c) {
  if (c.sides) {
    choices = shuffle(c.options);
    return `<section class="study dual"><div class="ribbon"><small>A dos bandas</small><span class="source">${c.v.level}</span></div>
  <div class="prompt"><h2 class="long" lang="de">${esc(c.q)}</h2><p>Desliza la tarjeta o toca una opción</p></div>
  <div id="response"><div class="directions">${choices.map((word, i) => btn("choice", '<span aria-hidden="true">' + (i ? "→" : "←") + '</span><b lang="de">' + esc(word) + "</b>", "direction", i)).join("")}</div><div class="tools">${btn("skip", "No lo sé", "link")}</div></div></section>`;
  }

  choices = shuffle(c.options || []);
  const label =
    {
      0: "Alemán → español",
      1: "Español → alemán",
      8: "Dictado",
      13: "Elegir entre dos",
    }[c.m] || modes[c.m];
  let size = c.q.length < 11 ? "short" : c.q.length < 20 ? "medium" : "long";
  return `<section class="study"><div class="ribbon"><small>${c.reason ? c.reason + " · " : ""}${label}</small><span class="source">${c.v.level || "Personal"}</span>${[0, 2, 4, 5, 7].includes(c.m) ? btn("audio", icon("audio") + '<span class="sr">Escuchar en alemán</span>', "listen", c.q) : ""}</div>
<div class="prompt"><h2 class="${size}" lang="${[0, 2, 3, 4, 5, 6, 7, 10, 11, 13].includes(c.m) ? "de" : "es"}">${esc(c.m === 8 ? "Escucha la frase" : c.q)}</h2>${[4, 7, 8, 9, 13].includes(c.m) ? "" : "<p>" + esc(c.h) + "</p>"}${c.m === 8 ? audio(c.a) : ""}</div>
<div id="response">${c.m === 12 ? clue(c) : ""}${choices.length ? choices.map((s, i) => btn("choice", esc(s), "option", i)).join("") : `<form id="write"><div class="entry">${c.m === 12 ? '<textarea rows="3" required maxlength="300" id="word" lang="de" aria-label="Tu respuesta" placeholder="Escribe en alemán…" autocorrect="off" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea>' : `<input id="word" enterkeyhint="done" required maxlength="300" aria-label="Tu respuesta" placeholder="Tu respuesta" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${c.m === 0 ? "es" : "de"}">`}<button aria-label="Comprobar" class="primary">${icon("arrow")}</button></div></form>`}
<div class="tools">${!choices.length && c.m !== 0 ? `<div class="keys">${[..."äöüß"].map((x) => btn("key", x, "", x)).join("")}</div>` : ""}${btn("skip", "No lo sé", "link")}</div></div></section>`;
}
function bindForm() {
  if ($(".dual")) bindSwipe($(".dual"), idx === 0);
  if ($("#clue"))
    $("#clue").ontoggle = (e) => {
      if (e.target.open) e.target.dataset.used = "1";
    };
  if ($("#word")) {
    $("#word").addEventListener("focus", fitInput);
    if ($("#word").tagName === "TEXTAREA")
      $("#word").onkeydown = (e) => {
        if (e.key === "Enter" && !e.isComposing && !e.shiftKey) {
          e.preventDefault();
          $("#write").requestSubmit();
        }
      };
  }

  if ($("#write"))
    $("#write").onsubmit = (e) => {
      e.preventDefault();
      if ($("#word").value.trim()) reveal($("#word").value);
    };
}
function fitInput() {
  if (
    !matchMedia("(max-width:760px)").matches ||
    document.activeElement !== $("#word")
  )
    return;
  requestAnimationFrame(() => {
    const area = $("#write");
    if (!area) return;
    const bounds = area.getBoundingClientRect(),
      vp = window.visualViewport;
    const bottom = vp ? vp.offsetTop + vp.height : innerHeight;
    if (bounds.bottom > bottom - 66)
      window.scrollBy(0, bounds.bottom - bottom + 66);
  });
}
window.visualViewport?.addEventListener("resize", fitInput);
function question() {
  answer = null;
  if (idx === queue.length)
    return show(
      `<section class="narrow end">${flyer}<small>Fin de sesión</small><div>${habitMark()}</div><h1>${score} de ${idx} aciertos</h1><p>Tus próximos repasos ya están programados.</p>${score < idx ? btn("sessionErrors", "Revisar los " + (idx - score) + " fallos de esta sesión", "soft") : ""}${btn("home", "Volver al inicio", "primary")}<a href="#progreso">Ver progreso</a></section>`,
    );
  show(
    `<div class="narrow focus"><div class="top"><b>${idx + 1} / ${queue.length}</b>${btn("home", "Salir ×", "link")}</div>${meter(idx, queue.length)}${sheet(queue[idx])}</div>`,
  );
  bindForm();
}

let shelf = "",
  bookPage = 0,
  lastVerb = "";
function pager(part, move) {
  if (part.count <= 1) return "";
  return `<div class="pager"><button data-move="${move}" data-delta="-1" ${part.page ? "" : "disabled"}>← Anterior</button><span aria-live="polite">${part.page + 1} / ${part.count}</span><button data-move="${move}" data-delta="1" ${part.page + 1 < part.count ? "" : "disabled"}>Siguiente →</button></div>`;
}
function library() {
  show(
    `<div class="narrow collection"><div class="top"><h1>Biblioteca</h1>${btn("new", "+ Añadir", "primary")}</div>
  ${btn("guide", icon("biblioteca") + "Gramática · 23 temas " + icon("arrow"), "row")}
  <input type="search" id="search" aria-label="Buscar en alemán o español" placeholder="Buscar en alemán o español" value="${esc(search)}">
  <div class="filters"><select id="level" aria-label="Nivel">${options(levelopts, level, "Todos los niveles")}</select><select id="cat" aria-label="Categoría">${options(tags, cat, "Categorías")}</select></div>
  <div class="top"><p id="results" class="muted" aria-live="polite"></p><button class="link" id="clearSearch">Limpiar</button></div><div id="list"></div></div>`,
    "biblioteca",
  );
  const reset = () => {
    bookPage = 0;
    shelf = "";
    listing();
  };
  $("#search").oninput = (e) => {
    search = e.target.value;
    reset();
  };
  $("#level").onchange = (e) => {
    level = e.target.value;
    if (level && cat === "U") cat = $("#cat").value = "";
    reset();
  };
  $("#cat").onchange = (e) => {
    cat = e.target.value;
    if (cat === "U") level = $("#level").value = "";
    reset();
  };
  $("#clearSearch").onclick = () => {
    level = search = cat = "";
    shelf = "";
    bookPage = 0;
    library();
  };
  listing();
}
function listing() {
  const target = $("#list"),
    query = clean(search);
  const list = all.filter(
    (v) =>
      (!level || level === v.level) &&
      v.type.includes(cat) &&
      clean(v.de + " " + v.es).includes(query),
  );
  const flat = !!query || !!level || cat === "U";
  const label = (n) => (n === 1 ? "1 ficha" : n + " fichas");
  $("#results").textContent = label(list.length);
  $("#clearSearch").hidden = !(level || search || cat);
  function rows(data) {
    const part = pageOf(data, bookPage);
    bookPage = part.page;
    return (
      part.items
        .map((v) =>
          btn(
            "detail",
            `<span class="badge">${v.level || "Tú"}</span><span lang="de">${esc(v.de)}</span><em>${esc(v.es)}</em>${icon("arrow")}`,
            "line",
            v.id,
          ),
        )
        .join("") + pager(part, "library")
    );
  }
  const order = [...new Set([d.level, "U", ...levels].filter(Boolean))];
  target.innerHTML = !list.length
    ? "<p>Prueba con otros filtros.</p>"
    : flat
      ? rows(list)
      : order
          .map((l) => {
            const group = list.filter((v) => (v.level || "U") === l);
            return !group.length
              ? ""
              : `<details class="shelf" data-level="${l}" ${shelf === l ? "open" : ""}><summary>${l === "U" ? "Mis tarjetas" : l}${l === d.level ? " <span class='current'>Tu nivel</span>" : ""}<span class="qty">${label(group.length)}</span></summary>${shelf === l ? rows(group) : ""}</details>`;
          })
          .join("");
  for (const el of target.querySelectorAll("summary"))
    el.onclick = (e) => {
      e.preventDefault();
      const l = el.parentElement.dataset.level;
      shelf = shelf === l ? "" : l;
      bookPage = 0;
      listing();
      const summary = target.querySelector('[data-level="' + l + '"] summary');
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ block: "nearest" });
    };
  target.onclick = (e) => {
    const b = e.target.closest("[data-move]");
    if (!b) return;
    bookPage += Number(b.dataset.delta);
    listing();
    topOfList(target);
  };
}
function topOfList(target) {
  const first = target.querySelector(".line,.issue summary,.event");
  if (first) {
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: "start" });
  }
}
const info = (v) =>
  `<div class="example"><strong lang="de">${esc(v.sentence)}</strong><p>${esc(v.tr)}</p>${v.prep ? `<b>${v.prep} + ${v.cas}</b>` : ""}</div>`;
function pairExplanation(c) {
  const ordered = [c.options.indexOf(c.a), 1 - c.options.indexOf(c.a)];
  return `<div class="example contrast"><p>${esc(c.rule)}</p>${ordered
    .map((i) => {
      const word = c.options[i];
      const sentence = c.examples[i];
      const pos = sentence.lastIndexOf(" " + word);
      if (pos < 0) return `<p lang="de">${esc(sentence)}</p>`;
      return `<p lang="de">${esc(sentence.slice(0, pos + 1))}<mark>${esc(word)}</mark>${esc(sentence.slice(pos + word.length + 1))}</p>`;
    })
    .join("")}</div>`;
}
function parallel(v) {
  return pairs
    .filter((c) => c.v.id === v.id)
    .map(
      (c) =>
        `<details><summary>Comparar con ${verbs.find((x) => x.id === c.other).de}</summary>${pairExplanation(c)}${btn("one", "Probar el contraste", "soft", c.id)}</details>`,
    )
    .join("");
}
function detail(v) {
  show(
    `<div class="narrow">${btn("back", "← Biblioteca", "link")}<div class="panel"><small>${v.level ? v.level + " · Nivel orientativo" + (v.goetheA1 ? " · También en la lista A1 del Goethe-Institut" : "") : "Personal"}</small><h1 lang="de">${esc(v.de)}</h1><p>${esc(v.es)}</p>${audio(v.de)}
${
  v.mask
    ? `<p>${[...v.type].map((t) => tags[t]).join(" · ")}</p>${tensePanel(v)}
${v.type.includes("M") ? '<p>La tabla muestra el modal usado solo. Si acompaña a otro verbo, en el Perfekt se usan dos infinitivos. Por ejemplo, <i lang="de">er hat gehen müssen</i> significa «tuvo que irse».</p>' : ""}
${["stehen", "liegen", "sitzen"].includes(v.de) ? "<p>Esta ficha usa haben. También se usa sein en el sur de Alemania, Austria y Suiza.</p>" : v.de === "bewegen" && v.prep ? "<p>Para motivar también se documentan bewegte y bewegt. Aquí se practica la variante fuerte.</p>" : v.de === "fahren" ? "<p>Con desplazamiento se usa sein. Con objeto directo también puede llevar haben.</p>" : ""}
${info(v)}${audio(v.sentence)}${notes(v)}${parallel(v)}${btn("one", "Escribir la frase", "link", v.id + ":12")}`
    : btn("edit", "Editar", "soft", v.id) +
      btn("delete", "Eliminar", "soft", v.id)
}
</div>${btn("only", "Practicar esta ficha", "primary wide", v.id)}</div>`,
    "biblioteca",
  );
  if ($("#tense"))
    $("#tense").onchange = (e) => {
      $("#forms").innerHTML = table(v, +e.target.value);
    };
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
    shelf = "";
    bookPage = 0;
    cat = "U";
    level = search = "";
    library();
  };
}
function practice() {
  show(`<div class="narrow"><h1>Todos los ejercicios</h1>
 <div class="panel"><label>Ejercicio<select id="mode">${options(modes, String(mode), "Combinar ejercicios sin dictado")}</select></label>
 <label>Nivel<select id="lv">${options(levelopts, d.level, "Todos")}</select></label><label class="exact"><input type="checkbox" id="exact">Solo el nivel elegido</label>
 <label id="category">Tipo de verbo<select id="ct"></select></label>
 ${btn("go", "Empezar", "primary wide")}<p id="available" role="status"></p></div>${btn("home", "Volver", "link")}</div>`);
  const lv = $("#lv"),
    kind = $("#mode"),
    ct = $("#ct"),
    exact = $("#exact");
  function update() {
    exact.disabled = !lv.value;
    if (!lv.value) exact.checked = false;
    const pool = deck.filter(
      (c) =>
        (kind.value === "" ? c.m !== 8 : c.m === +kind.value) &&
        (!lv.value ||
          (!c.v.level
            ? !exact.checked
            : exact.checked
              ? c.v.level === lv.value
              : levels.indexOf(c.v.level) <= levels.indexOf(lv.value))),
    );
    const possible = Object.fromEntries(
      Object.entries(tags).filter(([k]) =>
        pool.some((c) => c.v.type.includes(k)),
      ),
    );
    ct.innerHTML = options(possible, ct.value, "Todos");
    $("#category").hidden = Object.keys(possible).length === 0;
    const count = pool.filter((c) => c.v.type.includes(ct.value)).length;
    const go = $('[data-a="go"]');
    go.disabled = !count;
    go.textContent = count
      ? "Practicar " +
        Math.min(10, count) +
        (count === 1 ? " tarjeta" : " tarjetas")
      : "Empezar";
    $("#available").textContent = count
      ? ""
      : "No hay tarjetas para este nivel. Prueba a incluir niveles anteriores.";
  }
  for (const field of [lv, kind, ct, exact]) field.onchange = update;
  update();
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
    hinted: !!$("#clue")?.dataset.used,
    input,
    error,
    q: c.m === 8 ? "Dictado" : c.m === 2 ? c.q + " · " + c.h : c.q,
    answer: c.a,
  };
  const card = $(".study");
  if (card.classList.contains("dual")) {
    card.onpointerdown = card.onpointermove = card.onpointerup = null;
    card.classList.remove("dual");
    card.style.transform = "";
    card.removeAttribute("data-lean");
  }
  card.classList.add(error ? "again" : "right");
  $("#response").innerHTML =
    `<div role="status"><b>${error ? (c.m === 12 ? "Una posible respuesta" : "Para repasar") : "¡Correcto!"}</b>${input && error ? `<p>Tu respuesta · ${esc(input)}</p>` : ""}<h2>${esc(c.a)}</h2>${other ? "<p>" + esc(other.de) + " · " + esc(other.es) + "</p>" : ""}${c.m === 12 && error ? "<p>" + sentenceHint(input, c) + "</p>" : ""}${c.m === 13 ? pairExplanation(c) : v.mask && c.m !== 12 ? info(v) : ""}${c.m === 13 ? audio(c.examples[c.options.indexOf(c.a)]) : c.lesson ? `<div class="example"><strong>${c.lesson.title}</strong><p>${c.lesson.rule}</p>${c.lesson.es && c.m !== 12 ? "<p>" + c.lesson.es + "</p>" : ""}</div>${audio(c.m === 12 ? c.a : c.q.includes("___") ? c.q.replace("___", c.a) : c.q)}` : audio(v.sentence || v.de) + notes(v)}</div>
${error ? btn("grade", "Guardar fallo y seguir", "primary wide", 1) + (input && [0, 1, 7, 8, 12, 10].includes(c.m) ? btn("grade", "Aceptar mi variante", "link", 3) : "") : `<p>${answer.hinted ? "Con pista · se guardará como difícil" : "¿Cuánto te ha costado?"}</p><div class="grades">${(answer.hinted ? ["Continuar"] : ["Mucho", "Normal", "Poco"]).map((t, i) => btn("grade", t, "soft", i + 2)).join("")}</div>`}`;
  $("#response button[data-a=grade]").focus({ preventScroll: true });
  const section = $(".study");
  if (section.getBoundingClientRect().height > innerHeight - 100)
    $("#response").scrollIntoView({ block: "start" });
  else section.scrollIntoView({ block: "nearest" });
}

function consolidation() {
  const r = delayed(deck, d),
    next = d.level && levels[levels.indexOf(d.level) + 1];
  return `<section class="panel"><h2>Recuerdo en otro día</h2>
 ${r.total ? `<p><b>${r.correct} de ${r.total}</b> en ${d.level || "todos los niveles"} sin pista</p><div class="retention"><span style="width:${(100 * r.correct) / r.total}%"></span></div><p>${r.days} días de repaso · ${r.skills} tipos de ejercicio · ${r.writing} frases</p>` : "<p>Vuelve a practicar una tarjeta otro día para medir lo que recuerdas.</p>"}
 ${r.ready && next ? `<p>Ya puedes probar ${next}. Los repasos anteriores se conservan.</p>${btn("advance", "Probar " + next, "primary", next)}` : ""}
 <details><summary>Cómo se mide</summary><p>De cada tarjeta se cuenta el primer intento del último día de repaso posterior al día en que la aprendiste. Repetirla de inmediato no sube este resultado.</p><p>Para sugerirte otro nivel buscamos al menos 30 tarjetas, 85 % de aciertos sin pista, 3 días de repaso, 4 tipos de ejercicio acertados y 3 frases completas. Es una orientación de estudio. Puedes cambiar de nivel cuando quieras.</p></details></section>`;
}
function coaching() {
  const stats = learning(deck, d);
  const steps = followUps(deck, d);
  const challenge = (list) =>
    list.filter(
      (c) => !d.level || levels.indexOf(c.v.level) <= levels.indexOf(d.level),
    ).length;
  const hard = stats.focus,
    reviewable = stats.due;
  const common = hard
    ? deck.filter(
        (c) =>
          c.m === hard[0] &&
          stats.weak.get(c.v.id) &&
          (!d.level || levels.indexOf(c.v.level) <= levels.indexOf(d.level)),
      )
    : [];
  return `<section class="coach"><h2>Tu siguiente paso</h2>
 <details><summary>Cómo se reparte la sesión</summary><p>${stats.slots ? "De cada 10 tarjetas nuevas, unas <b>" + stats.slots + "</b> recuperan niveles anteriores. " + (stats.n < 10 ? "La mezcla se ajustará tras 10 respuestas." : "Se ha ajustado según tus últimas " + stats.n + " respuestas.") : "Estás practicando " + (d.level || "todos los niveles") + "."}</p>
 <p><b>${stats.consolidated}</b> tarjetas en repaso con un intervalo de al menos una semana.</p></details>
 ${reviewable.length ? btn("due", "Repasar " + Math.min(10, reviewable.length) + " de " + reviewable.length, "primary") : ""}
 ${common.length ? `<p>Has tenido más dificultades con «${modes[hard[0]]}» (${hard[1]} ${hard[1] === 1 ? "fallo" : "fallos"}).</p>${btn("weak", "Reforzar este ejercicio " + icon("arrow"), "link", hard[0])}` : ""}
 ${challenge(steps.hard) ? btn("step", "Practicar errores de varios días " + icon("arrow"), "row", "hard") : ""}
 ${challenge(steps.stretch) ? btn("step", "Un paso más · aplicar lo aprendido " + icon("arrow"), "row", "stretch") : ""}
 </section>`;
}
function historyView() {
  const groups = mistakes(d.log, deck);
  const recurring = patterns(d.log);
  for (const g of groups) g.recurring = recurring.get(g.id)?.failed >= 2;
  let state = groups.some((g) => g.pending) ? "pending" : "all",
    pg = 0;
  const counts = {
    pending: groups.filter((g) => g.pending).length,
    repeated: groups.filter((g) => g.recurring).length,
    solved: groups.filter((g) => !g.pending).length,
    all: groups.length,
  };
  const kinds = Object.fromEntries(
    [
      ...new Set(groups.map((g) => g.card?.m).filter((k) => k !== undefined)),
    ].map((k) => [k, modes[k]]),
  );
  show(
    `<div class="narrow collection">${btn("toProgress", "← Progreso", "link")}<h1>Errores</h1>
 <input id="findError" type="search" aria-label="Buscar en errores" placeholder="Buscar pregunta o respuesta">
 <div class="filters"><select id="errorStatus" aria-label="Estado">${options({ pending: "Pendientes", repeated: "Recurrentes", solved: "Corregidas", all: "Todas" }, state, "").replace('<option value=""></option>', "")}</select>
 <select id="errorMode" aria-label="Ejercicio">${options(kinds, "", "Ejercicios")}</select></div>
 <div class="top"><p class="muted" id="errorCount" aria-live="polite"></p><button id="reviewErrors" class="link"></button></div>
 <p id="recurrenceHelp" class="muted" hidden>Fallaste el primer intento en dos días distintos. Acertar a la primera sin pistas en otros dos días saca la tarjeta de este grupo.</p><div id="issues"></div></div>`,
    "progreso",
  );
  const area = $("#issues");
  const stamp = (e) =>
    new Date(e.time).toLocaleString("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  function render() {
    const q = clean($("#findError").value),
      m = $("#errorMode").value;
    $("#recurrenceHelp").hidden = state !== "repeated";
    const matches = groups.filter(
      (g) =>
        (state === "all" ||
          (state === "repeated"
            ? g.recurring
            : g.pending === (state === "pending"))) &&
        (m === "" || g.card?.m === Number(m)) &&
        g.search.includes(q),
    );
    const part = pageOf(matches, pg);
    pg = part.page;
    $("#errorCount").textContent =
      matches.length + " de " + counts[state] + " tarjetas";
    const practice = matches
      .map((g) => g.card)
      .filter(Boolean)
      .slice(0, 10);
    const review = $("#reviewErrors");
    review.hidden = !practice.length;
    review.textContent = "Practicar " + practice.length + " →";
    review.onclick = () => begin(practice);
    area.innerHTML =
      part.items
        .map(
          (g, i) =>
            `<details class="issue" name="issues"><summary><span><b>${esc(g.last.q)}</b><em>${g.recurring ? "Recurrente" : g.pending ? "Pendiente" : "Corregida"} · ${g.events.length === 1 ? "1 fallo" : g.events.length + " fallos"} · ${stamp(g.last)}</em></span></summary><div class="events"></div></details>`,
        )
        .join("") + pager(part, "issues") ||
      "<p>No hay errores con estos filtros.</p>";
    area.querySelectorAll(".issue").forEach((el, i) => {
      const g = part.items[i],
        box = el.querySelector(".events");
      function events(page) {
        const sub = pageOf(g.events, page, 3);
        box.innerHTML =
          sub.items
            .map(
              (e) =>
                `<div class="event" tabindex="-1"><small>${esc(e.error)} · ${stamp(e)}</small><p>Tu respuesta · <del>${esc(e.input || "Sin respuesta")}</del></p><p>Solución · <b>${esc(e.answer)}</b></p></div>`,
            )
            .join("") +
          pager(sub, "events") +
          (g.card ? btn("one", "Practicar esta tarjeta", "soft", g.id) : "");
        box.onclick = (e) => {
          const b = e.target.closest('[data-move="events"]');
          if (b) {
            events(sub.page + Number(b.dataset.delta));
            topOfList(box);
          }
        };
      }
      el.ontoggle = () => {
        if (el.open) {
          for (const other of area.querySelectorAll("details[open]"))
            if (other !== el) other.open = false;
          events(0);
        }
      };
    });
  }
  area.onclick = (e) => {
    const b = e.target.closest('[data-move="issues"]');
    if (b) {
      pg += Number(b.dataset.delta);
      render();
      topOfList(area);
    }
  };
  $("#findError").oninput =
    $("#errorStatus").onchange =
    $("#errorMode").onchange =
      () => {
        state = $("#errorStatus").value;
        pg = 0;
        render();
      };
  render();
}

function progress() {
  const pending = mistakes(d.log, deck).filter((g) => g.pending).length;
  let l = d.log,
    fail = l.filter((e) => e.error),
    states = Object.values(d.states),
    recent = l.slice(-30);
  let ret = states.filter((s) => s.state === 2);
  let next = states.map((s) => +new Date(s.due)).sort((a, b) => a - b)[0];
  show(
    `<div class="narrow progress"><h1>Tu progreso</h1><div class="grid">${[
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
<div class="reviewNow"><div><h2>Errores</h2><p>${pending === 1 ? "1 tarjeta pendiente" : pending + " tarjetas pendientes"}</p></div>${pending ? btn("retry", "Practicar " + Math.min(pending, 10), "primary") : ""}</div>
${fail.length ? btn("history", "Historial de errores (" + fail.length + ") " + icon("arrow"), "row") : "<p>Aún no hay errores.</p>"}
${coaching()}
${consolidation()}
<details><summary>Planificación y memoria</summary><p>FSRS estima el recuerdo de las tarjetas en fase de repaso. No incluye las que aún estás aprendiendo.</p><p>${next ? "Próximo repaso · " + (next <= Date.now() ? "Disponible ahora" : new Date(next).toLocaleString("es-ES")) : "Empieza una sesión para programar tus repasos."}</p></details></div>`,
    "progreso",
  );
}
const refreshSpeech = bindSpeech(notice);
function settings() {
  show(
    `<div class="narrow settings"><h1>Ajustes</h1><form id="prefs">${demoMode ? "" : '<label>Nombre<input id="firstName" maxlength="30" autocomplete="given-name"></label>'}<label>Ejercicios al día<input id="goal" type="number" min="1" max="100" required value="${d.goal}"></label>
<label>Nivel<select id="lv">${options(levelopts, d.level, "Todos")}</select></label>
<label>Apariencia<select id="theme">${options({ light: "Claro", dark: "Oscuro" }, d.theme, "Sistema")}</select></label><button class="primary wide">Guardar ajustes</button></form>
${
  demoMode
    ? ""
    : `<details id="voicePanel"><summary>Voz alemana</summary>
<label>Voz<select id="germanVoice"></select></label>
<label>Velocidad<select id="speechRate"><option value="0.8">0,8 ×</option><option value="0.9">0,9 ×</option><option value="1">Normal</option><option value="1.1">1,1 ×</option></select></label>
<button type="button" class="soft" id="previewVoice">${icon("audio")} Probar voz</button>
<p id="voiceTip" class="muted" hidden></p></details>
<details id="reminder"><summary>Aviso diario</summary><p>Solo si no has practicado. A partir de las 20 h en Madrid (21 h en verano).</p><p>Se guardan tu suscripción y la fecha de práctica.</p>
<button class="primary" id="alarmToggle">Activar</button> <button class="soft" id="testNotice" hidden>Probar aviso</button><div id="alarmStatus" role="status"></div></details>
${installed() ? "" : btn("install", "Instalar Wortzeit " + icon("arrow"), "row")}`
}
<section class="panel"><h2>Copia de seguridad</h2><p>Datos guardados en este dispositivo.</p>
${btn("export", "Exportar", "soft")}${btn("import", "Importar", "soft")}<input hidden type="file" id="file" accept=".json,application/json"></section>
<details><summary>Acerca de</summary><p>App didáctica para complementar tus clases de alemán.</p></details>
${demoMode ? "" : btn("reset", "Borrar datos de este dispositivo", "link erase")}</div>`,
    "ajustes",
  );
  $("#prefs").onsubmit = async (e) => {
    e.preventDefault();
    if (!demoMode)
      await saveName($("#firstName").value).catch(() =>
        notice("No se pudo actualizar el nombre de los avisos."),
      );
    d.goal = +$("#goal").value;
    d.theme = $("#theme").value || "auto";
    d.level = $("#lv").value;
    await persist();
    notice("Ajustes guardados");
  };
  if (demoMode) {
    $("#file").closest("section").innerHTML =
      "<p>Los cambios de esta demo son temporales. Al recargar se reinicia la simulación.</p>";
    return;
  }
  refreshSpeech();
  $("#firstName").value = firstName();
  bindReminder($("#reminder"), d);
  $("#file").onchange = async (e) => {
    let file = e.target.files[0];
    if (!file) return;
    let data;
    try {
      if (file.size > 25000000) throw Error();
      data = validate(
        JSON.parse(await file.text()),
        (custom) =>
          new Set(
            [...cards([...custom, ...verbs]), ...drills, ...additional].map(
              (c) => c.id,
            ),
          ),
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
async function action(a, k) {
  if (demoMode && ["import", "export"].includes(a)) return;
  let v = all.find((x) => x.id === k);
  switch (a) {
    case "step":
      begin(
        followUps(deck, d)
          [k].filter(
            (c) =>
              !d.level || levels.indexOf(c.v.level) <= levels.indexOf(d.level),
          )
          .slice(0, 5),
      );
      break;
    case "install":
      installHelp();
      break;
    case "habit":
      showStreak();
      break;
    case "reset":
      askReset();
      break;
    case "home":
      if (location.hash === "#hoy") home();
      else location.hash = "hoy";
      break;
    case "advance":
      if (levels.includes(k)) {
        d.level = k;
        await persist();
        location.hash = "hoy";
      }
      break;
    case "start":
      begin(
        today().length >= d.goal
          ? dailyPlan(deck, d, 5)
          : dailyPlan(deck, d, d.goal - today().length),
      );
      break;
    case "forms":
      begin(
        shuffle(
          deck.filter(
            (c) => c.v.id === k && c.m === 2 && c.tense === +$("#tense").value,
          ),
        ),
      );
      break;
    case "guide":
      guide();
      break;
    case "one":
      begin(deck.filter((c) => c.id === k));
      break;
    case "grammar":
      begin(
        k === "all"
          ? practiceQueue(drills, d.level)
          : drills.filter((c) => c.lesson.num === +k),
      );
      break;
    case "sides":
      begin(practiceQueue(pairs, d.level).map((c) => ({ ...c, sides: true })));
      break;
    case "mix":
      mode = "";
      practice();
      break;
    case "practice":
      {
        begin(
          practiceQueue(
            deck.filter((c) => c.m === +k),
            d.level,
          ),
        );
      }
      break;
    case "go": {
      mode = $("#mode").value;
      let lv = $("#lv").value,
        ct = $("#ct").value;
      if (mode === "10") ct = "";
      if (ct === "U") lv = "";
      const matches = deck.filter(
        (c) =>
          (mode === "" ? c.m !== 8 : c.m === +mode) && c.v.type.includes(ct),
      );
      const list = practiceQueue(matches, lv, $("#exact").checked);
      begin(mode === "13" ? list.map((c) => ({ ...c, sides: true })) : list);
      break;
    }
    case "sessionErrors": {
      const failed = new Set(
        d.log
          .slice(-idx)
          .filter((e) => e.error)
          .map((e) => e.id),
      );
      begin(queue.filter((c) => failed.has(c.id)));
      break;
    }
    case "due":
      begin(learning(deck, d).due.slice(0, 10));
      break;
    case "weak": {
      const stats = learning(deck, d);
      const pool = deck.filter(
        (c) =>
          c.m === +k &&
          stats.weak.get(c.v.id) &&
          (!d.level || levels.indexOf(c.v.level) <= levels.indexOf(d.level)),
      );
      begin(
        shuffle(pool)
          .sort((a, b) => stats.weak.get(b.v.id) - stats.weak.get(a.v.id))
          .slice(0, 5),
      );
      break;
    }
    case "history":
      historyView();
      break;
    case "toProgress":
      progress();
      break;
    case "retry": {
      let last = new Map(d.log.map((e) => [e.id, e.error]));
      let set = deck.filter((c) => last.get(c.id));
      if (!set.length) return notice("Ya has corregido los fallos pendientes.");
      begin(shuffle(set).slice(0, 10));
      break;
    }
    case "back":
      library();
      if (lastVerb) {
        const row = Array.from(document.querySelectorAll(".line")).find(
          (el) => el.dataset.k === lastVerb,
        );
        row?.focus();
        lastVerb = "";
      }
      break;
    case "detail":
      lastVerb = k;
      detail(v);
      break;
    case "only":
      begin(shuffle(deck.filter((c) => c.v === v && c.m !== 8)).slice(0, 10));
      break;
    case "audio":
      speak(k, notice);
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
    case "skip": {
      const card = $("main .study");
      if (!card || answer) break;
      const skip = a === "skip";
      const input = skip ? "" : choices[k];
      if (skip || queue[idx]?.sides)
        await leave(card, skip || +k === 0 ? -1 : 1);
      if (card.isConnected) reveal(input);
      break;
    }
    case "key": {
      let w = $("#word");
      w.setRangeText(k, w.selectionStart, w.selectionEnd, "end");
      w.focus();
      break;
    }
    case "grade": {
      if (!answer) return;
      let grade = answer.hinted && +k > 1 ? 2 : +k,
        time = new Date(),
        id = answer.id;
      if (grade > 1) {
        score++;
        answer.error = "";
      }
      d.states[id] = review(d.states[id], grade, time);
      const firstToday = !today().length;
      d.log.push({ ...answer, grade, time });
      answer = null;
      idx++;
      await persist();
      question();
      if (!demoMode) checkReminder(d).catch(() => {});
      if (firstToday) notice("🔥 " + streak(d.log).count + " · Día completado");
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
  if (
    !document.hidden &&
    menu.hidden &&
    $(".hero") &&
    !answer &&
    !document.querySelector("dialog[open]") &&
    !$("#word")?.value
  ) {
    d = await read();
    refresh();
    home();
  }
});
setInterval(() => {
  if (
    $(".hero") &&
    !document.hidden &&
    !answer &&
    !document.querySelector("dialog[open]") &&
    !$("#word")?.value &&
    menu.hidden &&
    !document.querySelector(
      "button:focus,a:focus,input:focus,textarea:focus,select:focus",
    )
  ) {
    let scroll = window.scrollY;
    home();
    window.scrollTo(0, scroll);
  }
}, 60000);
function route() {
  if (location.hash === "#reiniciar" && !demoMode) {
    settings();
    history.replaceState(null, "", "#ajustes");
    askReset();
    return;
  }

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
  if (!demoMode) {
    window.addEventListener("storage", (e) => {
      if (e.key === "wortzeit.reset") location.reload();
    });
    const remind = () => checkReminder(d).catch(() => {});
    setInterval(remind, 60000);
    window.addEventListener("focus", remind);
    window.addEventListener("online", remind);
    remind();
    if (
      $(".hero") &&
      installed() &&
      !firstName() &&
      !localStorage.getItem("wortzeit.introduced")
    )
      introduce();
    else if (installed()) {
      offerReminder(d, notice).catch(() => {});
      welcome().catch(() => {});
    }
    if ($(".hero") && !installed() && (ios() || navigator.maxTouchPoints > 0)) {
      try {
        if (!localStorage.getItem("wortzeit.intro")) {
          installHelp();
          localStorage.setItem("wortzeit.intro", "1");
        }
      } catch {}
    }
  }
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
