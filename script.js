/* ===========================
   Romantic App — script.js
   Vanilla ES6+ SPA (no frameworks)
   =========================== */

/**
 * ===========================
 * 🚀 Config
 * ===========================
 */

// ✅ Pega aquí tu webhook de Discord:
const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1519857649255059680/DgTX-CIcoEEZrM8TbwaR1cbnzpwQiAjqR_4y8Cgx95nfEta-ymzQcpxl2VZxsgl3oQVM";

// Tipo de cita -> si es "comer", se necesita pantalla 5
const ACTIVITY_KEY_FOR_FOOD = "comer";

// Música (opcional)
const BG_AUDIO = {
  enabledByDefault: false,
  audioBase64: "cancion.mp3", // <-- Aquí pones el nombre exacto de tu archivo
};

// Utilidad: IDs de screens
const SCREEN_IDS = {
  1: '1',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  final: 'final'
};

/**
 * ===========================
 * 🧠 State (respuestas)
 * ===========================
 */
const state = {
  yes: null,                // boolean | null
  dateISO: "",              // YYYY-MM-DD
  time: "",                 // HH:mm
  activity: "",            // string key
  activityLabel: "",       // string label
  food: "",                // string
  place: "",               // string
  comments: "",            // string
  attemptsNo: 0            // intentos del botón No
};

/**
 * ===========================
 * DOM helpers
 * ===========================
 */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/**
 * ===========================
 * SPA Navigation
 * ===========================
 */
const screenHost = $("#screenHost");
const transitionOverlay = $("#transitionOverlay");

const screens = {
  1: $(`.screen[data-screen="${SCREEN_IDS[1]}"]`),
  2: $(`.screen[data-screen="${SCREEN_IDS[2]}"]`),
  3: $(`.screen[data-screen="${SCREEN_IDS[3]}"]`),
  4: $(`.screen[data-screen="${SCREEN_IDS[4]}"]`),
  5: $(`.screen[data-screen="${SCREEN_IDS[5]}"]`),
  6: $(`.screen[data-screen="${SCREEN_IDS[6]}"]`),
  7: $(`.screen[data-screen="${SCREEN_IDS[7]}"]`),
final: $(`.screen[data-screen="${SCREEN_IDS.final}"]`)
};

let currentScreen = 1;

function setScreen(nextKey) {
  const overlayDelay = 180;
  const animDuration = 420;

  transitionOverlay.classList.add("is-on");

  const fromScreen = screens[currentScreen];
  const toScreen = screens[nextKey];

  // fade/slide is controlled by class removal/addition
  setTimeout(() => {
    if (fromScreen) fromScreen.classList.remove("screen--active");
    if (toScreen) toScreen.classList.add("screen--active");

    currentScreen = nextKey;
    transitionOverlay.classList.remove("is-on");

    // Typewriter re-run for screen elements
    startTypewritersIn(toScreen);
    // Update summary when final screen appears
    if (nextKey === "final") renderFinalSummary();

    // Move focus for accessibility
    toScreen?.focus?.();
  }, overlayDelay);

  // Safety to remove overlay eventually
  setTimeout(() => transitionOverlay.classList.remove("is-on"), overlayDelay + animDuration);
}

/**
 * ===========================
 * 💬 Typewriter (simple, reusable)
 * ===========================
 */
function typewriter(el, { speed = 22, pauseAfter = 400, cursor = true } = {}) {
  const fullText = el.textContent;
  el.dataset.fullText = fullText;

  // Avoid retyping if already done
  if (el.dataset.typed === "true") return;

  el.textContent = "";
  el.dataset.typed = "true";

  let i = 0;
  const cursorEl = cursor ? document.createElement("span") : null;
  if (cursorEl) {
    cursorEl.textContent = "▍";
    cursorEl.className = "tw-cursor";
    el.appendChild(cursorEl);
  }

  // Minimal cursor styling via inline shadow to avoid adding extra CSS classes
  // (but we keep it subtle)
  if (cursorEl) {
    cursorEl.style.marginLeft = "2px";
    cursorEl.style.opacity = "0.8";
  }

  const step = () => {
    i++;
    const visible = fullText.slice(0, i);
    
    // 1. Limpiamos y colocamos el texto exacto hasta este paso
    el.textContent = visible;

    // 2. Si el cursor está activado, lo volvemos a pegar justo al final
    if (cursorEl) {
      el.appendChild(cursorEl);
    }

    if (i < fullText.length) {
      setTimeout(step, speed);
    } else {
      if (cursorEl) cursorEl.remove();
      setTimeout(() => {
        // no-op
      }, pauseAfter);
    }
  };

  // Start
  if (cursorEl) {
    el.appendChild(cursorEl);
  }
  setTimeout(step, speed);
}

function startTypewritersIn(root) {
  const items = $$("[data-typewriter]", root);
  items.forEach(el => {
    const fast = el.hasAttribute("data-typewriter-fast");
    const slow = el.hasAttribute("data-typewriter-slow");
    typewriter(el, { speed: fast ? 12 : slow ? 32 : 18, pauseAfter: 380 });
  });
}

/**
 * ===========================
 * 💓 Background hearts/particles (Canvas)
 * ===========================
 */
const bgCanvas = $("#bgCanvas");
const ctx = bgCanvas.getContext("2d");
let cw = 0, ch = 0;

const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

function resizeCanvas() {
  cw = bgCanvas.width = window.innerWidth * devicePixelRatio;
  ch = bgCanvas.height = window.innerHeight * devicePixelRatio;
  ctx.setTransform(1,0,0,1,0,0);
}

window.addEventListener("resize", resizeCanvas, { passive: true });
resizeCanvas();

// Heart particle model
const particles = [];
const MAX_PARTICLES = prefersReducedMotion ? 40 : 90;

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function createHeartParticle() {
  const size = rand(6, 16);
  return {
    x: rand(0, cw),
    y: rand(0, ch),
    vx: rand(-0.35, 0.35) * devicePixelRatio,
    vy: rand(0.6, 1.4) * devicePixelRatio,
    s: size * devicePixelRatio,
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.01, 0.01),
    a: rand(0.25, 0.7),
    tw: rand(0.002, 0.01),
    phase: rand(0, Math.PI * 2)
  };
}

for (let i = 0; i < MAX_PARTICLES; i++) particles.push(createHeartParticle());

function heartPath(px, py, scale) {
  // Parametric-ish heart-ish shape using bezier curve approximation
  ctx.beginPath();
  ctx.translate(px, py);
  ctx.scale(scale, scale);

  ctx.moveTo(0, 0);
  // Using classic heart bezier at origin-ish
  // (works fine for small decorative hearts)
  ctx.bezierCurveTo(0, -1.2, -1.3, -1.7, -2.0, -1.1);
  ctx.bezierCurveTo(-3.0, -0.2, -2.4, 1.0, 0, 2.0);
  ctx.bezierCurveTo(2.4, 1.0, 3.0, -0.2, 2.0, -1.1);
  ctx.bezierCurveTo(1.3, -1.7, 0, -1.2, 0, 0);
  ctx.closePath();
  ctx.setTransform(1,0,0,1,0,0);
}

function drawParticle(p) {
  ctx.save();

  // Slight glow
  const color = `rgba(255, 111, 174, ${p.a})`;
  ctx.fillStyle = color;

  // twinkle
  p.phase += p.tw;
  const tw = 0.85 + Math.sin(p.phase) * 0.15;

  const scale = (p.s / 10) * tw;

  // transform and draw
  heartPath(p.x, p.y, scale);

  ctx.fill();
  ctx.restore();
}

let lastT = performance.now();

function animateBg(now) {
  const dt = Math.min(32, now - lastT);
  lastT = now;

  ctx.clearRect(0, 0, cw, ch);

  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;

    // Wrap
    if (p.y - p.s > ch) {
      p.y = -rand(20, 140) * devicePixelRatio;
      p.x = rand(0, cw);
    }
    if (p.x < -80 * devicePixelRatio) p.x = cw + 80 * devicePixelRatio;
    if (p.x > cw + 80 * devicePixelRatio) p.x = -80 * devicePixelRatio;

    // If reduced motion, keep almost static
    if (prefersReducedMotion) {
      p.vx *= 0.98;
      p.vy *= 0.98;
    }

    drawParticle(p);
  }

  requestAnimationFrame(animateBg);
}

requestAnimationFrame(animateBg);

/**
 * ===========================
 * 💥 Confetti + celebration
 * ===========================
 */
const confettiLayer = $("#confettiLayer");

function spawnConfetti({ count = 220, durationMs = 1400 } = {}) {
  confettiLayer.innerHTML = "";

  const end = performance.now() + durationMs;

  const colors = ["#ff6fae", "#ff93c6", "#ffd1e5", "#ffe6f1", "#ffffff"];
  const shapes = ["✦", "✧", "♥", "✺"];

  const confetti = [];

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.style.position = "absolute";
    el.style.left = `${50 + rand(-10, 10)}%`;
    el.style.top = `-10px`;
    el.style.transform = `translate3d(${rand(-20,20)}px, 0, 0) rotate(${rand(-40, 40)}deg)`;
    el.style.color = colors[Math.floor(rand(0, colors.length))];
    el.style.fontSize = `${rand(10, 18)}px`;
    el.style.textShadow = `0 8px 22px rgba(255,105,173,.25)`;
    el.style.opacity = "0.95";
    el.style.willChange = "transform, opacity";

    const ch = shapes[Math.floor(rand(0, shapes.length))];
    el.textContent = ch;

    confettiLayer.appendChild(el);

    confetti.push({
      el,
      x: rand(-120, 120),
      y: rand(-10, 0),
      vx: rand(-0.35, 0.35),
      vy: rand(0.6, 1.25),
      rot: rand(-180, 180),
      vrot: rand(-0.4, 0.4),
      drag: rand(0.985, 0.997)
    });
  }

  function tick() {
    const now = performance.now();
    const t = now;

    for (const c of confetti) {
      c.vx *= c.drag;
      c.vy *= c.drag;

      c.x += c.vx * 18;
      c.y += c.vy * 16;

      c.rot += c.vrot * 20;

      c.el.style.transform = `translate3d(calc(${50}% + ${c.x}px), ${c.y}px, 0) rotate(${c.rot}deg)`;
      c.el.style.opacity = String(Math.max(0, 1 - (now - (end - durationMs)) / durationMs));

      if (now > end) {
        c.el.style.opacity = "0";
      }
    }

    if (now <= end) requestAnimationFrame(tick);
    else setTimeout(() => { confettiLayer.innerHTML = ""; }, 120);
  }

  requestAnimationFrame(tick);
}

function burstHearts(container, { count = 24 } = {}) {
  const root = container;
  root.innerHTML = "";
  const dxRange = 220;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "fh";
    const x = rand(-30, 30);
    const dx = rand(-dxRange, dxRange);

    el.textContent = Math.random() > 0.6 ? "💗" : "❤️";
    el.style.left = `calc(50% + ${x}px)`;
    el.style.setProperty("--dx", `${dx}px`);

    root.appendChild(el);

    const delay = rand(0, 220);
    el.style.animationDelay = `${delay}ms`;
  }

  // clear after animation
  setTimeout(() => { container.innerHTML = ""; }, 2800);
}

/**
 * ===========================
 * 😈 Button "No" behavior
 * ===========================
 */
const btnNo = $("#btnNo");
const btnYes = $("#btnYes");

let noMoveLock = false;

function isProbablyTouchDevice() {
  return matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window;
}

const isTouch = isProbablyTouchDevice();

// Track for occasional taunts
const NO_MESSAGES = [
  '¿Segura? 🤨',
  'Inténtalo otra vez 😜',
  'Creo que querías decir "Sí" ❤️',
  'Ese botón no funciona 😅'
];

// For mobile: immediate reposition on touchstart
function moveNoButtonRandomly() {
  if (noMoveLock) return;

  noMoveLock = true;
  try {
    const padding = 14;
    const hostRect = screenHost.getBoundingClientRect();

    // Need container relative positioning
    // We'll place button absolutely within its screen card area for reliable movement.
    // We'll compute bounds by using btnNo parent as reference.
    const parent = btnNo.parentElement;
    const parentRect = parent.getBoundingClientRect();

    const btnRect = btnNo.getBoundingClientRect();

    // Ensure parent is position relative
    if (getComputedStyle(parent).position === "static") {
      parent.style.position = "relative";
    }

    // Available area inside parent
    const minX = padding;
    const maxX = parentRect.width - btnRect.width - padding;

    const minY = padding;
    const maxY = parentRect.height - btnRect.height - padding;

    const nextX = Math.max(minX, Math.min(maxX, rand(minX, maxX)));
    const nextY = Math.max(minY, Math.min(maxY, rand(minY, maxY)));

    btnNo.style.position = "absolute";
    btnNo.style.left = `${nextX}px`;
    btnNo.style.top = `${nextY}px`;

    // Subtle effect
    btnNo.style.transform = "scale(1.02)";
    setTimeout(() => (btnNo.style.transform = ""), 120);
  } finally {
    setTimeout(() => { noMoveLock = false; }, 90);
  }
}

function showRandomNoMessage() {
  const attempts = state.attemptsNo;

  const message = NO_MESSAGES[attempts % NO_MESSAGES.length];

  // Use a small floating toast near the button
  let toast = $("#noToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "noToast";
    toast.className = "no-toast";
    // inline style to avoid extra CSS requirements
    toast.style.position = "fixed";
    toast.style.zIndex = "30";
    toast.style.left = "50%";
    toast.style.bottom = "24px";
    toast.style.transform = "translateX(-50%)";
    toast.style.padding = "10px 14px";
    toast.style.borderRadius = "999px";
    toast.style.background = "rgba(255,255,255,.65)";
    toast.style.border = "1px solid rgba(255,255,255,.75)";
    toast.style.boxShadow = "0 18px 50px rgba(255,105,173,.18)";
    toast.style.backdropFilter = "blur(12px)";
    toast.style.webkitBackdropFilter = "blur(12px)";
    toast.style.color = "rgba(43,27,42,.85)";
    toast.style.fontWeight = "800";
    toast.style.fontFamily = 'inherit';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transition = "opacity .25s var(--ease)";
  clearTimeout(showRandomNoMessage._t);
  showRandomNoMessage._t = setTimeout(() => {
    toast.style.opacity = "0";
  }, 900);
}

function initNoButton() {
  // Never allow press
  btnNo.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  btnNo.addEventListener("pointerenter", () => {
    // Only if currently on screen 2
    if (currentScreen !== 2) return;
    if (isTouch) return; // touch uses touchstart
    state.attemptsNo++;
    moveNoButtonRandomly();
    if (state.attemptsNo % 3 === 0) showRandomNoMessage();
  });

  btnNo.addEventListener("touchstart", (e) => {
    if (currentScreen !== 2) return;
    e.preventDefault();
    state.attemptsNo++;
    moveNoButtonRandomly();
    if (state.attemptsNo % 2 === 0) showRandomNoMessage();
  }, { passive: false });

  // Prevent keyboard activation
  btnNo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
    }
  });

  // Initial placement for aesthetics
  // We'll move it a little so the user feels it's alive
  setTimeout(() => {
    moveNoButtonRandomly();
  }, 150);

  // Ensure it doesn't receive focus on click
  btnNo.tabIndex = -1;
}

/**
 * ===========================
 * ✅ Screen 1 buttons
 * ===========================
 */
const btnContinue1 = $("#btnContinue1");
btnContinue1.addEventListener("click", () => {
  setScreen(2);
});

/**
 * ===========================
 * ✅ Screen 2 buttons
 * ===========================
 */
let celebrationDone = false;

btnYes.addEventListener("click", () => {
  if (celebrationDone) return;
  celebrationDone = true;
  state.yes = true;

  // Celebration
  spawnConfetti({ count: 260, durationMs: 1500 });
  burstHearts($("#floatingHearts"), { count: 28 });

  // Show a small message by updating badge/mini-note
  const screen2 = screens[2];
  const badge = $(".badge", screen2);
  if (badge) badge.textContent = "¡Sabía que aceptarías ❤️";

  // After a moment, continue automatically
  setTimeout(() => {
    setScreen(3);
  }, 1550);
});

/**
 * ===========================
 * 🎛️ Selection cards helper
 * ===========================
 */
function createChoiceCard({ icon, title, desc, value, onSelect, isSelected }) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "choice-card btn--scale";
  el.setAttribute("role", "listitem");
  if (isSelected) el.classList.add("is-selected");
  el.setAttribute("data-value", value);

  el.innerHTML = `
    <div class="choice-card__top">
      <div class="choice-card__icon" aria-hidden="true">${icon}</div>
      <div class="choice-card__title">${title}</div>
    </div>
    <div class="choice-card__desc">${desc}</div>
  `;

  el.addEventListener("click", () => onSelect(value));
  el.addEventListener("pointerenter", () => {
    // very light hover “breathing”
    if (!isSelected) el.style.borderColor = "rgba(255,111,174,.30)";
  });

  return el;
}

function setSelectedCard(container, value, onAfterSelect) {
  $$(".choice-card", container).forEach(card => {
    const selected = card.dataset.value === value;
    card.classList.toggle("is-selected", selected);
  });
  onAfterSelect?.();
}

/**
 * ===========================
 * 🗓️ Screen 3 schedule
 * ===========================
 */
const formSchedule = $("#formSchedule");
const daySelect = $("#daySelect");
const timeSelect = $("#timeSelect");
const btnContinue3 = $("#btnContinue3");

// Set min date to today
(function initDateConstraints() {
  const today = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const iso = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`;
  daySelect.min = iso;
})();

btnContinue3.addEventListener("click", () => {
  const dateISO = daySelect.value;
  const time = timeSelect.value;

  if (!dateISO || !time) {
    toastInline("Por favor elige fecha y hora 💗", 1400);
    return;
  }

  state.dateISO = dateISO;
  state.time = time;

  setScreen(4);
});

/**
 * ===========================
 * 🧡 Screen 4 activities
 * ===========================
 */
const activityCardsEl = $("#activityCards");
const btnContinue4 = $("#btnContinue4");

const activities = [
  { key: "comer", icon: "🍕", title: "Ir a comer", desc: "Pizza, tacos o lo que te antoje 💗" },
  { key: "pasear", icon: "🌳", title: "Pasear por un parque", desc: "Tranquilidad y miradas tiernas ✨" },
  { key: "pelicula", icon: "🎬", title: "Ver una película", desc: "Plan acogedor y romántico 😌" },
  { key: "cafe", icon: "☕", title: "Ir a un café", desc: "Chocolate, risas y conversación ☕" },
  { key: "helado", icon: "🍦", title: "Comer un helado", desc: "Dulce como tu sonrisa 🍓" },
  { key: "boliche", icon: "🎳", title: "Boliche", desc: "Reto divertido, premio de abrazos 🥰" },
  { key: "sorprendeme", icon: "✨", title: "Sorpréndeme", desc: "Yo me encargo… con amor ❤️" }
];

function renderActivityCards() {
  activityCardsEl.innerHTML = "";
  activities.forEach(a => {
    const selected = state.activity === a.key;
    const card = createChoiceCard({
      icon: a.icon,
      title: a.title,
      desc: a.desc,
      value: a.key,
      isSelected: selected,
      onSelect: (value) => {
        const chosen = activities.find(x => x.key === value);
        state.activity = chosen.key;
        state.activityLabel = chosen.title;
        setSelectedCard(activityCardsEl, value, () => {
          btnContinue4.disabled = false;
          // If activity isn't food, we can optionally auto-advance on selection.
          // But requirements say: save selection and continue on press.
        });
      }
    });
    activityCardsEl.appendChild(card);
  });
}

btnContinue4.addEventListener("click", () => {
  if (!state.activity) {
    toastInline("Elige una opción para continuar ✨", 1200);
    return;
  }

  if (state.activity === ACTIVITY_KEY_FOR_FOOD) {
    setScreen(5);
  } else {
    // Direct to next screen (per requirement)
    setScreen(6);
  }
});

renderActivityCards();

/**
 * ===========================
 * 🍽️ Screen 5 foods (only if activity is "Ir a comer")
 * ===========================
 */
const foodCardsEl = $("#foodCards");
const btnContinue5 = $("#btnContinue5");

const foods = [
  "Pizza",
  "Hamburguesas",
  "Sushi",
  "Ramen",
  "Tacos",
  "Postres",
  "Comida italiana"
];

function renderFoodCards() {
  foodCardsEl.innerHTML = "";

  foods.forEach(name => {
    const selected = state.food === name;
    const card = createChoiceCard({
      icon: "🍽️",
      title: name,
      desc: selected ? "¡Este es el plan! 💗" : "Toca para elegir",
      value: name,
      isSelected: selected,
      onSelect: (value) => {
        state.food = value;
        setSelectedCard(foodCardsEl, value, () => {
          btnContinue5.disabled = false;
        });
      }
    });
    // Add different icon vibes with a tiny variation
    const randomIcon = {
      "Pizza": "🍕",
      "Hamburguesas": "🍔",
      "Sushi": "🍣",
      "Ramen": "🍜",
      "Tacos": "🌮",
      "Postres": "🍰",
      "Comida italiana": "🍝"
    }[name] || "🍽️";

    const iconDiv = $(".choice-card__icon", card);
    if (iconDiv) iconDiv.textContent = randomIcon;

    foodCardsEl.appendChild(card);
  });
}

btnContinue5.addEventListener("click", () => {
  if (!state.food) {
    toastInline("Elige un tipo de comida 💗", 1200);
    return;
  }
  setScreen(6);
});

/**
 * ===========================
 * 📝 Screens 6 & 7 inputs
 * ===========================
 */
const placeInput = $("#placeInput");
const commentsInput = $("#commentsInput");
const btnContinue6 = $("#btnContinue6");
const btnContinue7 = $("#btnContinue7");

btnContinue6.addEventListener("click", () => {
  state.place = (placeInput.value || "").trim();
  setScreen(7);
});

btnContinue7.addEventListener("click", () => {
  state.comments = (commentsInput.value || "").trim();
  setScreen("final");
});

/**
 * ===========================
 * 📦 Final submit (Discord webhook)
 * ===========================
 */
const btnSubmit = $("#btnSubmit");
const submitStatus = $("#submitStatus");
const summaryEl = $(".summary", screens.final);

function renderFinalSummary() {
  const activity = state.activityLabel || state.activity || "(sin actividad)";
  const food = state.food ? state.food : "—";
  const place = state.place ? state.place : "—";
  const comments = state.comments ? state.comments : "—";

  const readableDate = state.dateISO ? prettyDate(state.dateISO) : "—";
  const time = state.time || "—";

  summaryEl.innerHTML = `
    <div><strong>📅 Fecha:</strong> ${escapeHtml(readableDate)}</div>
    <div><strong>⏰ Hora:</strong> ${escapeHtml(time)}</div>
    <div><strong>💞 Tipo de cita:</strong> ${escapeHtml(activity)}</div>
    <div><strong>🍽️ Tipo de comida:</strong> ${escapeHtml(food)}</div>
    <div><strong>📍 Lugar sugerido:</strong> ${escapeHtml(place)}</div>
    <div><strong>💬 Comentarios:</strong> ${escapeHtml(comments)}</div>
  `;
}

function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const fmt = new Intl.DateTimeFormat("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  return fmt.format(dt);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}

function formatDiscordMessage() {
  const activity = state.activityLabel || state.activity || "—";
  const food = state.food ? state.food : "—";
  const place = state.place ? state.place : "—";
  const comments = state.comments ? state.comments : "—";
  const date = state.dateISO ? prettyDate(state.dateISO) : "—";

  return [
    "💗 **Nueva respuesta de cita romántica**",
    "",
    `📅 **Fecha:** ${date}`,
    `⏰ **Hora:** ${state.time || "—"}`,
    `💞 **Tipo de cita:** ${activity}`,
    `🍽️ **Tipo de comida:** ${food}`,
    `📍 **Lugar sugerido:** ${place}`,
    `💬 **Comentarios:** ${comments}`,
    "",
    "—",
    "Enviado desde la web 💌"
  ].join("\n");
}

btnSubmit.addEventListener("click", async () => {
  if (!DISCORD_WEBHOOK_URL || DISCORD_WEBHOOK_URL.includes("PASTE_YOUR_DISCORD_WEBHOOK_HERE")) {
    submitStatus.textContent = "⚠️ Falta configurar el Webhook de Discord en script.js.";
    submitStatus.style.color = "rgba(255, 98, 121, .95)";
    return;
  }

  btnSubmit.disabled = true;
  submitStatus.textContent = "Enviando… 💗";

  try {
    const payload = {
      content: formatDiscordMessage()
    };

    const res = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Webhook error: ${res.status} ${text}`);
    }

    submitStatus.textContent = "✅ Respuestas enviadas con éxito. Gracias 💗";
    submitStatus.style.color = "rgba(43,27,42,.82)";

    // Celebration final
    spawnConfetti({ count: 320, durationMs: 1600 });
    burstHearts($("#floatingHearts"), { count: 34 });
  } catch (err) {
    console.error(err);
    submitStatus.textContent = "❌ No se pudo enviar. Revisa tu webhook e intenta de nuevo.";
    submitStatus.style.color = "rgba(255, 98, 121, .95)";
    btnSubmit.disabled = false;
  }
});

/**
 * ===========================
 * Toast inline (small feedback)
 * ===========================
 */
function toastInline(message, durationMs = 1300) {
  let el = $("#toastInline");
  if (!el) {
    el = document.createElement("div");
    el.id = "toastInline";
    el.style.position = "fixed";
    el.style.zIndex = "80";
    el.style.left = "50%";
    el.style.bottom = "26px";
    el.style.transform = "translateX(-50%)";
    el.style.padding = "10px 14px";
    el.style.borderRadius = "999px";
    el.style.background = "rgba(255,255,255,.68)";
    el.style.border = "1px solid rgba(255,255,255,.75)";
    el.style.boxShadow = "0 18px 50px rgba(255,105,173,.18)";
    el.style.backdropFilter = "blur(12px)";
    el.style.webkitBackdropFilter = "blur(12px)";
    el.style.color = "rgba(43,27,42,.86)";
    el.style.fontWeight = "900";
    el.style.fontFamily = "inherit";
    el.style.opacity = "0";
    el.style.transition = "opacity .25s var(--ease), transform .25s var(--ease)";
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.style.opacity = "1";
  el.style.transform = "translateX(-50%) translateY(-4px)";

  clearTimeout(toastInline._t);
  toastInline._t = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(0px)";
  }, durationMs);
}

/**
 * ===========================
 * 🎼 Audio toggle
 * ===========================
 */
const audioToggle = $("#audioToggle");
const bgAudio = $("#bgAudio");

let audioEnabled = false;

function initAudio() {
  // If no base64 is provided, keep UI but disable.
  if (!BG_AUDIO.audioBase64) {
    // We still allow toggling, but it won't play (since no source).
    audioToggle.addEventListener("click", () => {
      toastInline("Música no configurada. Puedo activarla cuando pegues un audio en script.js 💗", 1800);
    });
    return;
  }

  bgAudio.src = BG_AUDIO.audioBase64;

  bgAudio.volume = 0.35;

  audioToggle.addEventListener("click", async () => {
    try {
      if (!audioEnabled) {
        await bgAudio.play();
        audioEnabled = true;
        audioToggle.querySelector(".btn__icon").textContent = "🔇";
        toastInline("Música activada 🎶", 1100);
      } else {
        bgAudio.pause();
        audioEnabled = false;
        audioToggle.querySelector(".btn__icon").textContent = "🔊";
        toastInline("Música desactivada ✨", 1100);
      }
    } catch (e) {
      console.warn(e);
      toastInline("Tu navegador bloqueó el audio. Toca de nuevo 💗", 1500);
    }
  });
}

initAudio();

/**
 * ===========================
 * 📌 Screen enter hooks
 * ===========================
 */
function syncScreenOnShow(nextKey) {
  // Screen 5 render food cards only when entering (fresh state)
  if (nextKey === 5) {
    renderFoodCards();
    btnContinue5.disabled = !state.food;
  }
  if (nextKey === 4) {
    btnContinue4.disabled = !state.activity;
  }
  // ensure no toast removed
  const toast = $("#noToast");
  if (toast && nextKey !== 2) toast.remove();
}

const originalSetScreen = setScreen;
setScreen = (function wrap(nextKey) {
  return function (key) {
    syncScreenOnShow(key);
    originalSetScreen(key);
  };
})(setScreen);

// Initialize typewriters for screen 1
startTypewritersIn(screens[1]);

/**
 * No button init (must happen after DOM)
 */
initNoButton();

/**
 * ===========================
 * 🎬 Ensure screen 5 auto route works for future selections
 * ===========================
 */
btnContinue4.disabled = true;

// If user navigates quickly, ensure selection UI states are consistent.
// Render activity cards already done; now set continue4 based on state.
btnContinue4.disabled = !state.activity;

// Also if date/time already exist (none), keep behavior.


// Optional: make screen changes feel snappier by preloading food cards later
// but keep it minimal and deterministic.
document.addEventListener("DOMContentLoaded", () => {
  // Set a subtle default for daySelect
  const today = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const iso = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate()+1)}`;
  daySelect.value = daySelect.value || iso;

  // Render food cards when needed later (screen 5)
});