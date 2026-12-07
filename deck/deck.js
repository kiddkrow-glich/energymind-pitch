// Keynote engine: scenes, click steps, notes (N), presenter window (P), full screen (F), #n deep links.
const scenes = [...document.querySelectorAll(".scene")];
const presenter = new URLSearchParams(location.search).has("presenter");
const bus = "BroadcastChannel" in window ? new BroadcastChannel("energymind-deck") : null;
let si = 0, step = 0;

const maxStep = s => Math.max(0, ...[...s.querySelectorAll("[data-s]")].map(e => +e.dataset.s));
const notesOf = s => s.querySelector(".notes");
const clicks = html => html.replace(/▸/g, '<span class="clk">▸</span>');

// waffle grids (100 squares)
document.querySelectorAll(".waffle").forEach(w => { for (let i = 0; i < 100; i++) w.appendChild(document.createElement("span")); });
const hooks = {
  smart(st) {
    const sq = [...document.querySelectorAll("#smart .waffle span")];
    sq.forEach((e, i) => { e.className = (st >= 1 && i < 2) ? "lit" : (st >= 2 && i < 11) ? "lit2" : ""; });
  },
};

// chapters
const chapters = [];
scenes.forEach((s, i) => { const c = s.dataset.chapter; if (c && !chapters.find(x => x.name === c)) chapters.push({ name: c, first: i }); });
const chapEl = document.getElementById("chapters");
if (chapEl) chapEl.innerHTML = chapters.map(c => `<span data-c="${c.name}">${c.name}</span>`).join("");

function render() {
  scenes.forEach((s, i) => s.classList.toggle("on", i === si));
  const s = scenes[si];
  let mood = s.dataset.mood, cam = s.dataset.cam, dim = s.hasAttribute("data-dim");
  [...s.querySelectorAll("[data-s]")].sort((a, b) => a.dataset.s - b.dataset.s).forEach(e => {
    const on = +e.dataset.s <= step;
    e.classList.toggle("pending", !on);
    if (on) { if (e.dataset.mood) mood = e.dataset.mood; if (e.dataset.cam) cam = e.dataset.cam; if (e.dataset.dim === "off") dim = false; }
  });
  s.querySelectorAll("[data-out]").forEach(e => e.classList.toggle("gone", step >= +e.dataset.out));
  document.body.classList.toggle("dim", dim);
  if (window.World) { if (mood) World.mood(mood); if (cam) World.cam(cam); }
  hooks[s.id]?.(step);
  // chrome
  const chap = s.dataset.chapter;
  chapEl?.querySelectorAll("span").forEach(x => x.classList.toggle("cur", x.dataset.c === chap));
  const counter = document.getElementById("counter"); if (counter) counter.textContent = `${si + 1} / ${scenes.length}`;
  const prog = document.getElementById("progress"); if (prog) prog.style.width = `${(si + step / (maxStep(s) + 1)) / (scenes.length - 1) * 100}%`;
  const hint = document.getElementById("hint"); if (hint) hint.style.opacity = si === 0 && step === 0 ? 1 : 0;
  const nb = document.getElementById("notesbox"); const n = notesOf(s);
  if (nb) nb.innerHTML = n ? `<div class="who">${n.dataset.who || ""}</div>${clicks(n.innerHTML)}` : "";
  if (location.hash !== `#${si + 1}`) history.replaceState(null, "", `${location.pathname}${location.search}#${si + 1}`);
  bus?.postMessage({ si, step });
  if (presenter) renderPresenter();
}

function go(nsi, nstep = 0) { si = Math.max(0, Math.min(scenes.length - 1, nsi)); step = Math.max(0, Math.min(maxStep(scenes[si]), nstep)); render(); }
function next() { if (step < maxStep(scenes[si])) { step++; render(); } else if (si < scenes.length - 1) go(si + 1, 0); }
function prev() { if (step > 0) { step--; render(); } else if (si > 0) go(si - 1, maxStep(scenes[si - 1])); }

// presenter view
let t0 = null;
function renderPresenter() {
  const s = scenes[si], n = notesOf(s), box = document.getElementById("presenter");
  let k = 0;
  const html = n ? n.innerHTML.replace(/▸/g, () => { k++; return `<span class="clk ${k <= step ? "past" : k === step + 1 ? "next" : ""}">▸</span>`; }) : "";
  const nx = scenes[si + 1], nn = nx && notesOf(nx);
  box.querySelector(".now").innerHTML = `<div class="who">${n?.dataset.who || ""} · ${s.dataset.chapter || ""}</div>${html}`;
  box.querySelector(".pos").textContent = `Scene ${si + 1} / ${scenes.length} · click ${step} / ${maxStep(s)}`;
  box.querySelector(".nextup").innerHTML = nn ? `<b>Next · ${nn.dataset.who || ""}</b><br>${nn.textContent.trim().slice(0, 160)}…` : "End.";
}
if (presenter) {
  document.body.classList.add("presenter");
  setInterval(() => {
    if (!t0) return;
    const d = Math.floor((Date.now() - t0) / 1000);
    document.querySelector("#presenter .timer").textContent = `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;
  }, 500);
}

bus && (bus.onmessage = e => {
  const m = e.data;
  if (m.cmd === "next") return presenter ? null : next();
  if (m.cmd === "prev") return presenter ? null : prev();
  if (presenter && m.si !== undefined) { si = m.si; step = m.step; if (!t0 && (si || step)) t0 = Date.now(); renderPresenter(); }
});

addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (presenter) {
    if (["ArrowRight", " ", "PageDown", "Enter"].includes(k)) { bus?.postMessage({ cmd: "next" }); if (!t0) t0 = Date.now(); e.preventDefault(); }
    if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { bus?.postMessage({ cmd: "prev" }); e.preventDefault(); }
    if (k === "r" || k === "R") t0 = Date.now();
    return;
  }
  if (["ArrowRight", " ", "PageDown", "Enter"].includes(k)) { next(); e.preventDefault(); }
  else if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { prev(); e.preventDefault(); }
  else if (k === "Home") go(0); else if (k === "End") go(scenes.length - 1);
  else if (k === "n" || k === "N") document.getElementById("notesbox").classList.toggle("on");
  else if (k === "p" || k === "P") window.open(`${location.pathname}?presenter#${si + 1}`, "energymind-presenter", "width=1100,height=720");
  else if (k === "f" || k === "F") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
});
if (!presenter) document.getElementById("stage").addEventListener("click", e => { if (!e.target.closest("a")) next(); });

function fit() {
  const st = document.getElementById("stage"); if (!st) return;
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  st.style.transform = `translate(-50%, -50%) scale(${k})`;
}
addEventListener("resize", fit); fit();
addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== si) go(n - 1); });

window.deck = { go, next, prev, last: n => go(n - 1, 99) }; // console helpers for rehearsal
const start = parseInt(location.hash.slice(1), 10);
go(start ? start - 1 : 0);
