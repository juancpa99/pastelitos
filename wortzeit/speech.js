const key = "wortzeit.speech";
const rates = [0.8, 0.9, 1, 1.1];
const id = (v) => JSON.stringify([v.voiceURI, v.name, v.lang]);
const locale = (v) => v.lang.replaceAll("_", "-").toLowerCase();
function quality(v) {
  const label = v.name + " " + v.voiceURI;
  if (/premium|premi[uú]m|neural|natural|siri/i.test(label)) return 3;
  if (
    /enhanced|mejorad|verbessert|erweitert|hochwertig|amélior|avanzad/i.test(
      label,
    )
  )
    return 2;
  if (/compact|espeak|eloquence|robot|simplified|novelty/i.test(label))
    return 0;
  return 1;
}
const rank = (v) =>
  quality(v) * 10 +
  (locale(v) === "de-de" ? 5 : 0) +
  (v.default ? 2 : 0) +
  (v.localService ? 1 : 0);
export function german(list, online = true) {
  return list
    .filter((v) => /^de(-|$)/.test(locale(v)) && (online || v.localService))
    .sort((a, b) => rank(b) - rank(a));
}
export function selectVoice(list, preferred, online = true) {
  const choices = german(list, online);
  return (
    choices.find((v) => id(v) === preferred) ||
    choices.find((v) => v.localService) ||
    choices[0]
  );
}
function prefs() {
  try {
    const p = JSON.parse(localStorage.getItem(key));
    if (typeof p?.voice === "string" && rates.includes(p.rate)) return p;
  } catch {}
  return { voice: "", rate: 1 };
}
export function clearSpeech() {
  stopSpeech();
  localStorage.removeItem(key);
}
let current;
export function stopSpeech() {
  if (!current) return;
  current = null;
  window.speechSynthesis?.cancel();
}
export function speak(text, notice) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance)
    return notice("Este navegador no admite lectura en voz alta.");
  stopSpeech();
  const p = prefs(),
    list = synth.getVoices();
  const voice = selectVoice(list, p.voice, navigator.onLine);
  if (!voice && list.length)
    return notice(
      "No hay una voz alemana disponible. Revisa Ajustes → Voz alemana.",
    );
  function play(v, retry) {
    const u = new SpeechSynthesisUtterance(text.trim());
    u.lang = v?.lang.replaceAll("_", "-") || "de-DE";
    if (v) u.voice = v;
    u.rate = p.rate;
    current = u;
    u.onend = () => {
      if (current === u) current = null;
    };
    u.onerror = (e) => {
      if (current !== u) return;
      current = null;
      if (["canceled", "interrupted"].includes(e.error)) return;
      const fallback =
        retry &&
        german(synth.getVoices(), false).find(
          (other) => !v || id(other) !== id(v),
        );
      if (fallback) return play(fallback, false);
      notice("No se pudo reproducir. Prueba otra voz alemana en Ajustes.");
    };
    try {
      synth.speak(u);
    } catch {
      u.onerror({ error: "unavailable" });
    }
  }
  play(voice, true);
}
export function bindSpeech(notice) {
  const synth = window.speechSynthesis;
  const refresh = () => {
    const select = document.querySelector("#germanVoice");
    if (!select) return;
    const speed = document.querySelector("#speechRate"),
      test = document.querySelector("#previewVoice"),
      tip = document.querySelector("#voiceTip");
    const list = synth?.getVoices() || [],
      voices = german(list);
    const p = prefs(),
      selected = selectVoice(list, p.voice, navigator.onLine);
    const label = (v) =>
      v.name + " · " + v.lang + (v.localService ? "" : " · en línea");
    const auto = selectVoice(list, "", navigator.onLine);
    select.replaceChildren(
      new Option(auto ? "Automática · " + auto.name : "Automática", ""),
      ...voices.map((v) => new Option(label(v), id(v))),
    );
    select.value = voices.some((v) => id(v) === p.voice) ? p.voice : "";
    speed.value = String(p.rate);
    select.disabled = !voices.length;
    test.disabled = !synth;
    const help =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
        ? "En el iPhone puedes descargar voces de alemán en Ajustes → Accesibilidad → Lectura y voz → Voces."
        : "Puedes instalar más voces de alemán en tu dispositivo.";
    tip.textContent = !synth
      ? "Este navegador no admite lectura en voz alta."
      : !navigator.onLine &&
          (!selected || (p.voice && id(selected) !== p.voice))
        ? selected
          ? "Sin conexión se usa " + selected.name + "."
          : "Sin conexión necesitas una voz instalada."
        : selected && !selected.localService
          ? "La voz en línea envía el texto al servicio de voz del navegador."
          : voices.length < 2 || quality(selected || {}) < 2
            ? help
            : "";
    tip.hidden = !tip.textContent;
    select.onchange = speed.onchange = () => {
      stopSpeech();
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ voice: select.value, rate: Number(speed.value) }),
        );
      } catch {
        notice("No se pudo guardar la voz.");
      }
      refresh();
    };
    test.onclick = () =>
      speak(
        "Guten Morgen! Hast du heute schon etwas vor? Wir könnten zusammen einen Kaffee trinken.",
        notice,
      );
  };
  synth?.addEventListener?.("voiceschanged", refresh);
  for (const event of ["online", "offline", "focus"])
    window.addEventListener(event, refresh);
  window.addEventListener("pagehide", stopSpeech);
  synth?.getVoices();
  return refresh;
}
