const KEY_MAP = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right"
};

const BLOCKED_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD",
    "Space",
    "Enter",
    "KeyE",
    "Escape",
    "KeyM"
]);

export class InputManager {
    constructor(game, elements) {
        this.game = game;
        this.elements = elements;
        this.directions = { up: false, down: false, left: false, right: false };
        this.enabled = false;
        this.bound = [];
    }

    attach() {
        if (this.enabled) return;
        this.enabled = true;
        document.body.classList.add("rpg-controls-locked");

        this.on(window, "keydown", (event) => this.handleKeyDown(event), { capture: true });
        this.on(window, "keyup", (event) => this.handleKeyUp(event), { capture: true });
        this.on(window, "blur", () => this.clearDirections());

        this.elements.touchControls.querySelectorAll("[data-dir]").forEach((button) => {
            const direction = button.dataset.dir;
            this.on(button, "pointerdown", (event) => this.setTouchDirection(event, direction, true));
            this.on(button, "pointerup", (event) => this.setTouchDirection(event, direction, false));
            this.on(button, "pointercancel", (event) => this.setTouchDirection(event, direction, false));
            this.on(button, "pointerleave", (event) => this.setTouchDirection(event, direction, false));
        });

        this.on(this.elements.actionTouch, "pointerdown", (event) => {
            event.preventDefault();
            this.game.requestAction();
        });
    }

    detach() {
        this.enabled = false;
        document.body.classList.remove("rpg-controls-locked");
        this.clearDirections();
        this.bound.forEach(({ target, type, handler, options }) => {
            target.removeEventListener(type, handler, options);
        });
        this.bound = [];
    }

    on(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        this.bound.push({ target, type, handler, options });
    }

    handleKeyDown(event) {
        if (!this.enabled || !this.game.isActive()) return;

        if (BLOCKED_KEYS.has(event.code)) {
            event.preventDefault();
            event.stopPropagation();
        }

        const direction = KEY_MAP[event.code];
        if (direction) {
            this.directions[direction] = true;
            return;
        }

        if (event.code === "Space" || event.code === "Enter" || event.code === "KeyE") {
            this.game.requestAction();
            return;
        }

        if (event.code === "Escape") {
            this.game.togglePause();
            return;
        }

        if (event.code === "KeyM") {
            this.game.toggleSound();
        }
    }

    handleKeyUp(event) {
        if (BLOCKED_KEYS.has(event.code)) {
            event.preventDefault();
            event.stopPropagation();
        }

        const direction = KEY_MAP[event.code];
        if (direction) this.directions[direction] = false;
    }

    setTouchDirection(event, direction, active) {
        event.preventDefault();
        if (!this.enabled || !this.game.isActive()) return;
        this.directions[direction] = active;
        if (active) {
            try {
                event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
                // Some browsers reject capture after cancellation; directional state still works.
            }
        }
    }

    getVector() {
        let x = 0;
        let y = 0;
        if (this.directions.left) x -= 1;
        if (this.directions.right) x += 1;
        if (this.directions.up) y -= 1;
        if (this.directions.down) y += 1;

        if (x && y) {
            const factor = Math.SQRT1_2;
            x *= factor;
            y *= factor;
        }

        return { x, y };
    }

    clearDirections() {
        this.directions.up = false;
        this.directions.down = false;
        this.directions.left = false;
        this.directions.right = false;
    }
}
