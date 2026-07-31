export const CAT_DEFS = {
    orange: {
        id: "orange",
        name: "Lucas",
        type: "Gatito naranja",
        personality: "Alegre y curioso.",
        ability: "Detecta pistas u objetos escondidos cercanos.",
        color: "#f59a2f",
        accent: "#ffd36d",
        dark: "#8c4a17",
        outline: "#2a1820",
        eyes: "#25333a"
    },
    calico: {
        id: "calico",
        name: "Luna",
        type: "Gatito calico",
        personality: "Juguetona y valiente.",
        ability: "Encuentra recompensas adicionales durante la aventura.",
        color: "#fff1d7",
        accent: "#df6e2f",
        dark: "#22202a",
        outline: "#2a1820",
        eyes: "#315c48"
    },
    siamese: {
        id: "siamese",
        name: "Liam",
        type: "Gatito siames",
        personality: "Tranquila e inteligente.",
        ability: "Ayuda a identificar rutas correctas y reduce errores.",
        color: "#e9d5b6",
        accent: "#7b5b52",
        dark: "#3c2d38",
        outline: "#2a1820",
        eyes: "#6dc5e8"
    }
};

export function getCatDefinition(id) {
    return CAT_DEFS[id] || CAT_DEFS.orange;
}

export function drawCatPortrait(canvas, catId) {
    const ctx = canvas.getContext("2d");
    const cat = getCatDefinition(catId);
    const scale = canvas.width / 32;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.scale(scale, scale);

    drawPixelCat(ctx, cat, 16, 18, 1.25, 0, true);

    ctx.restore();
}

export function drawPixelCat(ctx, cat, x, y, scale = 1, frame = 0, portrait = false) {
    const bob = portrait ? Math.sin(frame * 0.12) * 0.4 : Math.sin(frame * 0.14) * 0.6;
    const s = scale;
    const px = (value) => Math.round(value);
    const walk = portrait ? 0 : Math.round(Math.sin(frame * 0.32));

    ctx.save();
    ctx.translate(px(x), px(y + bob));
    ctx.scale(s, s);

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(-8, 7, 16, 3);

    ctx.fillStyle = cat.outline;
    ctx.fillRect(-7, -5, 14, 12);
    ctx.fillRect(-6, -11, 12, 9);
    ctx.fillRect(-7, -13, 4, 5);
    ctx.fillRect(3, -13, 4, 5);
    ctx.fillRect(-8, 3, 3, 6);
    ctx.fillRect(5, 3, 3, 6);
    ctx.fillRect(7, -1, 5, 3);
    ctx.fillRect(10, -4, 3, 3);

    ctx.fillStyle = cat.color;
    ctx.fillRect(-5, -4, 10, 10);
    ctx.fillRect(-4, -10, 8, 8);
    ctx.fillRect(-5, -12, 2, 4);
    ctx.fillRect(3, -12, 2, 4);

    ctx.fillStyle = cat.dark;
    if (cat.id === "calico") {
        ctx.fillRect(-4, -10, 3, 4);
        ctx.fillRect(1, -9, 3, 4);
        ctx.fillRect(-5, 3, 3, 3);
        ctx.fillStyle = cat.accent;
        ctx.fillRect(-1, -4, 3, 5);
        ctx.fillRect(3, -1, 2, 5);
        ctx.fillRect(-2, -11, 2, 2);
    } else if (cat.id === "siamese") {
        ctx.fillRect(-4, -9, 8, 6);
        ctx.fillRect(-5, 3, 3, 4);
        ctx.fillRect(2, 3, 3, 4);
        ctx.fillRect(6, -1, 5, 3);
    } else {
        ctx.fillStyle = cat.accent;
        ctx.fillRect(-3, -3, 2, 9);
        ctx.fillRect(1, -3, 2, 9);
        ctx.fillRect(-4, -9, 8, 1);
        ctx.fillRect(-2, -6, 4, 1);
    }

    ctx.fillStyle = cat.dark;
    ctx.fillRect(-6, 2 + walk, 2, 6);
    ctx.fillRect(4, 2 - walk, 2, 6);
    ctx.fillRect(5, -1, 5, 2);
    ctx.fillRect(9, -4, 2, 4);

    ctx.fillStyle = cat.eyes;
    ctx.fillRect(-3, -7, 1, 2);
    ctx.fillRect(2, -7, 1, 2);
    ctx.fillStyle = "#f8bfd1";
    ctx.fillRect(0, -5, 1, 1);
    ctx.fillStyle = cat.outline;
    ctx.fillRect(-6, -5, 3, 1);
    ctx.fillRect(3, -5, 3, 1);
    ctx.fillRect(-8, -3, 3, 1);
    ctx.fillRect(5, -3, 3, 1);

    ctx.restore();
}
