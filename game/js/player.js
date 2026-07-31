import { drawPixelCat, getCatDefinition } from "./cats.js";

export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 14;
        this.h = 20;
        this.speed = 92;
        this.direction = "down";
        this.moving = false;
        this.anim = 0;
        this.mode = "idle";
        this.pickupTimer = 0;
        this.trail = [{ x, y }];
    }

    get rect() {
        return { x: this.x - 6, y: this.y - 11, w: 12, h: 16 };
    }

    getRect(dx = 0, dy = 0) {
        return { x: this.x - 6 + dx, y: this.y - 11 + dy, w: 12, h: 16 };
    }

    getCenter() {
        return { x: this.x, y: this.y - 2 };
    }

    setIdle(dt = 0) {
        this.moving = false;
        if (this.pickupTimer > 0) this.pickupTimer -= dt;
        if (this.pickupTimer <= 0 && this.mode !== "celebrate") this.mode = "idle";
        this.anim += 0.045;
    }

    updateAnimation(dt, vector) {
        this.moving = Boolean(vector.x || vector.y);
        if (this.moving) {
            if (Math.abs(vector.x) > Math.abs(vector.y)) this.direction = vector.x > 0 ? "right" : "left";
            else this.direction = vector.y > 0 ? "down" : "up";
        }
        if (this.pickupTimer > 0) {
            this.pickupTimer -= dt;
            if (this.pickupTimer <= 0) this.mode = this.moving ? "walk" : "idle";
        } else if (this.mode !== "celebrate") {
            this.mode = this.moving ? "walk" : "idle";
        }
        this.anim += dt * (this.moving ? 10 : 4);
    }

    pickup() {
        this.mode = "pickup";
        this.pickupTimer = 0.42;
    }

    celebrate(dt) {
        this.mode = "celebrate";
        this.anim += dt * 8;
    }

    resetTrail() {
        this.trail = [{ x: this.x, y: this.y }];
    }

    update(dt, input, game) {
        const vector = game.canMove() ? input.getVector() : { x: 0, y: 0 };
        this.moving = Boolean(vector.x || vector.y);
        if (this.moving) {
            if (Math.abs(vector.x) > Math.abs(vector.y)) this.direction = vector.x > 0 ? "right" : "left";
            else this.direction = vector.y > 0 ? "down" : "up";
            game.movePlayer(vector.x * this.speed * dt, vector.y * this.speed * dt);
        }

        this.anim += dt * (this.moving ? 10 : 4);
        this.recordTrail();
    }

    recordTrail() {
        const last = this.trail[this.trail.length - 1];
        if (!last || Math.hypot(last.x - this.x, last.y - this.y) > 4) {
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 40) this.trail.shift();
        }
    }

    draw(ctx, camera = { x: 0, y: 0 }) {
        if (!camera || typeof camera === "number") camera = { x: 0, y: 0 };
        const x = Math.round(this.x - camera.x);
        const y = Math.round(this.y - camera.y);
        const step = this.moving ? Math.round(Math.sin(this.anim)) : 0;
        const hair = Math.round(Math.sin(this.anim * 0.7));
        const armWave = this.mode === "celebrate" ? Math.round(Math.sin(this.anim) * 2) : 0;
        const outline = "#23151f";
        const hairDark = "#6c2f35";
        const hairBase = "#b24d42";
        const hairLight = "#e0715d";
        const skin = "#f0b28f";
        const blush = "#f08091";
        const eye = "#4fa66f";
        const dressDark = "#9d2f47";
        const dressRed = this.mode === "celebrate" ? "#e64c63" : "#c83c50";
        const dressLight = "#ffd7dc";
        const shoe = "#8f253a";
        const pixel = (rx, ry, rw, rh, color) => {
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
        };

        ctx.save();
        ctx.translate(x, y);

        pixel(-9, 9, 18, 4, "rgba(0, 0, 0, 0.3)");

        if (this.direction === "up") {
            pixel(-8, -18 + hair, 16, 22, outline);
            pixel(-6, -18 + hair, 12, 21, hairBase);
            pixel(-5, -19 + hair, 10, 4, hairLight);
            pixel(-7, -10 - hair, 3, 13, hairDark);
            pixel(4, -10 + hair, 3, 13, hairDark);
            pixel(-7, -8, 14, 17, outline);
            pixel(-6, -8, 12, 15, dressRed);
            pixel(-4, -5, 8, 8, dressLight);
            pixel(-7, 5, 14, 4, dressDark);
        } else if (this.direction === "left" || this.direction === "right") {
            const facing = this.direction === "left" ? -1 : 1;
            ctx.save();
            ctx.scale(facing, 1);
            pixel(-7, -18 + hair, 15, 21, outline);
            pixel(-6, -18 + hair, 12, 21, hairBase);
            pixel(-4, -18 + hair, 9, 4, hairLight);
            pixel(3, -13 - hair, 4, 15, hairDark);
            pixel(-3, -16, 9, 9, skin);
            pixel(2, -14, 2, 2, eye);
            pixel(4, -11, 1, 2, blush);
            pixel(-4, -8, 12, 17, outline);
            pixel(-3, -8, 10, 15, dressRed);
            pixel(0, -5, 5, 9, dressLight);
            pixel(-5, -6 + step, 3, 9, skin);
            pixel(5, -6 - step, 3, 8, skin);
            pixel(-4, 7 + step, 4, 7, outline);
            pixel(2, 7 - step, 4, 7, outline);
            pixel(-3, 7 + step, 3, 7, dressLight);
            pixel(3, 7 - step, 3, 7, dressLight);
            pixel(-4, 13 + step, 5, 3, shoe);
            pixel(2, 13 - step, 5, 3, shoe);
            ctx.restore();
        } else {
            pixel(-8, -18 + hair, 16, 22, outline);
            pixel(-6, -18 + hair, 12, 21, hairBase);
            pixel(-4, -19 + hair, 9, 4, hairLight);
            pixel(-7, -12 - hair, 3, 15, hairDark);
            pixel(4, -12 + hair, 3, 15, hairDark);
            pixel(-5, -17, 10, 10, skin);
            pixel(-4, -18, 8, 3, hairLight);
            pixel(-5, -15, 3, 3, hairBase);
            pixel(2, -15, 3, 3, hairBase);
            pixel(-3, -13, 2, 2, eye);
            pixel(2, -13, 2, 2, eye);
            pixel(-5, -10, 2, 2, blush);
            pixel(3, -10, 2, 2, blush);
            pixel(-7, -8, 14, 17, outline);
            pixel(-6, -8, 12, 15, dressRed);
            pixel(-4, -6, 8, 10, dressLight);
            pixel(-6, 4, 12, 5, dressDark);
        }

        if (this.mode === "celebrate") {
            pixel(-10, -13 + armWave, 4, 12, skin);
            pixel(6, -13 - armWave, 4, 12, skin);
            pixel(-11, -18 + armWave, 4, 4, dressLight);
            pixel(7, -18 - armWave, 4, 4, dressLight);
        } else {
            pixel(-9, -7 + step, 3, 10, skin);
            pixel(6, -7 - step, 3, 10, skin);
        }

        pixel(-5, 7 + step, 4, 8, dressLight);
        pixel(1, 7 - step, 4, 8, dressLight);
        pixel(-6, 14 + step, 5, 3, shoe);
        pixel(1, 14 - step, 5, 3, shoe);

        if (this.mode === "pickup") {
            pixel(8, -20, 5, 5, "#ffd36d");
            pixel(10, -24, 2, 3, "#fff4a8");
        }

        ctx.restore();
    }
}

export class CatFollower {
    constructor(catId, playerOrX, y) {
        this.catId = catId;
        this.cat = getCatDefinition(catId);
        if (typeof playerOrX === "object") {
            this.x = playerOrX.x - 18;
            this.y = playerOrX.y + 12;
        } else {
            this.x = playerOrX;
            this.y = y;
        }
        this.anim = 0;
    }

    update(dt, trailOrPlayer, maybePlayer) {
        const player = maybePlayer || trailOrPlayer;
        const trail = Array.isArray(trailOrPlayer) ? trailOrPlayer : player.trail;
        const target = trail[Math.max(0, trail.length - 8)] || player;
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 2) {
            const follow = Math.min(1, dt * 5.5);
            this.x += dx * follow;
            this.y += dy * follow;
        }
        this.anim += dt * 8;
    }

    draw(ctx, camera = { x: 0, y: 0 }) {
        if (!camera || typeof camera === "number") camera = { x: 0, y: 0 };
        drawPixelCat(ctx, this.cat, this.x - camera.x, this.y - camera.y, 1, this.anim);
    }
}
