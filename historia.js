/* =========================================================
   LOVE SYSTEM · Cartucho 01
   Minijuego pixel-art con nuestra historia (debajo del libro).
   Todo es estático: funciona en Render (Static Site) sin build.
   ========================================================= */

/* ---------- CONFIGURACIÓN EDITABLE ---------- */
const CONFIG = {
    player1: "Bezaliel",
    player2: "Chiqui",
    cartridge: "01"
};

const LEVELS = [
    "El comienzo",
    "Decidido",
    "Coincidir contigo",
    "Tu cumpleaños",
    "Juntitos",
    "La tormenta",
    "A tu lado",
    "Hasta pronto"
];

/* Cada recuerdo es un objeto flotante que se encuentra caminando. */
const MEMORIES = [
    {
        level: 1, theme: "dusk", icon: "💻",
        title: "Clases virtuales",
        text: "Todo comenzó en clases virtuales. Ahí fue donde te pude ver por primera vez... y me llamaste la atención sin siquiera decirme nada.",
        effect: "+1 corazón curioso.",
        props: [{ t: "desk", dx: -46, screen: "virtual" }]
    },
    {
        level: 1, theme: "night", icon: "📹",
        title: "La cámara del salón",
        text: "Pasaron los días, las semanas... y llegaron las clases presenciales. Fue aquella noche, a través de la cámara del salón en el Meet, donde te vi ahí sentada.",
        effect: "Misión desbloqueada: conocerte.",
        props: [{ t: "desk", dx: -46, screen: "cam" }]
    },
    {
        level: 2, theme: "day", icon: "🪑",
        title: "La silla vacía",
        text: "Al día siguiente fui decidido: quería verte, conocerte y, con mucha suerte, hablarte... pero no viniste, estabas en virtual. Me sentí un poco tonto. Aun así dije: vendré mañana, ¿qué puede pasar?",
        effect: "+50 de perseverancia.",
        props: [{ t: "emoji", e: "🏫", dx: -56, size: 44 }, { t: "chair", dx: 30 }, { t: "sign", dx: 84, lines: ["PLAYER 2", "MAÑANA →"] }]
    },
    {
        level: 2, theme: "day", icon: "💖", join: true,
        title: "Por fin, tú",
        text: "Y entonces viniste. Te vi y me llené de alegría y emoción... no sabía ni cómo hablarte. Aunque tú decías que yo tenía cara seria 😐",
        effect: "¡Player 2 se ha unido a la aventura!",
        props: [{ t: "emoji", e: "🏫", dx: -64, size: 44 }]
    },
    {
        level: 2, theme: "day", icon: "💬",
        title: "Esquina tras esquina",
        text: "Al principio nos sentábamos alejados, esquina tras esquina. Las pocas veces que me tocaba hablar contigo en las evaluaciones no sabía cómo empezar.",
        effect: "Habilidad en progreso: hablarte.",
        props: [{ t: "chair", dx: -52 }, { t: "chair", dx: 52 }]
    },
    {
        level: 3, theme: "dusk", icon: "📍",
        title: "¿Viajaste a Lima?",
        text: "Aún recuerdo cuando te pregunté si alguna vez habías viajado a Lima... y mi gran sorpresa fue que ¡eras de Lima! Me sentí taaan atontado a tu lado.",
        effect: "-100 de dignidad · +1000 de ternura.",
        props: [{ t: "sign", dx: 38, lines: ["LIMA →", "¿VIAJASTE?"] }]
    },
    {
        level: 3, theme: "night", icon: "👣",
        title: "Caminar lento",
        text: "A veces caminaba lento a la salida; otras veces no sabía cómo coincidir contigo. No hablabas mucho... quizás porque yo tampoco te decía mucho.",
        effect: "+20 de valentía acumulada.",
        props: [{ t: "lamp", dx: -40 }, { t: "lamp", dx: 54 }]
    },
    {
        level: 3, theme: "night", icon: "🛒",
        title: "Plaza Vea y el taxi",
        text: "Esos días de salida fueron maravillosos. Recuerdo cuando fuimos a Plaza Vea y regresamos en taxi. Solo quería hacerte sentir especial, que vieras que soy respetuoso, y llamar tu atención poco a poco.",
        effect: "Objeto raro: un viaje en taxi contigo.",
        props: [{ t: "emoji", e: "🏬", dx: -56, size: 42 }, { t: "emoji", e: "🚕", dx: 46, size: 24 }]
    },
    {
        level: 4, theme: "sunset", icon: "🎂",
        title: "Tu cumpleaños",
        text: "El día de tu cumpleaños no pensé que aceptarías salir conmigo. Fue una tarde tranquila: vimos gatitos, el atardecer... y sentí que me liberaba de las cadenas mentales, del tiempo que me imponía. Arreglabas algo que tú no ocasionaste.",
        effect: "Cadenas rotas. Corazón libre.",
        props: [{ t: "cat", dx: -34 }, { t: "cat", dx: 30, flip: true }, { t: "emoji", e: "🎈", dx: -58, size: 14, lift: 26 }]
    },
    {
        level: 4, theme: "city", icon: "🎬",
        title: "Detrás de la puerta del cine",
        text: "Cuando fui a recogerte a casa de Annel, casi me quedo dormido en el hotel (¡no sé qué hubiera pasado!). Y luego... verte y besarte detrás de la puerta del cine. Mi corazón latía a mil.",
        effect: "♥ 1000 BPM · Primer beso desbloqueado.",
        props: [{ t: "emoji", e: "🏨", dx: -62, size: 40 }, { t: "cinema", dx: 50, label: "CINE" }]
    },
    {
        level: 5, theme: "day", icon: "🍦",
        title: "Helados y Cineplanet",
        text: "Los días pasaban y yo adoraba salir a comer helado, los paseos cortos, reunirnos en el Cineplanet... Solo quería estar a tu lado, abrazados, tú y yo juntitos.",
        effect: "+∞ de abrazos.",
        props: [{ t: "emoji", e: "🍿", dx: -40, size: 14 }, { t: "cinema", dx: 54, label: "CINEPLANET" }]
    },
    {
        level: 5, theme: "dusk", icon: "🧋",
        title: "Delivery de amor",
        text: "Me traías loquito. Si se te antojaba un bubble, iba. Si no desayunaste, almorzaste o cenaste, iba. Sin dudar. Solo quería ver ese lindo rostro y escuchar tu voz, aunque fueran 3 o 5 minutos.",
        effect: "Velocidad máxima: ir a verte.",
        props: [{ t: "emoji", e: "🛵", dx: -44, size: 22 }, { t: "sign", dx: 44, lines: ["BUBBLE", "TEA ♥"] }]
    },
    {
        level: 6, theme: "rain", icon: "💔", clearStorm: true,
        title: "La tormenta",
        text: "Las veces que discutíamos, mi mundo se caía a pedazos. No sabía cómo expresarme, lloraba sin parar y sentía que el corazón se me desgarraba. Lo siento por esas veces. De verdad creía que me dejarías... y solo quería que estuviéramos bien.",
        effect: "La tormenta pasa. Seguimos aquí.",
        props: [{ t: "bench", dx: 46 }]
    },
    {
        level: 7, theme: "city", icon: "🍜",
        title: "El centro y el Gangnam",
        text: "Los paseos por el centro, a veces solo sentarnos y mirar... y las comidas, que siempre eran más ricas a tu lado en el Gangnam.",
        effect: "+100 de felicidad compartida.",
        props: [{ t: "bench", dx: -40 }, { t: "sign", dx: 44, lines: ["GANGNAM", "COMIDA ♥"] }]
    },
    {
        level: 7, theme: "dusk", icon: "🚗",
        title: "Al volante",
        text: "La salida en el auto fue emocionante. Yo manejando y tú a mi lado... Solo quería que estuviéramos todo el tiempo apegaditos. Quizás soy algo meloso, pero te adoro.",
        effect: "Copiloto favorita: tú.",
        props: [{ t: "emoji", e: "🚗", dx: 44, size: 28 }]
    },
    {
        level: 8, theme: "sunset", icon: "🧳", final: true,
        title: "Hasta pronto",
        text: "El día que me dijiste que te ibas a Lima, parecía que estaba bien... pero por dentro lloraba sin saber qué decir ni cómo despedirme. Solo quería que te quedaras, aunque sabía que no podía detener nada.",
        effect: "Nueva misión: la distancia.",
        props: [{ t: "sign", dx: -42, lines: ["RUMBO A", "LIMA"] }]
    }
];

const ENDING = {
    title: "CARTUCHO 01 COMPLETADO",
    text: "Sé que no es una historia tan larga, pero son los momentos que más brillan en mis recuerdos. Cada uno de ellos es una marca ♥",
    effect: "Continuará... Cartucho 02: próximamente."
};

/* ---------- CONSTANTES ---------- */
const W = 320;
const H = 180;
const PX = 4;
const GROUND = 150;
const START_X = 40;
const FIRST_X = 200;
const GAP = 230;
const SPEED = 62;
const GRAVITY = 520;
const JUMP_FORCE = 190;
const BUS_DX = 52;

MEMORIES.forEach((memory, index) => {
    memory.x = FIRST_X + index * GAP;
    memory.index = index;
});

const LAST = MEMORIES[MEMORIES.length - 1];
const WORLD_W = LAST.x + 170;

const THEMES = {
    dusk: { top: "#7d7bb5", bottom: "#e8b6c6", far: "#a196c6", near: "#7f72a9", hill: "#5f6f8f", grass: "#7fae6a", dirt: "#6f4a4f", tree: "#5f9a5a", treeDark: "#3f6f4a", stars: 0, rain: 0, city: 0, moon: 0, sun: "#fff1b8", sunY: 50, sunR: 10 },
    night: { top: "#0f1030", bottom: "#3b2d63", far: "#2d2a55", near: "#221f44", hill: "#1f2a3f", grass: "#3f6a55", dirt: "#3b2a36", tree: "#2f5a48", treeDark: "#1f3f36", stars: 1, rain: 0, city: 0, moon: 1, sun: "#f4f1d0", sunY: 32, sunR: 9 },
    day: { top: "#6aa6e0", bottom: "#cfe9f7", far: "#9fb7da", near: "#7f9cc8", hill: "#6d9a78", grass: "#86c06c", dirt: "#8a5a44", tree: "#5aa05a", treeDark: "#3c7a46", stars: 0, rain: 0, city: 0, moon: 0, sun: "#fff6c2", sunY: 28, sunR: 10 },
    sunset: { top: "#4a2f6e", bottom: "#ff9f6e", far: "#b0607a", near: "#7f4470", hill: "#5a3b5e", grass: "#8aa860", dirt: "#6b4040", tree: "#5d8a50", treeDark: "#3d5f40", stars: 0.2, rain: 0, city: 0, moon: 0, sun: "#ffd27a", sunY: 72, sunR: 16 },
    rain: { top: "#23263a", bottom: "#4a4e66", far: "#3b3f57", near: "#2f3348", hill: "#2a3a3c", grass: "#4f6f58", dirt: "#3e3338", tree: "#3a5a4a", treeDark: "#273f36", stars: 0, rain: 1, city: 0, moon: 0, sun: "#9aa0b8", sunY: -40, sunR: 10 },
    afterRain: { top: "#6d6fa8", bottom: "#e2b7c4", far: "#8f88b5", near: "#6f6898", hill: "#4f6f78", grass: "#6fa36a", dirt: "#5f4446", tree: "#4f8f5a", treeDark: "#33604a", stars: 0, rain: 0, city: 0, moon: 0, sun: "#fff1b8", sunY: 46, sunR: 10 },
    city: { top: "#151737", bottom: "#5a3a72", far: "#2f2a58", near: "#252147", hill: "#1d2440", grass: "#456b5a", dirt: "#3a2a38", tree: "#2f5a4a", treeDark: "#1f3f38", stars: 0.7, rain: 0, city: 1, moon: 1, sun: "#f6efd0", sunY: 30, sunR: 9 }
};

/* ---------- SPRITES (pixel art) ---------- */
const HIM_TOP = [
    "...hhhhhh...",
    "..hhhhhhhh..",
    ".hhhhhhhhhh.",
    ".hhhhhsssh..",
    ".hhhsssssss.",
    ".hhsssesses.",
    "..hsssssss..",
    "...ssssss...",
    "...bbbbbb...",
    "..bbbbbbbb..",
    ".bbbbbwbbbb.",
    ".bBbbbbbbBb.",
    ".s.bbbbbb.s.",
    "...pppppp..."
];
const HIM_PAL = { h: "#2b1d1a", s: "#f0c19c", e: "#1b1022", b: "#4f7fd0", B: "#3a5fa8", w: "#ffffff", p: "#2c2c48", k: "#17151f" };
const HIM_LEGS = {
    idle: ["...pp..pp...", "...pp..pp...", "...pp..pp...", "..kkk..kkk.."],
    walkA: ["..pp....pp..", "..pp....pp..", ".pp......pp.", ".kk......kk."],
    walkB: ["....pppp....", "....pp.p....", "....pp.pp...", "...kkk.kk..."],
    jump: ["..pp....pp..", ".kk......kk.", "............", "............"]
};

const HER_TOP = [
    "...HHHHH....",
    "..HHHHHHHf..",
    ".HHHHHHHHH..",
    ".HHHHHsssH..",
    ".HHHsssssss.",
    ".HHHssesses.",
    ".HHHsssssrs.",
    ".HHHHssss...",
    ".HHHHvvvv...",
    ".HHHvvvvvv..",
    ".HHvvvvvvvv.",
    ".HHvVvvvVvs.",
    "..s.vvvvv.s.",
    "...qqqqqqq..",
    "..qqqqqqqqq."
];
const HER_PAL = { H: "#5a2e24", f: "#ffd36d", s: "#f3c8a6", e: "#1b1022", r: "#f2899d", v: "#b072e0", V: "#8b52bf", q: "#6a3fa0", k: "#3a1f2a" };
const HER_LEGS = {
    idle: ["....ss..ss..", "....ss..ss..", "...kkk..kkk."],
    walkA: ["...ss....ss.", "..ss.....ss.", "..kk.....kk."],
    walkB: [".....ss.s...", ".....ss.ss..", "....kkk.kk.."]
};

const CAT = [
    "......C.C.",
    "......CCC.",
    "C.....cece",
    ".C...ccccc",
    "..cccccccc",
    "..ccccccc.",
    "..c.c..c.c"
];
const CAT_PAL = { c: "#f3e2c7", C: "#d8bf9a", e: "#2a1c2a" };

const HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];
const HEART_MINI = ["rr.rr", "rrrrr", ".rrr.", "..r.."];

/* ---------- UTILIDADES ---------- */
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const smooth = (t) => t * t * (3 - 2 * t);

function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
}

const colorCache = new Map();
function parseColor(hex) {
    let rgb = colorCache.get(hex);
    if (!rgb) {
        const v = hex.replace("#", "");
        rgb = [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
        colorCache.set(hex, rgb);
    }
    return rgb;
}

function toHex(rgb) {
    return "#" + rgb.map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, "0")).join("");
}

function lerpColor(a, b, t) {
    const ca = parseColor(a);
    const cb = parseColor(b);
    return toHex([ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t]);
}

function mixTheme(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const out = {};
    for (const key of Object.keys(a)) {
        out[key] = typeof a[key] === "number" ? a[key] + (b[key] - a[key]) * t : lerpColor(a[key], b[key], t);
    }
    return out;
}

function makeSprite(rows, palette) {
    const w = Math.max(...rows.map((r) => r.length));
    const h = rows.length;
    const right = document.createElement("canvas");
    right.width = w;
    right.height = h;
    const g = right.getContext("2d");
    rows.forEach((row, y) => {
        [...row.padEnd(w, ".")].forEach((ch, x) => {
            if (ch !== "." && palette[ch]) {
                g.fillStyle = palette[ch];
                g.fillRect(x, y, 1, 1);
            }
        });
    });
    const left = document.createElement("canvas");
    left.width = w;
    left.height = h;
    const lg = left.getContext("2d");
    lg.translate(w, 0);
    lg.scale(-1, 1);
    lg.drawImage(right, 0, 0);
    return { w, h, right, left };
}

const emojiCache = new Map();
function emojiSprite(ch, size) {
    const key = ch + size;
    if (emojiCache.has(key)) return emojiCache.get(key);

    const box = size * 2;
    const c = document.createElement("canvas");
    c.width = box;
    c.height = box;
    const g = c.getContext("2d", { willReadFrequently: true }) || c.getContext("2d");
    g.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, box / 2, box / 2);

    let minX = box, minY = box, maxX = -1, maxY = -1;
    try {
        const data = g.getImageData(0, 0, box, box).data;
        for (let y = 0; y < box; y++) {
            for (let x = 0; x < box; x++) {
                if (data[(y * box + x) * 4 + 3] > 40) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
    } catch (err) {
        emojiCache.set(key, c);
        return c;
    }

    let sprite;
    if (maxX < 0) {
        sprite = sprites.heart.right;
    } else {
        sprite = document.createElement("canvas");
        sprite.width = maxX - minX + 1;
        sprite.height = maxY - minY + 1;
        sprite.getContext("2d").drawImage(c, minX, minY, sprite.width, sprite.height, 0, 0, sprite.width, sprite.height);
    }
    emojiCache.set(key, sprite);
    return sprite;
}

const sprites = {};

/* ---------- INICIO ---------- */
const canvas = document.getElementById("lg-canvas");
if (canvas) initLoveGame();

function initLoveGame() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const prefersReducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const el = {
        section: document.getElementById("love-game"),
        player1: document.getElementById("lg-player-name"),
        level: document.getElementById("lg-level-label"),
        levelFill: document.getElementById("lg-level-fill"),
        count: document.getElementById("lg-count"),
        total: document.getElementById("lg-total"),
        dialog: document.getElementById("lg-dialog"),
        icon: document.getElementById("lg-dialog-icon"),
        title: document.getElementById("lg-dialog-title"),
        text: document.getElementById("lg-dialog-text"),
        effect: document.getElementById("lg-dialog-effect"),
        continueBtn: document.getElementById("lg-continue"),
        restartBtn: document.getElementById("lg-restart"),
        padButtons: document.querySelectorAll("[data-lg-key]")
    };

    sprites.him = {};
    for (const [name, legs] of Object.entries(HIM_LEGS)) sprites.him[name] = makeSprite([...HIM_TOP, ...legs], HIM_PAL);
    sprites.her = {};
    for (const [name, legs] of Object.entries(HER_LEGS)) sprites.her[name] = makeSprite([...HER_TOP, ...legs], HER_PAL);
    sprites.cat = makeSprite(CAT, CAT_PAL);
    sprites.heart = makeSprite(HEART, { r: "#ff5c8f" });
    sprites.heartMini = makeSprite(HEART_MINI, { r: "#ff7aa2" });

    if (el.player1) el.player1.textContent = CONFIG.player1;
    if (el.total) el.total.textContent = String(MEMORIES.length);

    const trees = [];
    for (let x = 90; x < WORLD_W - 30; x += 120 + Math.floor(hash(x) * 90)) {
        if (MEMORIES.some((m) => Math.abs(m.x - x) < 95)) continue;
        trees.push({ x, s: 0.8 + hash(x + 3) * 0.45 });
    }

    const stars = Array.from({ length: 70 }, (_, i) => ({
        x: hash(i * 3.1) * W * 2,
        y: hash(i * 7.7) * (GROUND - 50),
        p: hash(i * 1.3) * Math.PI * 2
    }));

    const drops = Array.from({ length: 110 }, (_, i) => ({
        x: hash(i * 2.3) * (W + 40),
        y: hash(i * 5.9) * H,
        v: 150 + hash(i * 9.1) * 90,
        l: 3 + Math.floor(hash(i * 4.4) * 4)
    }));

    let state = "title";
    let player, her, camX, collected, particles, stormCleared, stormFade, cutscene, currentLevel, banner, heartTimer, activeMemory;
    let time = 0;
    let visible = false;
    let jumpQueued = false;
    const keys = { left: false, right: false };

    /* ----- Estado ----- */
    function reset() {
        player = { x: START_X, y: GROUND, vy: 0, face: 1, grounded: true, moving: false, animT: 0 };
        her = { x: MEMORIES[3].x + 26, y: GROUND, face: -1, joined: false, visible: true, moving: false, animT: 0 };
        camX = 0;
        collected = 0;
        MEMORIES.forEach((m) => { m.collected = false; });
        particles = [];
        stormCleared = false;
        stormFade = 0;
        cutscene = null;
        currentLevel = 0;
        banner = null;
        heartTimer = 0;
        activeMemory = null;
        updateHud();
    }

    function showTitle() {
        state = "title";
        setDialog({
            icon: "✦",
            title: `LOVE SYSTEM · CARTUCHO ${CONFIG.cartridge}`,
            text: `Hola, ${CONFIG.player2}. Esta es nuestra historia convertida en aventura: camina, salta y encuentra cada recuerdo.`,
            effect: "Presiona START para comenzar.",
            button: "START ▶",
            instant: true
        });
        syncActive();
    }

    function startGame() {
        state = "play";
        showHint();
        syncActive();
    }

    function showHint() {
        const next = MEMORIES.find((m) => !m.collected);
        setDialog({
            icon: "✦",
            title: `EXPLORANDO · LV. ${String(next ? next.level : 8).padStart(2, "0")}`,
            text: collected === 0
                ? "Camina hacia la derecha → hay un recuerdo esperándote."
                : "Sigue caminando → el próximo recuerdo brilla más adelante.",
            effect: "",
            button: null,
            instant: true
        });
    }

    function collect(memory) {
        memory.collected = true;
        collected++;
        activeMemory = memory;
        state = "dialog";
        player.moving = false;
        keys.left = false;
        keys.right = false;
        burst(memory.x, 110);
        if (memory.join) her.joined = true;
        setDialog({
            icon: memory.icon,
            title: `OBJETO ENCONTRADO · ${memory.title}`,
            text: memory.text,
            effect: `Efecto obtenido: ${memory.effect}`,
            button: memory.final ? "DESPEDIRSE →" : "CONTINUAR →"
        });
        updateHud();
    }

    function advance() {
        if (typingTimer) {
            finishTyping();
            return;
        }
        if (state === "title") {
            startGame();
        } else if (state === "dialog") {
            const memory = activeMemory;
            activeMemory = null;
            if (memory && memory.clearStorm) stormCleared = true;
            if (memory && memory.final) {
                startCutscene();
            } else {
                state = "play";
                showHint();
            }
        } else if (state === "end") {
            reset();
            startGame();
        }
        syncActive();
    }

    function startCutscene() {
        state = "cutscene";
        cutscene = { phase: 0, t: 0, busOffset: 0, busV: 0 };
        setDialog({
            icon: "🚌",
            title: "HASTA PRONTO",
            text: "...",
            effect: "",
            button: null,
            instant: true
        });
    }

    function finishGame() {
        state = "end";
        cutscene.phase = 3;
        setDialog({
            icon: "♥",
            title: ENDING.title,
            text: ENDING.text,
            effect: ENDING.effect,
            button: "JUGAR DE NUEVO ↻"
        });
        syncActive();
    }

    /* ----- Diálogo con efecto máquina de escribir ----- */
    let typingTimer = null;
    let typingFull = "";

    function setDialog({ icon, title, text, effect, button, instant }) {
        if (el.icon) el.icon.textContent = icon;
        if (el.title) el.title.textContent = title;
        if (el.effect) el.effect.textContent = effect || "";
        if (el.continueBtn) {
            el.continueBtn.textContent = button || "";
            el.continueBtn.classList.toggle("is-hidden", !button);
            el.continueBtn.tabIndex = button ? 0 : -1;
        }
        if (el.dialog) {
            el.dialog.classList.remove("is-new");
            void el.dialog.offsetWidth;
            el.dialog.classList.add("is-new");
        }
        typeText(text, instant || prefersReducedMotion);
    }

    function typeText(text, instant) {
        clearTimeout(typingTimer);
        typingTimer = null;
        typingFull = text;
        if (!el.text) return;
        if (instant) {
            el.text.textContent = text;
            return;
        }
        const chars = Array.from(text);
        let i = 0;
        el.text.textContent = "";
        const step = () => {
            i = Math.min(chars.length, i + 2);
            el.text.textContent = chars.slice(0, i).join("");
            typingTimer = i < chars.length ? setTimeout(step, 24) : null;
        };
        step();
    }

    function finishTyping() {
        clearTimeout(typingTimer);
        typingTimer = null;
        if (el.text) el.text.textContent = typingFull;
    }

    /* ----- HUD ----- */
    function updateHud() {
        const lvl = Math.max(1, currentLevel || 1);
        if (el.level) el.level.textContent = `LV. ${String(lvl).padStart(2, "0")} · ${LEVELS[lvl - 1].toUpperCase()}`;
        if (el.count) el.count.textContent = String(collected);
        if (el.levelFill && player) {
            const progress = clamp((player.x - START_X) / (LAST.x - START_X), 0, 1);
            el.levelFill.style.width = `${(progress * 100).toFixed(1)}%`;
        }
    }

    function syncActive() {
        document.body.classList.toggle("game-active", visible && state !== "title");
    }

    /* ----- Partículas ----- */
    function burst(x, y) {
        const colors = ["#ffd36d", "#ff7aa2", "#fff3c4", "#8cf0ff"];
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2;
            const s = 30 + hash(i + time) * 40;
            particles.push({ type: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, life: 0.9, max: 0.9, color: colors[i % colors.length] });
        }
        for (let i = 0; i < 3; i++) {
            particles.push({ type: "heart", x: x + (i - 1) * 8, y: y + 4, vx: (i - 1) * 6, vy: -22 - i * 4, life: 1.6, max: 1.6 });
        }
    }

    function spawnHeart(x, y) {
        particles.push({ type: "heart", x, y, vx: (hash(time) - 0.5) * 8, vy: -16, life: 1.8, max: 1.8 });
    }

    /* ----- Lógica ----- */
    function followDistance() {
        const m12 = MEMORIES[11];
        const m13 = MEMORIES[12];
        const inStorm = !stormCleared && player.x > m12.x + GAP * 0.55 && player.x < m13.x + 20;
        if (inStorm) return 46;
        if (collected < 6) return 50;
        if (collected < 9) return 28;
        if (collected < 10) return 18;
        return 11;
    }

    function update(dt) {
        time += dt;

        if (state === "play") {
            const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
            player.moving = dir !== 0;
            if (dir) player.face = dir;
            player.x = clamp(player.x + dir * SPEED * dt, 12, WORLD_W - 24);
            if (jumpQueued && player.grounded) {
                player.vy = -JUMP_FORCE;
                player.grounded = false;
            }
        } else {
            player.moving = false;
        }
        jumpQueued = false;

        if (!player.grounded) {
            player.vy += GRAVITY * dt;
            player.y += player.vy * dt;
            if (player.y >= GROUND) {
                player.y = GROUND;
                player.vy = 0;
                player.grounded = true;
                for (let i = 0; i < 4; i++) {
                    particles.push({ type: "dust", x: player.x + (i - 1.5) * 3, y: GROUND - 1, vx: (i - 1.5) * 10, vy: -8, life: 0.35, max: 0.35 });
                }
            }
        }
        player.animT += dt;

        if (state === "play") {
            const memory = MEMORIES.find((m) => !m.collected && Math.abs(player.x - m.x) < 9);
            if (memory) collect(memory);

            const next = MEMORIES.find((m) => m.x + 10 > player.x) || LAST;
            if (next.level !== currentLevel) {
                if (next.level > currentLevel) banner = { lvl: next.level, t: 0 };
                currentLevel = next.level;
            }
        }

        updateHer(dt);
        updateCutscene(dt);

        if (stormCleared && stormFade < 1) stormFade = Math.min(1, stormFade + dt / 3);

        const target = clamp(player.x - W * 0.38, 0, WORLD_W - W);
        camX += (target - camX) * Math.min(1, dt * 5);

        if (banner) {
            banner.t += dt;
            if (banner.t > 3) banner = null;
        }

        if (her.joined && her.visible && collected >= 10 && !player.moving && Math.abs(her.x - player.x) < 18) {
            heartTimer += dt;
            if (heartTimer > 1.1) {
                heartTimer = 0;
                spawnHeart((her.x + player.x) / 2, GROUND - 22);
            }
        }

        for (const p of particles) {
            p.life -= dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.type === "spark") p.vy += 60 * dt;
        }
        particles = particles.filter((p) => p.life > 0);

        for (const d of drops) {
            d.y += d.v * dt;
            d.x -= 30 * dt;
            if (d.y > H) {
                d.y = -d.l;
                d.x = hash(d.x + time) * (W + 40);
            }
            if (d.x < -10) d.x += W + 40;
        }

        updateHud();
    }

    function updateHer(dt) {
        her.animT += dt;
        if (!her.joined || !her.visible) {
            her.moving = false;
            her.face = player.x < her.x ? -1 : 1;
            return;
        }

        let target;
        if (cutscene && cutscene.phase === 0) {
            target = LAST.x + BUS_DX - 21;
        } else {
            const side = her.x < player.x ? -1 : 1;
            target = player.x + side * followDistance();
        }

        const dx = target - her.x;
        if (Math.abs(dx) > 2) {
            const speed = Math.min(Math.abs(dx) * 3, cutscene ? 42 : 75);
            her.x += Math.sign(dx) * speed * dt;
            her.moving = speed > 8;
            her.face = Math.sign(dx);
        } else {
            her.moving = false;
            her.face = player.x >= her.x ? 1 : -1;
        }
    }

    function updateCutscene(dt) {
        if (!cutscene || cutscene.phase === 3) return;
        cutscene.t += dt;
        player.face = 1;
        const doorX = LAST.x + BUS_DX - 21;

        if (cutscene.phase === 0) {
            if (Math.abs(her.x - doorX) < 3 || cutscene.t > 6) {
                her.visible = false;
                burst(doorX, GROUND - 12);
                cutscene.phase = 1;
                cutscene.t = 0;
            }
        } else if (cutscene.phase === 1) {
            if (cutscene.t > 1.2) {
                cutscene.phase = 2;
                cutscene.t = 0;
            }
        } else if (cutscene.phase === 2) {
            cutscene.busV += 46 * dt;
            cutscene.busOffset += cutscene.busV * dt;
            if (cutscene.t > 3.4) finishGame();
        }
    }

    /* ----- Dibujo ----- */
    function memTheme(i) {
        const m = MEMORIES[i];
        if (m.theme === "rain") return mixTheme(THEMES.rain, THEMES.afterRain, stormFade);
        return THEMES[m.theme];
    }

    function themeAt(x) {
        if (x <= MEMORIES[0].x) return memTheme(0);
        for (let i = 0; i < MEMORIES.length - 1; i++) {
            if (x < MEMORIES[i + 1].x) {
                const f = (x - MEMORIES[i].x) / GAP;
                const t = smooth(clamp((f - 0.5) / 0.4, 0, 1));
                return mixTheme(memTheme(i), memTheme(i + 1), t);
            }
        }
        return memTheme(MEMORIES.length - 1);
    }

    function rect(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function pixelCircle(cx, cy, r, color) {
        ctx.fillStyle = color;
        const rr = Math.round(r);
        for (let dy = -rr; dy <= rr; dy++) {
            const w = Math.floor(Math.sqrt(rr * rr - dy * dy));
            ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
        }
    }

    function drawText(text, x, y, size, color, align = "center") {
        ctx.font = `${size}px "Press Start 2P", monospace`;
        ctx.textAlign = align;
        ctx.textBaseline = "top";
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
    }

    function drawSky(th) {
        const bands = 14;
        const bh = Math.ceil(GROUND / bands);
        for (let i = 0; i < bands; i++) rect(0, i * bh, W, bh + 1, lerpColor(th.top, th.bottom, i / (bands - 1)));
    }

    function drawStars(th, cam) {
        if (th.stars <= 0.02) return;
        for (const s of stars) {
            const x = ((s.x - cam * 0.05) % (W * 2) + W * 2) % (W * 2);
            if (x > W) continue;
            ctx.globalAlpha = th.stars * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.6 + s.p)));
            rect(x, s.y, 1, 1, "#fff6dc");
        }
        ctx.globalAlpha = 1;
    }

    function drawSun(th) {
        if (th.sunY < -th.sunR) return;
        const x = 250;
        ctx.globalAlpha = 0.18;
        pixelCircle(x, th.sunY, th.sunR + 7, th.sun);
        ctx.globalAlpha = 1;
        pixelCircle(x, th.sunY, th.sunR, th.sun);
        if (th.moon > 0.4) {
            ctx.globalAlpha = th.moon * 0.5;
            rect(x - 4, th.sunY - 3, 3, 2, "#cfc8a6");
            rect(x + 2, th.sunY + 2, 2, 2, "#cfc8a6");
            rect(x - 1, th.sunY + 4, 2, 1, "#cfc8a6");
            ctx.globalAlpha = 1;
        }
    }

    function drawClouds(th, cam) {
        const color = lerpColor(th.bottom, "#ffffff", 0.55);
        ctx.globalAlpha = 0.85 - th.stars * 0.55;
        for (let i = 0; i < 7; i++) {
            const span = W + 120;
            const base = i * 97 + hash(i) * 40;
            const x = (((base - cam * 0.12 - time * 3) % span) + span) % span - 60;
            const y = 18 + hash(i * 4.2) * 50;
            rect(x + 6, y, 14, 3, color);
            rect(x, y + 3, 28, 4, color);
            rect(x + 10, y - 2, 6, 2, color);
        }
        ctx.globalAlpha = 1;
    }

    function drawRidge(th, cam, factor, base, color, heightFn, step) {
        const offset = Math.floor(cam * factor);
        const highlight = lerpColor(color, th.bottom, 0.3);
        for (let sx = -(offset % step); sx < W; sx += step) {
            const wx = sx + offset;
            const h = Math.round(heightFn(wx) / 3) * 3;
            const y = base - h;
            rect(sx, y, step, GROUND - y, color);
            rect(sx, y, step, 2, highlight);
        }
    }

    function drawMountains(th, cam) {
        drawRidge(th, cam, 0.2, GROUND - 8, th.far,
            (x) => 40 + 22 * Math.sin(x * 0.012) + 12 * Math.sin(x * 0.031 + 1.3) + 6 * Math.sin(x * 0.07), 4);
    }

    function drawHills(th, cam) {
        drawRidge(th, cam, 0.35, GROUND - 4, th.near,
            (x) => 20 + 10 * Math.sin(x * 0.02) + 6 * Math.sin(x * 0.047 + 2), 4);
    }

    function drawRainbow(cam) {
        if (stormFade <= 0) return;
        const sx = MEMORIES[12].x + 40 - cam;
        if (sx < -120 || sx > W + 120) return;
        const colors = ["#ff6b6b", "#ffb36b", "#ffe66b", "#7be08a", "#6bc5ff", "#a98bff"];
        ctx.globalAlpha = stormFade * 0.5;
        ctx.lineWidth = 3;
        colors.forEach((c, i) => {
            ctx.strokeStyle = c;
            ctx.beginPath();
            ctx.arc(sx, GROUND - 6, 92 - i * 3, Math.PI, Math.PI * 2);
            ctx.stroke();
        });
        ctx.globalAlpha = 1;
    }

    function drawCity(th, cam) {
        if (th.city <= 0.02) return;
        ctx.globalAlpha = th.city;
        const offset = Math.floor(cam * 0.5);
        const slotW = 26;
        const body = lerpColor(th.near, "#000000", 0.25);
        for (let slot = Math.floor(offset / slotW) - 1; slot * slotW - offset < W; slot++) {
            const sx = slot * slotW - offset;
            const h = 28 + Math.floor(hash(slot) * 48);
            const w = 18 + Math.floor(hash(slot + 9) * 6);
            const top = GROUND - 8 - h;
            rect(sx, top, w, h + 8, body);
            for (let r = 0; r < Math.floor(h / 7); r++) {
                for (let c = 0; c < Math.floor(w / 5); c++) {
                    if (hash(slot * 13 + r * 7 + c * 3) > 0.58) rect(sx + 2 + c * 5, top + 3 + r * 7, 2, 3, "#ffd98a");
                }
            }
        }
        ctx.globalAlpha = 1;
    }

    function drawPines(th, cam) {
        const offset = Math.floor(cam * 0.6);
        const slotW = 22;
        for (let slot = Math.floor(offset / slotW) - 1; slot * slotW - offset < W + slotW; slot++) {
            if (hash(slot * 2.7) < 0.35) continue;
            const sx = slot * slotW - offset + Math.floor(hash(slot) * 10);
            const levels = 6 + Math.floor(hash(slot * 5.1) * 5);
            const baseY = GROUND - 6;
            rect(sx - 1, baseY - 3, 2, 4, "#3a2a2a");
            for (let k = 0; k < levels; k++) {
                rect(sx - k * 0.7, baseY - 3 - (levels - k) * 2, k * 1.4 + 1, 2, th.treeDark);
            }
        }
        const offsetB = Math.floor(cam * 0.8);
        const bush = lerpColor(th.treeDark, th.tree, 0.4);
        for (let sx = -(offsetB % 6); sx < W; sx += 6) {
            const wx = sx + offsetB;
            const h = 3 + Math.round(Math.abs(Math.sin(wx * 0.09)) * 5);
            rect(sx, GROUND - h, 6, h, bush);
        }
    }

    function drawGround(th, cam) {
        rect(0, GROUND, W, H - GROUND, th.dirt);
        rect(0, GROUND, W, 4, th.grass);
        rect(0, GROUND, W, 1, lerpColor(th.grass, "#ffffff", 0.25));
        rect(0, GROUND + 4, W, 1, lerpColor(th.dirt, "#000000", 0.25));
        const pebbleLight = lerpColor(th.dirt, "#ffffff", 0.15);
        const pebbleDark = lerpColor(th.dirt, "#000000", 0.2);
        const flowerColors = ["#ff8fb1", "#ffe08a", "#ffffff", "#c9a6ff"];
        const start = Math.floor(cam / 4);
        for (let t = start; t * 4 - cam < W; t++) {
            const sx = t * 4 - cam;
            const h = hash(t);
            if (h > 0.62) rect(sx, GROUND - 1, 1, 1, th.grass);
            if (t % 2 === 0 && hash(t * 3.3) > 0.6) {
                rect(sx + 1, GROUND + 7 + Math.floor(hash(t * 1.7) * 20), 2, 1, hash(t * 9.2) > 0.5 ? pebbleLight : pebbleDark);
            }
            if (t % 4 === 0 && hash(t * 5.5) > 0.72) {
                rect(sx, GROUND - 3, 1, 3, lerpColor(th.grass, "#000000", 0.2));
                rect(sx, GROUND - 4, 1, 1, flowerColors[Math.floor(hash(t * 8.1) * 4)]);
            }
        }
    }

    function drawTree(sx, th, s) {
        rect(sx - 2, GROUND - 16 * s, 4, 16 * s, "#6b4636");
        pixelCircle(sx - 7 * s, GROUND - 18 * s, 8 * s, th.treeDark);
        pixelCircle(sx + 7 * s, GROUND - 19 * s, 8 * s, th.treeDark);
        pixelCircle(sx, GROUND - 25 * s, 11 * s, th.tree);
        pixelCircle(sx - 3 * s, GROUND - 29 * s, 5 * s, lerpColor(th.tree, "#ffffff", 0.18));
    }

    function drawDesk(sx, kind) {
        rect(sx - 24, GROUND - 16, 48, 3, "#8a5a3a");
        rect(sx - 22, GROUND - 13, 2, 13, "#6b4636");
        rect(sx + 20, GROUND - 13, 2, 13, "#6b4636");
        rect(sx - 2, GROUND - 20, 4, 4, "#2a2740");
        rect(sx - 16, GROUND - 43, 32, 24, "#2a2740");
        const screen = kind === "cam" ? "#2b3550" : "#a9d8ee";
        ctx.globalAlpha = 0.12;
        pixelCircle(sx, GROUND - 31, 16, kind === "cam" ? "#8cf0ff" : "#ffffff");
        ctx.globalAlpha = 1;
        rect(sx - 14, GROUND - 41, 28, 20, screen);
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx - 14, GROUND - 41, 28, 20);
        ctx.clip();
        if (kind === "cam") {
            rect(sx - 14, GROUND - 26, 28, 5, "#5a4060");
            ctx.drawImage(sprites.her.idle.left, Math.round(sx - 4), GROUND - 39);
            rect(sx - 13, GROUND - 26, 28, 1, "#7a5a3a");
        } else {
            ctx.drawImage(sprites.her.idle.left, Math.round(sx - 6), GROUND - 38);
            if (Math.sin(time * 3) > 0) ctx.drawImage(sprites.heartMini.right, Math.round(sx + 6), GROUND - 39);
        }
        ctx.restore();
        if (kind === "cam" && Math.sin(time * 4) > 0) rect(sx + 9, GROUND - 39, 2, 2, "#ff4d6d");
    }

    function drawChair(sx) {
        rect(sx + 3, GROUND - 20, 2, 20, "#8a5a3a");
        rect(sx - 5, GROUND - 11, 10, 2, "#a06a44");
        rect(sx - 5, GROUND - 9, 2, 9, "#6b4636");
        rect(sx + 3, GROUND - 9, 2, 9, "#6b4636");
    }

    function drawSign(sx, lines) {
        const bw = 52;
        const bh = 6 + lines.length * 7;
        const top = GROUND - 26 - bh;
        rect(sx - 1, top + bh, 3, GROUND - top - bh, "#6b4636");
        rect(sx - bw / 2 - 1, top - 1, bw + 2, bh + 2, "#7a4a32");
        rect(sx - bw / 2, top, bw, bh, "#ecd3a4");
        const maxLen = Math.max(...lines.map((l) => l.length));
        const size = Math.min(5, Math.floor((bw - 4) / maxLen));
        lines.forEach((line, i) => drawText(line, sx, top + 3 + i * 7, size, "#5a3424"));
    }

    function drawLamp(sx, th) {
        ctx.globalAlpha = 0.12 + th.stars * 0.18;
        pixelCircle(sx + 8, GROUND - 36, 16, "#ffe9a8");
        ctx.globalAlpha = 1;
        rect(sx, GROUND - 44, 2, 44, "#2a2740");
        rect(sx, GROUND - 44, 8, 2, "#2a2740");
        rect(sx + 6, GROUND - 42, 5, 3, "#ffe9a8");
    }

    function drawBench(sx) {
        rect(sx - 14, GROUND - 15, 28, 2, "#8a5a3a");
        rect(sx - 14, GROUND - 9, 28, 2, "#a06a44");
        rect(sx - 12, GROUND - 7, 2, 7, "#3a2a2a");
        rect(sx + 10, GROUND - 7, 2, 7, "#3a2a2a");
        rect(sx - 12, GROUND - 15, 2, 6, "#3a2a2a");
        rect(sx + 10, GROUND - 15, 2, 6, "#3a2a2a");
    }

    function drawCinema(sx, label) {
        const w = 62;
        const h = 48;
        const l = sx - w / 2;
        const t = GROUND - h;
        rect(l, t, w, h, "#6e2a48");
        rect(l - 2, t, w + 4, 3, "#4c1d33");
        rect(l + 4, t + 6, w - 8, 11, "#ffd36d");
        drawText(label, sx, t + 9, Math.min(5, Math.floor((w - 12) / label.length)), "#5a1d33");
        for (let i = 0; i < 14; i++) {
            const on = (Math.floor(time * 4) + i) % 2 === 0;
            rect(l + 5 + i * 4, t + 4, 1, 1, on ? "#ffffff" : "#c08a3a");
            rect(l + 5 + i * 4, t + 18, 1, 1, on ? "#c08a3a" : "#ffffff");
        }
        rect(l + 5, t + 23, 9, 13, "#8cf0ff");
        rect(l + w - 14, t + 23, 9, 13, "#ff7aa2");
        rect(sx - 8, GROUND - 20, 16, 20, "#2a1420");
        rect(sx - 1, GROUND - 20, 1, 20, "#5a2a3a");
    }

    function drawBus(sx) {
        const l = sx - 24;
        const t = GROUND - 25;
        rect(l, t, 48, 20, "#7c5cd6");
        rect(l, t + 13, 48, 2, "#ffd36d");
        for (let i = 0; i < 5; i++) rect(l + 9 + i * 7, t + 3, 5, 6, "#bfe6f5");
        rect(l + 2, t + 3, 5, 15, "#5a40a8");
        rect(l + 44, t + 3, 3, 6, "#bfe6f5");
        rect(l + 46, t + 14, 2, 2, "#fff3b0");
        rect(l + 12, t - 5, 24, 5, "#2a2740");
        drawText("LIMA", sx, t - 4, 3, "#ffd36d");
        pixelCircle(l + 10, GROUND - 4, 4, "#1b1a26");
        pixelCircle(l + 38, GROUND - 4, 4, "#1b1a26");
        rect(l + 9, GROUND - 5, 2, 2, "#9a93b8");
        rect(l + 37, GROUND - 5, 2, 2, "#9a93b8");
    }

    function drawEmojiProp(sx, ch, size, lift = 0) {
        const img = emojiSprite(ch, size);
        ctx.drawImage(img, Math.round(sx - img.width / 2), Math.round(GROUND - img.height - lift + Math.sin(time * 2) * (lift ? 2 : 0)));
    }

    function drawProps(th, cam) {
        for (const m of MEMORIES) {
            if (m.x - cam < -160 || m.x - cam > W + 160) continue;
            for (const p of m.props) {
                const sx = m.x + p.dx - cam;
                switch (p.t) {
                    case "desk": drawDesk(sx, p.screen); break;
                    case "chair": drawChair(sx); break;
                    case "sign": drawSign(sx, p.lines); break;
                    case "lamp": drawLamp(sx, th); break;
                    case "bench": drawBench(sx); break;
                    case "cinema": drawCinema(sx, p.label); break;
                    case "cat": {
                        const tail = Math.sin(time * 3 + p.dx) > 0 ? 0 : 1;
                        ctx.drawImage(p.flip ? sprites.cat.left : sprites.cat.right, Math.round(sx - 5), GROUND - 7 - tail);
                        break;
                    }
                    case "emoji": drawEmojiProp(sx, p.e, p.size, p.lift || 0); break;
                }
            }
        }
        const busX = LAST.x + BUS_DX + (cutscene ? cutscene.busOffset : 0) - cam;
        if (busX > -40 && busX < W + 40) drawBus(busX);
    }

    function drawShadow(x) {
        ctx.globalAlpha = 0.25;
        rect(x - 5, GROUND - 1, 10, 2, "#000000");
        ctx.globalAlpha = 1;
    }

    function heroFrame(entity, set, isPlayer) {
        if (isPlayer && !entity.grounded) return set.jump;
        if (!entity.moving) return set.idle;
        const f = Math.floor(entity.animT / 0.14) % 4;
        return f === 0 ? set.walkA : f === 2 ? set.walkB : set.idle;
    }

    function drawCharacter(entity, set, isPlayer, cam) {
        const spr = heroFrame(entity, set, isPlayer);
        const x = entity.x - cam;
        drawShadow(x);
        ctx.drawImage(entity.face >= 0 ? spr.right : spr.left, Math.round(x - spr.w / 2), Math.round(entity.y - spr.h));
    }

    function drawCollectibles(cam) {
        for (const m of MEMORIES) {
            const sx = m.x - cam;
            if (sx < -20 || sx > W + 20) continue;
            if (m.collected) {
                ctx.globalAlpha = 0.85;
                ctx.drawImage(sprites.heartMini.right, Math.round(sx - 2), GROUND + 8);
                ctx.globalAlpha = 1;
                continue;
            }
            const y = 108 + Math.sin(time * 2.6 + m.index) * 3;
            ctx.globalAlpha = 0.22 + 0.1 * Math.sin(time * 4);
            pixelCircle(sx, y, 11, "#ffd36d");
            ctx.globalAlpha = 0.45;
            pixelCircle(sx, y, 7, "#fff3c4");
            ctx.globalAlpha = 1;
            const icon = emojiSprite(m.icon, 12);
            ctx.drawImage(icon, Math.round(sx - icon.width / 2), Math.round(y - icon.height / 2));
            for (let k = 0; k < 4; k++) {
                const a = time * 2 + k * Math.PI / 2;
                rect(sx + Math.cos(a) * 14, y + Math.sin(a) * 14, 1, 1, "#ffffff");
            }
        }
    }

    function drawParticles(cam) {
        for (const p of particles) {
            const a = clamp(p.life / p.max, 0, 1);
            ctx.globalAlpha = a;
            if (p.type === "heart") ctx.drawImage(sprites.heartMini.right, Math.round(p.x - cam - 2), Math.round(p.y));
            else if (p.type === "dust") rect(p.x - cam, p.y, 1, 1, "#e8dcc8");
            else rect(p.x - cam, p.y, 1, 1, p.color);
        }
        ctx.globalAlpha = 1;
    }

    function drawRain(th) {
        if (th.rain <= 0.02) return;
        ctx.globalAlpha = th.rain * 0.28;
        rect(0, 0, W, H, "#0a0a1e");
        ctx.globalAlpha = th.rain * 0.55;
        for (const d of drops) rect(d.x, d.y, 1, d.l, "#b8c8ff");
        ctx.globalAlpha = 1;
    }

    function drawBanner() {
        if (!banner) return;
        const t = banner.t;
        const a = t < 0.4 ? t / 0.4 : t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 0.6) : 1;
        ctx.globalAlpha = a;
        rect(W / 2 - 84, 18, 168, 32, "#141322");
        rect(W / 2 - 84, 18, 168, 1, "#ffd36d");
        rect(W / 2 - 84, 49, 168, 1, "#ffd36d");
        drawText(`LV. ${String(banner.lvl).padStart(2, "0")}`, W / 2, 23, 7, "#ffd36d");
        drawText(LEVELS[banner.lvl - 1].toUpperCase(), W / 2, 36, 5, "#ffffff");
        ctx.globalAlpha = 1;
    }

    function drawOverlay() {
        if (state === "title") {
            ctx.globalAlpha = 0.55;
            rect(0, 0, W, H, "#0c0a18");
            ctx.globalAlpha = 1;
            drawText("LOVE SYSTEM", W / 2, 54, 12, "#ffd36d");
            drawText(`♥ CARTUCHO ${CONFIG.cartridge} ♥`, W / 2, 76, 5, "#ff7aa2");
            drawText(`${CONFIG.player1}  &  ${CONFIG.player2}`, W / 2, 92, 5, "#ffffff");
            if (Math.floor(time * 2) % 2 === 0) drawText("PRESIONA START", W / 2, 116, 6, "#ffffff");
        } else if (state === "end") {
            ctx.globalAlpha = Math.min(0.6, cutscene ? cutscene.t * 0.3 : 0.6);
            rect(0, 0, W, H, "#0c0a18");
            ctx.globalAlpha = 1;
            drawText("FIN DEL CARTUCHO 01", W / 2, 50, 8, "#ffd36d");
            drawText("CONTINUARÁ...", W / 2, 70, 6, "#ffffff");
            drawText(`♥ ${collected} / ${MEMORIES.length} RECUERDOS ♥`, W / 2, 88, 5, "#ff7aa2");
        }
    }

    function render() {
        ctx.setTransform(PX, 0, 0, PX, 0, 0);
        ctx.imageSmoothingEnabled = false;
        const cam = Math.round(camX);
        const th = themeAt(cam + W / 2);

        drawSky(th);
        drawStars(th, cam);
        drawSun(th);
        drawClouds(th, cam);
        drawMountains(th, cam);
        drawRainbow(cam);
        drawCity(th, cam);
        drawHills(th, cam);
        drawPines(th, cam);
        drawGround(th, cam);
        for (const tree of trees) {
            const sx = tree.x - cam;
            if (sx > -40 && sx < W + 40) drawTree(sx, th, tree.s);
        }
        drawProps(th, cam);
        if (her.visible) drawCharacter(her, sprites.her, false, cam);
        drawCharacter(player, sprites.him, true, cam);
        drawCollectibles(cam);
        drawParticles(cam);
        drawRain(th);
        drawBanner();
        drawOverlay();
    }

    /* ----- Controles ----- */
    const KEY_LEFT = ["ArrowLeft", "Left", "a", "A"];
    const KEY_RIGHT = ["ArrowRight", "Right", "d", "D"];
    const KEY_JUMP = [" ", "Spacebar", "ArrowUp", "Up", "w", "W"];

    function focusGame() {
        if (!el.section) return;
        try {
            el.section.focus({ preventScroll: true });
        } catch (err) {
            el.section.focus();
        }
    }

    window.addEventListener("keydown", (event) => {
        if (!document.body.classList.contains("game-active")) return;
        const target = event.target;
        if (target && target.closest && target.closest("input, textarea, select")) return;
        const onButton = target && target.tagName === "BUTTON";
        const key = event.key;

        if (KEY_LEFT.includes(key)) {
            keys.left = true;
            event.preventDefault();
        } else if (KEY_RIGHT.includes(key)) {
            keys.right = true;
            event.preventDefault();
        } else if (KEY_JUMP.includes(key)) {
            if (onButton && (key === " " || key === "Spacebar")) return;
            event.preventDefault();
            if (state === "play") jumpQueued = true;
            else if (!event.repeat && (state === "dialog" || state === "end")) advance();
        } else if (key === "Enter") {
            if (onButton) return;
            if (state !== "play" && !event.repeat) {
                event.preventDefault();
                advance();
            }
        } else if (key === "ArrowDown") {
            event.preventDefault();
        }
    });

    window.addEventListener("keyup", (event) => {
        if (KEY_LEFT.includes(event.key)) keys.left = false;
        if (KEY_RIGHT.includes(event.key)) keys.right = false;
    });

    window.addEventListener("blur", () => {
        keys.left = false;
        keys.right = false;
    });

    el.padButtons.forEach((button) => {
        const key = button.dataset.lgKey;
        const press = (event) => {
            event.preventDefault();
            visible = true;
            button.classList.add("is-pressed");
            if (button.setPointerCapture && event.pointerId !== undefined) {
                try { button.setPointerCapture(event.pointerId); } catch (err) { /* sin captura */ }
            }
            if (state === "title") {
                advance();
                return;
            }
            syncActive();
            if (key === "jump") {
                if (state === "play") jumpQueued = true;
            } else {
                keys[key] = true;
            }
        };
        const release = () => {
            button.classList.remove("is-pressed");
            if (key !== "jump") keys[key] = false;
        };
        if (window.PointerEvent) {
            button.addEventListener("pointerdown", press);
            button.addEventListener("pointerup", release);
            button.addEventListener("pointercancel", release);
            button.addEventListener("lostpointercapture", release);
        } else {
            // Respaldo para iPhone/iPad antiguos sin Pointer Events
            button.addEventListener("touchstart", press, { passive: false });
            button.addEventListener("touchend", release);
            button.addEventListener("touchcancel", release);
            button.addEventListener("mousedown", press);
            button.addEventListener("mouseup", release);
            button.addEventListener("mouseleave", release);
        }
        button.addEventListener("contextmenu", (event) => event.preventDefault());
    });

    if (el.continueBtn) {
        el.continueBtn.addEventListener("click", () => {
            visible = true;
            advance();
            focusGame();
        });
    }

    if (el.restartBtn) {
        el.restartBtn.addEventListener("click", () => {
            visible = true;
            reset();
            startGame();
            focusGame();
        });
    }

    canvas.addEventListener(window.PointerEvent ? "pointerdown" : "click", () => {
        visible = true;
        if (state === "title") advance();
        else syncActive();
        focusGame();
    });

    if ("IntersectionObserver" in window && el.section) {
        new IntersectionObserver((entries) => {
            for (const entry of entries) {
                visible = entry.isIntersecting;
                if (!visible) {
                    keys.left = false;
                    keys.right = false;
                }
                syncActive();
            }
        }, { threshold: 0.05 }).observe(el.section);
    } else {
        visible = true;
    }

    /* ----- Bucle ----- */
    reset();
    showTitle();
    render();

    if (document.fonts && document.fonts.load) {
        document.fonts.load('8px "Press Start 2P"').then(render).catch(() => {});
    }

    let last = performance.now();
    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (visible && !document.body.classList.contains("is-intro")) {
            update(dt);
            render();
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}
