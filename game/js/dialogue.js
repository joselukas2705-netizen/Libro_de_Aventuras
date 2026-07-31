export class DialogueSystem {
    constructor(game, element) {
        this.game = game;
        this.element = element;
        this.queue = [];
        this.current = null;
        this.text = "";
        this.visibleChars = 0;
        this.speed = 48;
        this.done = true;
        this.resolve = null;
        this.lastTick = 0;
    }

    async show(lines) {
        this.queue = Array.isArray(lines) ? [...lines] : [lines];
        this.element.hidden = false;
        this.game.pushState("dialogue");
        return new Promise((resolve) => {
            this.resolve = resolve;
            this.nextLine();
        });
    }

    update(dt) {
        if (!this.current || this.done) return;
        this.lastTick += dt;
        const step = 1 / this.speed;
        while (this.lastTick >= step && this.visibleChars < this.text.length) {
            this.visibleChars += 1;
            this.lastTick -= step;
        }
        if (this.visibleChars >= this.text.length) this.done = true;
        this.render();
    }

    advance() {
        if (!this.current) return;
        if (!this.done) {
            this.visibleChars = this.text.length;
            this.done = true;
            this.render();
            return;
        }

        if (this.current.choices?.length) return;
        this.nextLine();
    }

    nextLine() {
        const next = this.queue.shift();
        if (!next) {
            this.close();
            return;
        }

        this.current = typeof next === "string" ? { speaker: "Aventura", text: next } : next;
        this.text = this.current.text || "";
        this.visibleChars = 0;
        this.lastTick = 0;
        this.done = false;
        this.render();
    }

    render() {
        const speaker = this.current?.speaker || this.current?.name || "Aventura";
        const shown = this.text.slice(0, this.visibleChars);
        const choices = this.done && this.current?.choices?.length
            ? `<div class="rpg-dialogue-actions">${this.current.choices.map((choice, index) => `<button type="button" data-choice="${index}">${choice.label}</button>`).join("")}</div>`
            : `<div class="rpg-dialogue-actions"><button type="button" data-next>Continuar</button></div>`;

        this.element.innerHTML = `<strong>${speaker}</strong><p>${shown}</p>${choices}`;

        this.element.querySelector("[data-next]")?.addEventListener("click", () => this.advance(), { once: true });
        this.element.querySelectorAll("[data-choice]").forEach((button) => {
            button.addEventListener("click", async () => {
                const choice = this.current.choices[Number(button.dataset.choice)];
                this.queue = [];
                this.close();
                await choice?.onSelect?.();
            }, { once: true });
        });
    }

    close() {
        this.current = null;
        this.element.hidden = true;
        this.element.innerHTML = "";
        const resolver = this.resolve;
        this.resolve = null;
        this.game.popState("dialogue");
        resolver?.();
    }

    isOpen() {
        return Boolean(this.current);
    }
}
