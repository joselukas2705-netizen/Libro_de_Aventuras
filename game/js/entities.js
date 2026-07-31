export function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function normalizeCamera(camera) {
    if (!camera || typeof camera === "number") return { x: 0, y: 0 };
    return camera;
}

export function drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawOutline(ctx, x, y, w, h, color = "#20151f") {
    drawPixelRect(ctx, x - 1, y - 1, w + 2, h + 2, color);
}

export class Entity {
    constructor(config) {
        Object.assign(this, config);
        this.solid = Boolean(config.solid);
        this.visible = config.visible !== false;
    }

    get rect() {
        return { x: this.x, y: this.y, w: this.w, h: this.h };
    }

    update() {}

    draw(ctx, camera) {
        if (!this.visible) return;
        camera = normalizeCamera(camera);
        const x = this.x - camera.x;
        const y = this.y - camera.y;
        drawPixelRect(ctx, x, y, this.w, this.h, this.color || "#888");
    }
}

export class MovingObstacle extends Entity {
    constructor(config) {
        super(config);
        this.originX = config.x;
        this.originY = config.y;
        this.axis = config.axis || "x";
        this.range = config.range || 80;
        this.speed = config.speed || 32;
        this.phase = config.phase || 0;
    }

    update(dt, game = { elapsed: performance.now() / 1000 }) {
        const t = game.elapsed * this.speed * 0.02 + this.phase;
        const offset = Math.sin(t) * this.range;
        if (this.axis === "x") this.x = this.originX + offset;
        else this.y = this.originY + offset;
    }

    draw(ctx, frame = 0) {
        drawMapObject(ctx, this, { x: 0, y: 0 }, frame);
    }
}

export class MovingPerson extends Entity {
    constructor(config) {
        super({ w: 16, h: 30, ...config });
        this.originX = config.x;
        this.originY = config.y;
        this.axis = config.axis || "x";
        this.range = config.range || 90;
        this.speed = config.speed || 24;
        this.phase = config.phase || 0;
        this.direction = config.direction || "down";
    }

    update(dt, game = { elapsed: performance.now() / 1000 }) {
        const t = game.elapsed * this.speed * 0.018 + this.phase;
        const offset = Math.sin(t) * this.range;
        const previousX = this.x;
        const previousY = this.y;
        if (this.axis === "x") this.x = this.originX + offset;
        else this.y = this.originY + offset;
        const dx = this.x - previousX;
        const dy = this.y - previousY;
        if (Math.abs(dx) > Math.abs(dy)) this.direction = dx >= 0 ? "right" : "left";
        else if (Math.abs(dy) > 0.02) this.direction = dy >= 0 ? "down" : "up";
        this.walking = true;
    }

    draw(ctx, frame = 0) {
        drawPerson(ctx, this, { x: 0, y: 0 }, frame, true);
    }
}

export function drawMapObject(ctx, object, camera = { x: 0, y: 0 }, frame = 0) {
    camera = normalizeCamera(camera);
    const x = Math.round(object.x - camera.x);
    const y = Math.round(object.y - camera.y);
    const w = object.w;
    const h = object.h;
    const kind = object.kind || object.id;

    switch (kind) {
        case "bed":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#7e3850");
            drawPixelRect(ctx, x + 5, y + 5, w - 10, h - 9, "#f2c7d7");
            drawPixelRect(ctx, x + 6, y + 6, 14, 12, "#fff1dc");
            drawPixelRect(ctx, x + w - 10, y + 8, 5, h - 13, "#b14b68");
            break;
        case "table":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#8b572a");
            drawPixelRect(ctx, x + 3, y + 3, w - 6, h - 6, "#c28542");
            drawPixelRect(ctx, x + 6, y + 6, w - 12, 3, "#e1a45c");
            drawPixelRect(ctx, x + 6, y + h - 7, 5, 8, "#5c351f");
            drawPixelRect(ctx, x + w - 11, y + h - 7, 5, 8, "#5c351f");
            break;
        case "window":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#7ad5ff");
            drawPixelRect(ctx, x + w / 2 - 1, y, 2, h, "#fff4c8");
            drawPixelRect(ctx, x, y + h / 2 - 1, w, 2, "#fff4c8");
            drawPixelRect(ctx, x + 4, y + 4, 8, 6, "#c9f3ff");
            break;
        case "door":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#6d3f25");
            drawPixelRect(ctx, x + w - 6, y + h / 2, 3, 3, "#ffd36d");
            break;
        case "house":
            drawOutline(ctx, x, y + 10, w, h - 10);
            drawPixelRect(ctx, x, y + 10, w, h - 10, object.color || "#ba6b54");
            drawPixelRect(ctx, x - 4, y, w + 8, 14, "#8d3e45");
            drawPixelRect(ctx, x - 2, y + 10, w + 4, 3, "#f0b067");
            drawPixelRect(ctx, x + 10, y + 25, 18, 16, "#5fc6e8");
            drawPixelRect(ctx, x + w - 24, y + h - 28, 14, 28, "#5a3023");
            break;
        case "tree":
            drawOutline(ctx, x + 1, y + 1, w - 2, h - 15);
            drawPixelRect(ctx, x + w / 2 - 4, y + h - 18, 8, 18, "#6f4124");
            drawPixelRect(ctx, x + 2, y + 2, w - 4, h - 16, "#2aa36b");
            drawPixelRect(ctx, x + 8, y - 2, w - 16, h - 20, "#52c77d");
            drawPixelRect(ctx, x + 12, y + 8, 5, 4, "#87e497");
            break;
        case "shop":
            drawOutline(ctx, x, y + 12, w, h - 12);
            drawPixelRect(ctx, x, y + 12, w, h - 12, "#ce715f");
            drawPixelRect(ctx, x, y + 12, w, 10, "#ffe078");
            drawPixelRect(ctx, x + 8, y + 18, w - 16, 2, "#9d3650");
            drawPixelRect(ctx, x + 8, y + 32, 22, 16, "#7ad5ff");
            drawPixelRect(ctx, x + w - 28, y + h - 30, 18, 30, "#50302a");
            break;
        case "bench":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y + 8, w, 5, "#a86432");
            drawPixelRect(ctx, x + 4, y, w - 8, 5, "#c88442");
            drawPixelRect(ctx, x + 4, y + 4, w - 8, 2, "#7a4726");
            drawPixelRect(ctx, x + 6, y + 13, 4, 8, "#6d4124");
            drawPixelRect(ctx, x + w - 10, y + 13, 4, 8, "#6d4124");
            break;
        case "station":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#3d3b55");
            drawPixelRect(ctx, x + 8, y + 8, w - 16, 16, "#8659ff");
            drawPixelRect(ctx, x + 18, y + 12, 46, 6, "#f8e7ff");
            drawPixelRect(ctx, x + 14, y + h - 28, w - 28, 20, "#181322");
            break;
        case "recharge":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#2d2740");
            drawPixelRect(ctx, x + 6, y + 5, w - 12, 10, "#4ed0ff");
            drawPixelRect(ctx, x + 10, y + 19, 18, 10, "#181322");
            drawPixelRect(ctx, x + w - 18, y + 20, 9, 9, "#ffd36d");
            drawPixelRect(ctx, x + 8, y + h - 6, w - 16, 3, "#8659ff");
            break;
        case "route":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, "#292238");
            drawPixelRect(ctx, x + 6, y + 6, w - 12, h - 12, "#151020");
            drawPixelRect(ctx, x + 12, y + 13, w - 24, 3, "#c77dff");
            drawPixelRect(ctx, x + 12, y + 22, w - 38, 3, "#52d17f");
            drawPixelRect(ctx, x + 12, y + 31, w - 30, 3, "#4ed0ff");
            drawPixelRect(ctx, x + w - 22, y + 12, 10, 10, "#ffd36d");
            break;
        case "stage":
            drawOutline(ctx, x, y + 8, w, h - 8);
            drawPixelRect(ctx, x, y + h - 20, w, 20, "#2c203d");
            drawPixelRect(ctx, x + 8, y + 8, w - 16, h - 28, "#403051");
            const pulse = Math.sin(frame * 0.07) * 8;
            ctx.fillStyle = `rgba(174, 91, 255, ${0.22 + pulse / 80})`;
            ctx.fillRect(x + 14, y + 12, w - 28, h - 34);
            drawPixelRect(ctx, x + 26, y + 22, 22, 48, "#241831");
            drawPixelRect(ctx, x + w - 48, y + 22, 22, 48, "#241831");
            drawPixelRect(ctx, x + w / 2 - 18, y + 34, 36, 12, "#f4d36a");
            break;
        case "car":
            drawOutline(ctx, x, y + 2, w, h - 2);
            drawPixelRect(ctx, x, y + 6, w, h - 8, object.color || "#ff4d6d");
            drawPixelRect(ctx, x + 8, y, w - 16, 10, "#7ad5ff");
            drawPixelRect(ctx, x + 5, y + 9, w - 10, 3, "rgba(255,255,255,0.28)");
            drawPixelRect(ctx, x + 5, y + h - 4, 7, 5, "#17131d");
            drawPixelRect(ctx, x + w - 12, y + h - 4, 7, 5, "#17131d");
            break;
        case "wrong_a":
        case "wrong_b":
        case "correct":
        case "gate":
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, object.correct ? "#6d3f9c" : "#4b405a");
            drawPixelRect(ctx, x + 5, y + 5, w - 10, 7, object.correct ? "#d9b6ff" : "#c8c0d3");
            drawPixelRect(ctx, x + 8, y + 18, w - 16, h - 22, "#1d1527");
            drawPixelRect(ctx, x + w / 2 - 7, y + 16, 14, 4, object.correct ? "#ffd36d" : "#8f86a0");
            break;
        default:
            drawOutline(ctx, x, y, w, h);
            drawPixelRect(ctx, x, y, w, h, object.color || "#806070");
    }
}

export function drawNpc(ctx, npc, camera = { x: 0, y: 0 }, frame = 0) {
    drawPerson(ctx, npc, camera, frame, false);
}

export function drawPerson(ctx, person, camera = { x: 0, y: 0 }, frame = 0, walking = false) {
    camera = normalizeCamera(camera);
    const x = Math.round(person.x - camera.x);
    const y = Math.round(person.y - camera.y);
    const phase = frame * 0.004 + (person.phase || 0);
    const wave = Math.sin(phase);
    const bob = walking ? (wave > 0.82 ? 1 : 0) : 0;
    const step = walking ? Math.round(Math.sin(phase * 1.35)) : 0;
    const clothes = person.clothes || "#6ec7ff";
    const hair = person.hair || "#3b2630";
    const skin = person.skin || "#d99a6c";
    const pants = person.pants || "#252236";
    const accent = person.accent || "#fff2ba";
    const outline = "#20151f";

    drawPixelRect(ctx, x + 2, y + 28, 16, 3, "rgba(0, 0, 0, 0.25)");
    drawPixelRect(ctx, x + 3, y + bob - 2, 14, 29, outline);
    drawPixelRect(ctx, x + 5, y + 8 + bob, 10, 15, clothes);
    drawPixelRect(ctx, x + 7, y + bob, 7, 8, skin);
    drawPixelRect(ctx, x + 5, y - 2 + bob, 11, 5, hair);
    drawPixelRect(ctx, x + 4, y + 2 + bob, 3, 7, hair);
    drawPixelRect(ctx, x + 13, y + 2 + bob, 3, 7, hair);
    drawPixelRect(ctx, x + 8, y + 10 + bob, 6, 3, accent);
    drawPixelRect(ctx, x + 4, y + 11 + bob + step, 3, 9, skin);
    drawPixelRect(ctx, x + 14, y + 11 + bob - step, 3, 9, skin);
    drawPixelRect(ctx, x + 5, y + 22 + bob + step, 4, 8, pants);
    drawPixelRect(ctx, x + 12, y + 22 + bob - step, 4, 8, pants);
    drawPixelRect(ctx, x + 4, y + 29 + bob + step, 6, 2, outline);
    drawPixelRect(ctx, x + 11, y + 29 + bob - step, 6, 2, outline);

    if (person.role === "guard") {
        drawPixelRect(ctx, x + 3, y + 5 + bob, 15, 4, "#6d52b3");
        drawPixelRect(ctx, x + 6, y + 13 + bob, 9, 2, "#ffd36d");
    } else if (person.role === "vendor") {
        drawPixelRect(ctx, x + 5, y + 4 + bob, 11, 3, "#ffb84d");
        drawPixelRect(ctx, x + 16, y + 10 + bob, 3, 8, "#ffd36d");
    } else if (person.role === "student") {
        drawPixelRect(ctx, x + 3, y + 13 + bob, 4, 10, "#4e314f");
    }
}

export function drawItem(ctx, item, camera = { x: 0, y: 0 }, frame = 0) {
    camera = normalizeCamera(camera);
    const x = Math.round(item.x - camera.x);
    const y = Math.round(item.y - camera.y + Math.sin(frame * 0.12) * 2);
    const color = item.color || "#ffd36d";
    drawPixelRect(ctx, x - 2, y + item.h, item.w + 4, 2, "rgba(0, 0, 0, 0.25)");

    if (item.id === "ticket") {
        drawOutline(ctx, x - 1, y - 1, 17, 12);
        drawPixelRect(ctx, x - 1, y - 1, 17, 12, "#b070ff");
        drawPixelRect(ctx, x + 2, y + 1, 11, 8, "#ffe9ff");
        drawPixelRect(ctx, x + 4, y + 3, 7, 2, "#8659ff");
        drawPixelRect(ctx, x + 4, y + 7, 5, 1, "#c77dff");
        drawPixelRect(ctx, x - 1, y + 3, 2, 2, "#160d1f");
        drawPixelRect(ctx, x + 14, y + 6, 2, 2, "#160d1f");
        return;
    }

    if (item.id === "transport_card") {
        drawOutline(ctx, x - 1, y - 1, 17, 12);
        drawPixelRect(ctx, x - 1, y - 1, 17, 12, "#1597c7");
        drawPixelRect(ctx, x + 1, y + 1, 13, 8, "#4ed0ff");
        drawPixelRect(ctx, x + 3, y + 3, 8, 2, "#e9fdff");
        drawPixelRect(ctx, x + 3, y + 7, 10, 1, "#0d5470");
        return;
    }

    if (item.id === "backpack") {
        drawOutline(ctx, x - 1, y - 1, 18, 16);
        drawPixelRect(ctx, x + 1, y - 1, 14, 5, "#8f253a");
        drawPixelRect(ctx, x, y + 3, 16, 12, "#e63d4e");
        drawPixelRect(ctx, x + 3, y + 6, 10, 7, "#ff9aa8");
        drawPixelRect(ctx, x + 5, y - 3, 6, 3, "#ffd7dc");
        drawPixelRect(ctx, x + 2, y + 4, 2, 8, "#8f253a");
        drawPixelRect(ctx, x + 12, y + 4, 2, 8, "#8f253a");
        return;
    }

    if (item.id === "neighbor_keychain") {
        drawOutline(ctx, x, y, 12, 12);
        drawPixelRect(ctx, x + 2, y, 8, 8, "#ffd36d");
        drawPixelRect(ctx, x + 4, y + 2, 4, 4, "#fff6c8");
        drawPixelRect(ctx, x + 6, y + 8, 2, 5, "#ffd36d");
        drawPixelRect(ctx, x + 8, y + 11, 4, 2, "#ffd36d");
        return;
    }

    if (item.id === "route_note") {
        drawOutline(ctx, x - 1, y - 1, 15, 14);
        drawPixelRect(ctx, x, y, 13, 12, "#f6e6ff");
        drawPixelRect(ctx, x + 2, y + 3, 9, 1, "#b070ff");
        drawPixelRect(ctx, x + 2, y + 6, 7, 1, "#b070ff");
        drawPixelRect(ctx, x + 9, y + 9, 3, 3, "#c77dff");
        return;
    }

    if (item.id === "purple_map") {
        drawOutline(ctx, x - 1, y - 1, 15, 14);
        drawPixelRect(ctx, x, y, 13, 12, "#f8e7ff");
        drawPixelRect(ctx, x + 2, y + 2, 2, 8, "#b070ff");
        drawPixelRect(ctx, x + 5, y + 5, 6, 2, "#c77dff");
        drawPixelRect(ctx, x + 9, y + 2, 2, 2, "#ffcf5e");
        return;
    }

    if (item.id === "calico_coin") {
        drawOutline(ctx, x, y, 10, 10);
        drawPixelRect(ctx, x + 1, y, 8, 10, "#ffe58a");
        drawPixelRect(ctx, x, y + 2, 10, 6, "#ffd36d");
        drawPixelRect(ctx, x + 3, y + 3, 4, 3, "#fff9ca");
        return;
    }

    if (item.id === "snack") {
        drawOutline(ctx, x - 1, y - 1, 14, 12);
        drawPixelRect(ctx, x, y + 2, 12, 8, "#ffb84d");
        drawPixelRect(ctx, x + 2, y + 3, 8, 6, "#fff0bf");
        drawPixelRect(ctx, x - 2, y + 4, 3, 4, "#ff6d79");
        drawPixelRect(ctx, x + 11, y + 4, 3, 4, "#ff6d79");
        return;
    }

    drawOutline(ctx, x, y, item.w, item.h);
    drawPixelRect(ctx, x, y, item.w, item.h, color);
    drawPixelRect(ctx, x + 2, y + 2, item.w - 4, item.h - 4, item.inner || "#fff6b5");
}
