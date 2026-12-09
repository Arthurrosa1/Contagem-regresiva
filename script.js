// Data da viagem: 10/09/2027 às 08:25 (horário de Brasília, UTC-3)
const TARGET = new Date("2027-09-10T08:25:00-03:00");
// Início da contagem (usado para a barra de progresso da rota)
const START = new Date("2026-12-01T00:00:00-03:00");

const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  message: document.getElementById("message"),
  fill: document.getElementById("progress-fill"),
  plane: document.getElementById("progress-plane"),
  pct: document.getElementById("progress-text"),
  today: document.getElementById("today-label"),
};

const MESSAGES = [
  [7, "Última semana! Hora de fazer as malas. 🧳"],
  [14, "Menos de duas semanas! Já pode separar a roupa. 👕"],
  [30, "Menos de um mês! Já dá pra sentir o cheiro de aeroporto. ✈️"],
  [60, "Menos de dois meses! A reta final começou. 🏁"],
  [100, "Contagem de dois dígitos chegando... 🌍"],
  [200, "Menos de 200 dias! O roteiro já tá tomando forma. 📍"],
  [Infinity, "Cada segundo a menos é um passo mais perto do embarque. 🗺️"],
];

// Mensagem especial perto da metade da rota (perde só para a última semana)
const HALFWAY = [0.5, 0.52, "Metade do caminho! 🎉"];

// Data do calendário em Brasília, no formato AAAA-MM-DD
const dateInBrasilia = (t) =>
  new Date(t).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

// "É hoje" / "É amanhã" pela data do calendário, antes das outras faixas
function pickMessage(now, days, p) {
  const target = dateInBrasilia(TARGET);
  if (dateInBrasilia(now) === target) return "É hoje! Confere o passaporte e bora pro aeroporto. 🛂";
  if (dateInBrasilia(now + 86400000) === target) return "É amanhã! Confere o passaporte. 🛂";
  const [from, to, halfMsg] = HALFWAY;
  if (days >= 7 && p >= from && p < to) return halfMsg;
  return MESSAGES.find(([limit]) => days < limit)[1];
}

// Modos de exibição (clique na contagem alterna): rótulos de cada unidade
const MODES = {
  dhms: ["dias", "horas", "minutos", "segundos"],
  weeks: ["semanas", "dias"],
  weekends: ["fins de semana"],
};
let mode = MODES[localStorage.getItem("mode")] ? localStorage.getItem("mode") : "dhms";
const countdown = document.getElementById("countdown");

// Mostra só as unidades do modo atual e troca os rótulos
function applyMode() {
  const labels = MODES[mode];
  countdown.querySelectorAll(".unit").forEach((unit, i) => {
    unit.hidden = i >= labels.length;
    unit.querySelector(".name").textContent = labels[i] ?? "";
    delete unit.querySelector(".num").dataset.value; // força redesenho sem animação
  });
  countdown.querySelectorAll(".sep").forEach((sep, i) => (sep.hidden = i >= labels.length - 1));
}

function nextMode() {
  const keys = Object.keys(MODES);
  mode = keys[(keys.indexOf(mode) + 1) % keys.length];
  localStorage.setItem("mode", mode);
  applyMode();
  tick();
}

countdown.addEventListener("click", nextMode);
countdown.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    nextMode();
  }
});

// Quantos sábados ainda faltam antes da viagem (conta hoje, se for sábado)
function saturdaysLeft() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7)); // próximo sábado
  let count = 0;
  for (; d < TARGET; d.setDate(d.getDate() + 7)) count++;
  return count;
}

// Atualiza o texto de "HOJE" (só mexe no DOM quando o dia muda)
function updateToday() {
  const label = new Date()
    .toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/\./g, "")
    .toUpperCase();
  if (els.today.textContent !== label) els.today.textContent = label;
}

// Painel split-flap: a metade de cima (número antigo) cai e a de baixo
// (número novo) desce no lugar, como virar a folha de um calendário.
function setNum(el, value, size = 2) {
  const text = String(value).padStart(size, "0");
  const old = el.dataset.value;
  if (old === text) return;
  el.dataset.value = text;

  const half = (pos, v, extra = "") =>
    `<span class="half ${pos} ${extra}"><span>${v}</span></span>`;

  el.innerHTML =
    `<span class="sizer">${text}</span>` +
    half("top", text) +
    half("bottom", old ?? text) +
    (old === undefined
      ? half("bottom", text) // primeira vez: sem animação
      : half("top", old, "flap-top") + half("bottom", text, "flap-bottom"));
}

// Modo noite: das 19h às 6h (horário do aparelho) o céu vira noite.
// Clicar no sol/lua inverte o tema até o próximo horário de troca (19h ou 6h).
let manualFlip = false;
let lastAutoNight = null;

function updateTheme() {
  const h = new Date().getHours();
  const autoNight = h >= 19 || h < 6;
  if (autoNight !== lastAutoNight) manualFlip = false; // virou o horário: volta ao automático
  lastAutoNight = autoNight;
  document.body.classList.toggle("night", autoNight !== manualFlip);
}

for (const id of ["sun", "moon"]) {
  document.getElementById(id).addEventListener("click", () => {
    manualFlip = !manualFlip;
    updateTheme();
  });
}

// Estrelas em posições aleatórias, cada uma piscando num ritmo diferente
function createStars(count = 90) {
  const box = document.getElementById("stars");
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    const size = Math.random() * 2 + 1;
    star.className = "star";
    star.style.cssText =
      `left:${Math.random() * 100}%;top:${Math.random() * 85}%;` +
      `width:${size}px;height:${size}px;` +
      `animation-delay:${-Math.random() * 3}s;animation-duration:${2 + Math.random() * 3}s`;
    box.appendChild(star);
  }
}

// Chuva de confete quando a contagem zera (fica caindo em loop leve)
const CONFETTI_COLORS = ["#ff7a45", "#ffd36b", "#4fa3e0", "#9fd3f0", "#ff5d8f", "#5ccf8a"];

function createConfetti(count = 120) {
  if (document.getElementById("confetti")) return; // só uma vez
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.id = "confetti";
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    const w = 6 + Math.random() * 6;
    piece.style.cssText =
      `left:${Math.random() * 100}%;width:${w}px;height:${w * (0.4 + Math.random() * 0.6)}px;` +
      `background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};` +
      `--spin:${(Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720)}deg;` +
      `--sway:${(Math.random() - 0.5) * 120}px;` +
      `animation-delay:${Math.random() * 5}s;animation-duration:${3 + Math.random() * 3}s`;
    box.appendChild(piece);
  }
  document.body.appendChild(box);
}

function tick() {
  updateToday(); // troca a data sozinha quando passa da meia-noite
  updateTheme();

  const now = Date.now();
  const diff = TARGET - now;

  if (diff <= 0) {
    setNum(els.days, 0, 3);
    setNum(els.hours, 0);
    setNum(els.minutes, 0);
    setNum(els.seconds, 0);
    document.body.classList.add("arrived");
    els.message.textContent = "Chegou o dia! Boa viagem! ✈️🌴";
    updateProgress(1);
    setTitle("Boa viagem!");
    createConfetti();
    clearInterval(timer);
    return;
  }

  const s = Math.floor(diff / 1000);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  if (mode === "weeks") {
    setNum(els.days, Math.floor(days / 7), 3);
    setNum(els.hours, days % 7);
  } else if (mode === "weekends") {
    setNum(els.days, saturdaysLeft(), 3);
  } else {
    setNum(els.days, days, 3);
    setNum(els.hours, hours);
    setNum(els.minutes, minutes);
    setNum(els.seconds, s % 60);
  }

  // contagem no título da aba, ex.: "274d 13h 05m" (o favicon já mostra o avião)
  setTitle(`${days}d ${hours}h ${String(minutes).padStart(2, "0")}m`);

  const total = TARGET - START;
  const p = Math.min(Math.max((now - START) / total, 0), 1);

  els.message.textContent = pickMessage(now, days, p);

  updateProgress(p);
}

// só mexe no título quando o texto muda
function setTitle(text) {
  if (document.title !== text) document.title = text;
}

function updateProgress(p) {
  const pct = (p * 100).toFixed(1) + "%";
  els.fill.style.width = pct;
  els.plane.style.left = pct;
  els.pct.textContent = pct;
}

// Escreve data e horário da viagem a partir de TARGET (sempre no horário de Brasília)
function fillTarget() {
  const tz = { timeZone: "America/Sao_Paulo" };
  const date = TARGET
    .toLocaleDateString("pt-BR", { ...tz, day: "2-digit", month: "short", year: "numeric" })
    .replace(/\./g, "")
    .replace(/ de /g, " ")
    .toUpperCase();
  const time = TARGET.toLocaleTimeString("pt-BR", { ...tz, hour: "2-digit", minute: "2-digit" });
  document.getElementById("target-date").textContent = `${date} · ${time}`;
  document.getElementById("target-time").textContent = time;
}

fillTarget();
createStars();
applyMode();
const timer = setInterval(tick, 1000);
tick();

// Em segundo plano o setInterval fica lento: atualiza na hora ao voltar para a aba
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") tick();
});
