import { InputManager } from "./input.js";
import { RetroAudio } from "./audio.js";
import { DialogueSystem } from "./dialogue.js";
import { Player, CatFollower } from "./player.js";
import { CAT_DEFS, drawCatPortrait, getCatDefinition } from "./cats.js";
import { MISSION_DEFS, MissionLog, getObjectiveForState } from "./missions.js";
import {
  SAVE_KEY,
  clearSave,
  loadSave,
  loadSoundPreference,
  saveSoundPreference,
  writeSave
} from "./save.js";
import { getZone } from "./scenes.js";
import {
  MovingObstacle,
  MovingPerson,
  drawItem,
  drawMapObject,
  drawNpc,
  rectsOverlap
} from "./entities.js";

const INTERNAL_WIDTH = 384;
const INTERNAL_HEIGHT = 216;
const PLAYER_SPEED = 76;
const SAVE_INTERVAL = 9000;
const INVENTORY_NAMES = {
  ticket: "Entrada del concierto",
  transport_card: "Tarjeta de transporte",
  backpack: "Mochila pequeña",
  neighbor_keychain: "Llavero de Lupe",
  route_note: "Pista de estación",
  purple_map: "Mapa morado",
  calico_coin: "Monedita brillante",
  snack: "Premio dulce"
};

const ZONE_LABELS = {
  house: "Casa",
  neighborhood: "Barrio de SJL",
  park: "Parque",
  station: "Estación",
  downtown: "Centro urbano",
  concert: "Entrada del concierto"
};

function pointDistanceToRect(point, rect) {
  const clampedX = Math.max(rect.x, Math.min(point.x, rect.x + rect.w));
  const clampedY = Math.max(rect.y, Math.min(point.y, rect.y + rect.h));
  return Math.hypot(point.x - clampedX, point.y - clampedY);
}

function asRect(entry) {
  return entry.rect || { x: entry.x, y: entry.y, w: entry.w, h: entry.h };
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

function itemName(id) {
  return INVENTORY_NAMES[id] || id;
}

export class AdventureGame {
  constructor(root) {
    this.root = root;
    this.shell = root.querySelector("#rpg-game-shell");
    this.canvas = root.querySelector("#rpg-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.overlay = root.querySelector("#rpg-overlay");
    this.dialogueElement = root.querySelector("#rpg-dialogue");
    this.touchControls = root.querySelector("#rpg-touch-controls");
    this.touchAction = root.querySelector("#rpg-action-touch");
    this.zoneLabel = root.querySelector("#rpg-zone-label");
    this.saveLabel = root.querySelector("#rpg-save-label");
    this.objectiveElement = root.querySelector("#rpg-objective");
    this.inventoryElement = root.querySelector("#rpg-inventory");
    this.missionsElement = root.querySelector("#rpg-missions");
    this.pauseButton = root.querySelector("#rpg-pause-btn");
    this.soundButton = root.querySelector("#rpg-sound-btn");
    this.fullscreenButton = root.querySelector("#rpg-fullscreen-btn");
    this.exitButton = root.querySelector("#rpg-exit-btn");

    this.state = "idle";
    this.stateStack = [];
    this.selectedCatId = null;
    this.player = new Player(80, 124);
    this.cat = null;
    this.zone = getZone("house");
    this.currentZoneId = "house";
    this.camera = { x: 0, y: 0 };
    this.inventory = new Set();
    this.collectedItems = new Set();
    this.flags = {};
    this.missions = new MissionLog();
    this.movingObstacles = [];
    this.walkingPeople = [];
    this.particles = [];
    this.lastTime = 0;
    this.rafId = 0;
    this.lastSaveAt = 0;
    this.lastStepAt = 0;
    this.routeAttempts = 0;
    this.active = false;
    this.keyboardMode = false;
    this.pendingHint = "";

    this.audio = new RetroAudio(loadSoundPreference());
    this.elapsed = 0;

    this.dialogue = new DialogueSystem(this, this.dialogueElement);
    this.input = new InputManager(this, {
      touchControls: this.touchControls,
      actionTouch: this.touchAction
    });

    this.bindChrome();
    this.configureCanvas();
    this.loadZone("house", { x: 80, y: 124 });
    this.updatePanel();
    this.render();
  }

  bindChrome() {
    this.pauseButton?.addEventListener("click", () => this.togglePause());
    this.soundButton?.addEventListener("click", () => this.toggleSound());
    this.fullscreenButton?.addEventListener("click", () => this.toggleFullscreen());
    this.exitButton?.addEventListener("click", () => this.exitGame());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.active && this.state === "playing") {
        this.pauseGame(true);
      }
    });
  }

  configureCanvas() {
    this.canvas.width = INTERNAL_WIDTH;
    this.canvas.height = INTERNAL_HEIGHT;
    this.ctx.imageSmoothingEnabled = false;
  }

  zoneBounds() {
    return {
      x: 0,
      y: 0,
      w: this.zone.width || INTERNAL_WIDTH,
      h: this.zone.height || INTERNAL_HEIGHT
    };
  }

  isActive() {
    return this.active && this.state !== "idle";
  }

  requestAction() {
    this.handleAction();
  }

  async start(options = {}) {
    this.active = true;
    this.shell.hidden = false;
    this.root.classList.add("is-game-open");
    this.overlay.hidden = false;
    this.input.attach();
    await this.audio.init();
    this.updateSoundButton();

    if (options.mode === "continue") {
      const saved = loadSave();
      if (saved) {
        this.restoreSave(saved);
        if (!saved.completed) {
          this.setState("playing");
          this.overlay.hidden = true;
          this.audio.startMusic("ambient");
        }
        this.startLoop();
        this.scrollToGame();
        this.updatePanel();
        return;
      }
    }

    if (options.mode === "new") {
      clearSave();
    }

    this.resetRuntime({ keepSound: true });
    this.setState("loading");
    this.startLoop();
    this.scrollToGame();
    await this.shortDelay(220);
    this.showCatSelection();
  }

  resetRuntime({ keepSound = false } = {}) {
    const soundEnabled = keepSound ? this.audio.enabled : loadSoundPreference();
    this.stateStack = [];
    this.selectedCatId = null;
    this.player = new Player(80, 124);
    this.cat = null;
    this.zone = getZone("house");
    this.currentZoneId = "house";
    this.camera = { x: 0, y: 0 };
    this.inventory = new Set();
    this.collectedItems = new Set();
    this.flags = {};
    this.missions = new MissionLog();
    this.movingObstacles = [];
    this.walkingPeople = [];
    this.particles = [];
    this.routeAttempts = 0;
    this.elapsed = 0;
    this.pendingHint = "";
    this.audio.setEnabled(soundEnabled);
    this.loadZone("house", { x: 80, y: 124 });
    this.updatePanel();
  }

  restoreSave(save) {
    this.selectedCatId = save.catId || "orange";
    this.inventory = new Set(save.inventory || []);
    this.collectedItems = new Set(save.collectedItems || []);
    this.flags = { ...(save.flags || {}) };
    this.routeAttempts = save.routeAttempts || 0;
    this.missions = new MissionLog(save.missions || []);
    this.loadZone(save.zoneId || "house", save.player || { x: 80, y: 124 });
    this.cat = new CatFollower(this.selectedCatId, this.player.x - 18, this.player.y + 16);
    if (save.completed) {
      this.completeAdventure(false);
    }
  }

  setState(state) {
    this.state = state;
    this.root.dataset.gameState = state;
  }

  pushState(state) {
    if (this.state !== state) {
      this.stateStack.push(this.state);
      this.setState(state);
    }
  }

  popState(expected) {
    if (expected && this.state !== expected) return;
    const next = this.stateStack.pop() || "playing";
    this.setState(next === "tutorial" ? "playing" : next);
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (time) => {
      if (!this.active) {
        this.rafId = 0;
        return;
      }
      const delta = Math.min((time - this.lastTime) / 1000, 0.05);
      this.lastTime = time;
      this.update(delta, time);
      this.render(time);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  update(delta, time) {
    this.elapsed += delta;
    this.dialogue.update(delta);

    if (this.state === "paused" || this.state === "dialogue" || this.state === "cat-selection") {
      this.updateParticles(delta);
      return;
    }

    if (this.state === "playing" || this.state === "tutorial") {
      this.movingObstacles.forEach((obstacle) => obstacle.update(delta, this));
      this.walkingPeople.forEach((person) => person.update(delta, this));
      this.handleMovement(delta, time);
      this.cat?.update(delta, this.player.trail, this.player);
      this.checkPassiveEvents();
      this.updateParticles(delta);
      if (time - this.lastSaveAt > SAVE_INTERVAL) {
        this.saveProgress();
      }
    } else if (this.state === "completed") {
      this.updateParticles(delta);
      this.player.celebrate(delta);
      this.cat?.update(delta, this.player.trail, this.player);
    }
  }

  handleMovement(delta, time) {
    const vector = this.input.getVector();
    const moving = Math.abs(vector.x) > 0.01 || Math.abs(vector.y) > 0.01;
    if (!moving) {
      this.player.setIdle(delta);
      return;
    }

    const distanceToMove = PLAYER_SPEED * delta;
    let dx = vector.x * distanceToMove;
    let dy = vector.y * distanceToMove;
    if (vector.x && vector.y) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    this.tryMove(dx, 0);
    this.tryMove(0, dy);
    this.player.updateAnimation(delta, vector);
    if (time - this.lastStepAt > 360) {
      this.audio.playStep();
      this.lastStepAt = time;
    }
  }

  tryMove(dx, dy) {
    const next = this.player.getRect(dx, dy);
    if (!this.collides(next)) {
      this.player.x += dx;
      this.player.y += dy;
      this.player.recordTrail();
    }
  }

  collides(rect) {
    const bounds = this.zoneBounds();
    if (
      rect.x < bounds.x ||
      rect.y < bounds.y ||
      rect.x + rect.w > bounds.x + bounds.w ||
      rect.y + rect.h > bounds.y + bounds.h
    ) {
      return true;
    }
    if (this.zone.solids.some((solid) => rectsOverlap(rect, solid))) return true;
    if (this.movingObstacles.some((obstacle) => rectsOverlap(rect, obstacle.rect))) return true;
    return false;
  }

  checkPassiveEvents() {
    if (this.currentZoneId === "downtown") {
      const safeCrossing = (this.zone.triggers || []).find((trigger) => trigger.id === "safe_crossing");
      if (safeCrossing && rectsOverlap(this.player.getRect(), safeCrossing.rect) && !this.missions.isCompleted("cross_city")) {
        this.flags.crossedCity = true;
        this.completeMission("cross_city");
        this.showFloatingHint("Cruzaste la avenida con cuidado.");
      }
    }
  }

  loadZone(zoneId, playerPosition) {
    this.zone = getZone(zoneId);
    this.currentZoneId = zoneId;
    const spawn = playerPosition || this.zone.start || { x: 80, y: 124 };
    this.player.x = spawn.x;
    this.player.y = spawn.y;
    this.player.resetTrail();
    this.movingObstacles = (this.zone.moving || []).map((config) => new MovingObstacle(config));
    this.walkingPeople = (this.zone.people || []).map((config) => new MovingPerson(config));
    if (this.cat) {
      this.cat.x = this.player.x - 18;
      this.cat.y = this.player.y + 14;
    }
    this.updatePanel();
  }

  async transitionTo(zoneId, spawn) {
    if (this.state === "transition") return;
    this.setState("transition");
    this.overlay.hidden = false;
    this.overlay.innerHTML = `
      <div class="rpg-menu-card rpg-transition-card" role="status" aria-live="polite">
        <p>Cambiando de zona...</p>
      </div>
    `;
    await this.shortDelay(360);
    const targetZone = getZone(zoneId);
    const nextSpawn = spawn || targetZone.spawnFrom?.[this.currentZoneId] || targetZone.start;
    this.loadZone(zoneId, nextSpawn);
    this.overlay.hidden = true;
    this.setState("playing");
    this.saveProgress();
  }

  scrollToGame() {
    this.shell.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  shortDelay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  showCatSelection() {
    this.setState("cat-selection");
    this.overlay.hidden = false;
    const cards = Object.values(CAT_DEFS).map((cat) => `
      <button class="rpg-cat-card" type="button" data-cat="${cat.id}" aria-pressed="false">
        <canvas width="64" height="64" aria-hidden="true"></canvas>
        <strong>${cat.name}</strong>
        <span>${cat.personality}</span>
        <em>${cat.ability}</em>
      </button>
    `).join("");

    this.overlay.innerHTML = `
      <div class="rpg-menu-card rpg-cat-selection" role="dialog" aria-modal="true" aria-labelledby="rpg-cat-title">
        <p class="rpg-menu-kicker">Compañero de viaje</p>
        <h3 id="rpg-cat-title">¿Cuál de estos pequeños compañeros vendrá conmigo?</h3>
        <div class="rpg-cat-grid">${cards}</div>
        <button class="rpg-primary-action" id="rpg-confirm-cat" type="button" disabled>Confirmar selección</button>
      </div>
    `;

    const confirmButton = this.overlay.querySelector("#rpg-confirm-cat");
    const catButtons = Array.from(this.overlay.querySelectorAll(".rpg-cat-card"));
    catButtons.forEach((button) => {
      const catId = button.dataset.cat;
      drawCatPortrait(button.querySelector("canvas"), catId);
      button.addEventListener("click", () => {
        this.audio.playSelect();
        this.selectedCatId = catId;
        catButtons.forEach((card) => {
          const selected = card === button;
          card.classList.toggle("is-selected", selected);
          card.setAttribute("aria-pressed", selected ? "true" : "false");
        });
        confirmButton.disabled = false;
      });
    });

    confirmButton.addEventListener("click", () => {
      if (!this.selectedCatId) return;
      this.audio.playMission();
      this.cat = new CatFollower(this.selectedCatId, this.player.x - 18, this.player.y + 16);
      this.saveProgress();
      this.showControlsScreen();
    });
  }

  showControlsScreen() {
    this.setState("loading");
    this.overlay.hidden = false;
    const cat = getCatDefinition(this.selectedCatId);
    this.overlay.innerHTML = `
      <div class="rpg-menu-card rpg-controls-card" role="dialog" aria-modal="true" aria-labelledby="rpg-controls-title">
        <p class="rpg-menu-kicker">${cat.name} te acompaña</p>
        <h3 id="rpg-controls-title">Controles</h3>
        <div class="rpg-control-list">
          <span>Flechas o WASD</span><strong>Moverse</strong>
          <span>E, Enter o Espacio</span><strong>Interactuar</strong>
          <span>Esc</span><strong>Pausa</strong>
          <span>M</span><strong>Sonido</strong>
        </div>
        <button class="rpg-primary-action" id="rpg-start-play" type="button">Empezar recorrido</button>
      </div>
    `;
    this.overlay.querySelector("#rpg-start-play").addEventListener("click", async () => {
      this.audio.playSelect();
      this.overlay.hidden = true;
      this.setState("tutorial");
      this.audio.startMusic("ambient");
      await this.dialogue.show([
        { name: "Kyhara", text: "Hoy es el gran día. No puedo olvidar mi entrada." },
        { name: cat.name, text: this.catIntroText(this.selectedCatId) },
        { name: "Kyhara", text: "Primero recojamos la entrada, la tarjeta y la mochila antes de salir." }
      ]);
      this.setState("playing");
      this.updatePanel();
    });
  }

  catIntroText(catId) {
    if (catId === "orange") return "Miau. Yo olfateo pistas escondidas cuando estamos cerca.";
    if (catId === "calico") return "Miau miau. Seguro encuentro premios extra en el camino.";
    return "Miau. Si una ruta parece confusa, puedo ayudarte a elegir con calma.";
  }

  handleAction() {
    if (!this.active) return;
    this.audio.ensureRunning();

    if (this.dialogue.isOpen()) {
      this.dialogue.advance();
      return;
    }

    if (this.state === "paused") {
      this.resumeGame();
      return;
    }

    if (this.state !== "playing" && this.state !== "tutorial") return;
    this.interactNearest();
  }

  interactNearest() {
    const target = this.findNearestInteractable();
    if (!target) {
      this.showFloatingHint("Acércate a un objeto o persona para interactuar.");
      this.audio.playError();
      return;
    }

    if (target.type === "item") this.collectItem(target.item);
    if (target.type === "npc") this.talkToNpc(target.npc);
    if (target.type === "exit") this.useExit(target.exit);
    if (target.type === "machine") this.useMachine(target.machine);
    if (target.type === "gate") this.useGate(target.gate);
  }

  findNearestInteractable() {
    const point = this.player.getCenter();
    const candidates = [];

    this.zone.items.forEach((item) => {
      if (this.shouldHideItem(item)) return;
      if (this.collectedItems.has(item.id)) return;
      const d = dist(point.x, point.y, item.x + item.w / 2, item.y + item.h / 2);
      if (d <= 34) candidates.push({ type: "item", item, distance: d });
    });

    this.zone.npcs.forEach((npc) => {
      const d = dist(point.x, point.y, npc.x + 8, npc.y + 14);
      if (d <= 38) candidates.push({ type: "npc", npc, distance: d });
    });

    this.zone.exits.forEach((exit) => {
      const d = pointDistanceToRect(point, asRect(exit));
      if (d <= 22) candidates.push({ type: "exit", exit, distance: d });
    });

    (this.zone.machines || []).forEach((machine) => {
      const d = pointDistanceToRect(point, asRect(machine));
      if (d <= 28) candidates.push({ type: "machine", machine, distance: d });
    });

    (this.zone.gates || []).forEach((gate) => {
      const d = pointDistanceToRect(point, asRect(gate));
      if (d <= 28) candidates.push({ type: "gate", gate, distance: d });
    });

    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] || null;
  }

  shouldHideItem(item) {
    if (item.bonusFor && item.bonusFor !== this.selectedCatId) return true;
    if (item.requiresMission && !this.missions.isCompleted(item.requiresMission)) return true;
    return false;
  }

  async collectItem(item) {
    if (this.collectedItems.has(item.id)) return;
    this.collectedItems.add(item.id);
    this.inventory.add(item.inventoryId || item.id);
    this.player.pickup();
    this.audio.playPickup();

    if (item.id === "ticket") {
      await this.dialogue.show([{ name: "Kyhara", text: "La entrada está lista. La guardaré en la mochila." }]);
    } else if (item.id === "transport_card") {
      await this.dialogue.show([{ name: "Kyhara", text: "Perfecto, con esto podré moverme por la ciudad." }]);
    } else if (item.id === "backpack") {
      await this.dialogue.show([{ name: "Kyhara", text: "Mochila lista. Ahora sí empieza la aventura." }]);
    } else if (item.id === "neighbor_keychain") {
      this.flags.foundKeychain = true;
      await this.dialogue.show([{ name: "Kyhara", text: "Encontré el llavero perdido. Lupe se va a alegrar." }]);
    } else if (item.id === "route_note") {
      this.flags.stationClue = true;
      this.completeMission("station_clue");
      await this.dialogue.show([{ name: "Kyhara", text: "Esta pista menciona una ruta morada hacia el centro." }]);
    } else if (item.id === "purple_map") {
      this.flags.crossedCity = true;
      this.completeMission("cross_city");
      await this.dialogue.show([{ name: "Kyhara", text: "Este mapa marca una entrada con luces moradas. Vamos bien." }]);
    } else if (item.id === "calico_coin" || item.id === "snack") {
      await this.dialogue.show([{ name: getCatDefinition(this.selectedCatId).name, text: "¡Miau! Encontré algo extra para recordar el camino." }]);
    }

    if (this.hasHouseItems()) this.completeMission("house_items");
    this.saveProgress();
    this.updatePanel();
  }

  hasHouseItems() {
    return this.inventory.has("ticket") && this.inventory.has("transport_card") && this.inventory.has("backpack");
  }

  async talkToNpc(npc) {
    this.audio.playSelect();
    if (npc.id === "neighbor") {
      if (this.flags.foundKeychain) {
        this.completeMission("neighbor_help");
        await this.dialogue.show([
          { name: "Lupe", text: "¡Mi llavero! Gracias, hijita. Vi un aviso en el parque sobre la ruta al concierto." },
          { name: "Kyhara", text: "Entonces iremos al parque para buscar esa pista." }
        ]);
      } else {
        await this.dialogue.show([
          { name: "Lupe", text: "Perdí un llavero pequeño cerca de las flores de la tienda." },
          { name: getCatDefinition(this.selectedCatId).name, text: this.selectedCatId === "orange" ? "Miau. Huele a metal por la esquina." : "Miau. Podemos mirar con calma." }
        ]);
      }
      return;
    }

    if (npc.id === "mototaxi") {
      await this.dialogue.show([{ name: "Conductor", text: "Por el parque están hablando de una estación con señales moradas." }]);
      return;
    }

    if (npc.id === "student") {
      if (!this.missions.isCompleted("station_clue")) {
        await this.dialogue.show([{ name: "Ruth", text: "Creo que alguien dejó una nota junto a la banca. Puede servirte." }]);
      } else {
        await this.dialogue.show([{ name: "Ruth", text: "Sí, la ruta morada suena correcta. ¡Que llegues a tiempo!" }]);
      }
      return;
    }

    if (npc.id === "florist") {
      await this.dialogue.show([{ name: "Florista", text: "Las flores apuntan hacia la estación cuando sopla el viento. Bonito truco, ¿no?" }]);
      return;
    }

    if (npc.id === "station_helper") {
      await this.dialogue.show([
        { name: "Vanesa", text: "Recarga tu tarjeta y revisa bien la dirección. Las señales de color ayudan mucho." },
        { name: getCatDefinition(this.selectedCatId).name, text: this.selectedCatId === "siamese" ? "Miau. La ruta correcta tiene una estrella morada." : "Miau." }
      ]);
      return;
    }

    if (npc.id === "vendor") {
      await this.dialogue.show([{ name: "Vendedora", text: "Para llegar al concierto, cruza solo cuando el paso esté libre y busca el mapa morado." }]);
      return;
    }

    if (npc.id === "guard") {
      await this.dialogue.show([{ name: "Control", text: "Presenta tu entrada en la puerta correcta. La fila de luces moradas está cerca." }]);
    }
  }

  async useExit(exit) {
    const missingItems = (exit.requiresItems || exit.requires || []).filter((id) => !this.inventory.has(id));
    if (missingItems.length) {
      const list = missingItems.map(itemName).join(", ");
      await this.dialogue.show([{ name: "Kyhara", text: `Todavía falta: ${list}.` }]);
      this.audio.playError();
      return;
    }

    const missingMissions = (exit.requiresMissions || []).filter((id) => !this.missions.isCompleted(id));
    if (missingMissions.length) {
      const mission = MISSION_DEFS.find((entry) => entry.id === missingMissions[0]);
      await this.dialogue.show([{ name: "Kyhara", text: mission?.hint || "Aún queda algo por resolver antes de avanzar." }]);
      this.audio.playError();
      return;
    }

    if (this.currentZoneId === "house" && exit.target === "neighborhood" && !this.hasHouseItems()) {
      await this.dialogue.show([{ name: "Kyhara", text: "No puedo salir sin la entrada, la tarjeta y mi mochila." }]);
      this.audio.playError();
      return;
    }

    await this.transitionTo(exit.target, exit.spawn);
  }

  async useMachine(machine) {
    this.audio.playSelect();
    if (machine.id === "recharge") {
      if (!this.inventory.has("transport_card")) {
        await this.dialogue.show([{ name: "Kyhara", text: "Necesito mi tarjeta antes de recargar." }]);
        return;
      }
      this.flags.recharged = true;
      this.completeMission("recharge_card");
      await this.dialogue.show([{ name: "Máquina", text: "Recarga lista. Tarjeta validada para continuar." }]);
      return;
    }

    if (machine.id === "route") {
      const siameseHint = this.selectedCatId === "siamese" ? " Liam observa una estrella morada en la ruta correcta." : "";
      await this.dialogue.show([
        {
          name: "Panel de rutas",
          text: `Elige una dirección para acercarte al concierto.${siameseHint}`,
          choices: [
            { label: "Ruta Verde Norte", onSelect: () => this.chooseRoute("green") },
            { label: "Ruta Morada Centro", onSelect: () => this.chooseRoute("purple") },
            { label: "Ruta Azul Mar", onSelect: () => this.chooseRoute("blue") }
          ]
        }
      ]);
    }
  }

  async chooseRoute(route) {
    this.routeAttempts += 1;
    if (route === "purple" || this.selectedCatId === "siamese") {
      this.completeMission("choose_route");
      this.flags.correctRoute = true;
      this.audio.playMission();
      const text = route === "purple"
        ? "Ruta confirmada: dirección centro, luces moradas al final."
        : "Liam toca la pantalla con una patita: mejor ajustamos hacia la ruta morada.";
      await this.dialogue.show([{ name: "Panel de rutas", text }]);
    } else {
      this.audio.playError();
      await this.dialogue.show([{ name: "Kyhara", text: "Parece que debemos encontrar otra ruta." }]);
    }
    this.saveProgress();
  }

  async useGate(gate) {
    this.audio.playSelect();
    if (!this.inventory.has("ticket")) {
      await this.dialogue.show([{ name: "Control", text: "Necesitas presentar tu entrada para pasar." }]);
      return;
    }

    if (!gate.correct) {
      if (this.selectedCatId === "siamese") {
        await this.dialogue.show([{ name: getCatDefinition(this.selectedCatId).name, text: "Miau. Esta fila no suena correcta. Busca la entrada con luces moradas." }]);
      } else {
        await this.dialogue.show([{ name: "Control", text: "Esta es otra fila. La entrada del concierto está más adelante." }]);
      }
      return;
    }

    this.completeMission("find_entrance");
    this.completeMission("present_ticket");
    await this.dialogue.show([
      { name: "Control", text: "Entrada verificada. Llegaste justo a tiempo." },
      { name: "Kyhara", text: "¡Lo logramos! Gracias por acompañarme." }
    ]);
    this.completeAdventure(true);
  }

  completeMission(id) {
    if (this.missions.complete(id)) {
      this.audio.playMission();
      this.saveProgress();
      this.updatePanel();
    }
  }

  showFloatingHint(text) {
    this.pendingHint = text;
    window.clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => {
      if (this.pendingHint === text) this.pendingHint = "";
    }, 2200);
  }

  saveProgress() {
    if (!this.selectedCatId) return;
    this.lastSaveAt = performance.now();
    const result = writeSave(this);
    this.saveLabel.textContent = result.ok ? "Guardado" : "Sin guardar";
    this.root.dispatchEvent(new CustomEvent("rpg-save-changed", { bubbles: true }));
  }

  serialize() {
    return {
      key: SAVE_KEY,
      catId: this.selectedCatId,
      zoneId: this.currentZoneId,
      player: { x: this.player.x, y: this.player.y },
      inventory: Array.from(this.inventory),
      collectedItems: Array.from(this.collectedItems),
      missions: this.missions.toJSON(),
      flags: this.flags,
      routeAttempts: this.routeAttempts,
      completed: this.state === "completed"
    };
  }

  updatePanel() {
    this.zoneLabel.textContent = ZONE_LABELS[this.currentZoneId] || this.currentZoneId;
    this.objectiveElement.textContent = getObjectiveForState(this);

    this.inventoryElement.innerHTML = "";
    const inventory = Array.from(this.inventory);
    if (!inventory.length) {
      const empty = document.createElement("li");
      empty.textContent = "Sin objetos";
      this.inventoryElement.append(empty);
    } else {
      inventory.forEach((id) => {
        const item = document.createElement("li");
        item.textContent = itemName(id);
        this.inventoryElement.append(item);
      });
    }

    this.missionsElement.innerHTML = "";
    MISSION_DEFS.forEach((mission) => {
      const item = document.createElement("li");
      item.textContent = `${this.missions.isCompleted(mission.id) ? "✓" : "•"} ${mission.title}`;
      item.className = this.missions.isCompleted(mission.id) ? "is-done" : "";
      this.missionsElement.append(item);
    });
  }

  pauseGame(automatic = false) {
    if (!this.active || this.state !== "playing") return;
    this.pushState("paused");
    this.audio.stopMusic();
    this.overlay.hidden = false;
    this.overlay.innerHTML = `
      <div class="rpg-menu-card rpg-pause-card" role="dialog" aria-modal="true" aria-labelledby="rpg-pause-title">
        <p class="rpg-menu-kicker">${automatic ? "Pausa automática" : "Pausa"}</p>
        <h3 id="rpg-pause-title">Aventura pausada</h3>
        <div class="rpg-menu-actions">
          <button class="rpg-primary-action" id="rpg-resume-btn" type="button">Continuar</button>
          <button class="rpg-secondary-action" id="rpg-restart-btn" type="button">Reiniciar</button>
          <button class="rpg-secondary-action" id="rpg-pause-exit-btn" type="button">Salir del juego</button>
        </div>
      </div>
    `;
    this.overlay.querySelector("#rpg-resume-btn").addEventListener("click", () => this.resumeGame());
    this.overlay.querySelector("#rpg-restart-btn").addEventListener("click", () => this.restartAdventure());
    this.overlay.querySelector("#rpg-pause-exit-btn").addEventListener("click", () => this.exitGame());
  }

  resumeGame() {
    if (this.state !== "paused") return;
    this.overlay.hidden = true;
    this.popState("paused");
    this.setState("playing");
    this.audio.startMusic("ambient");
  }

  togglePause() {
    if (this.state === "paused") {
      this.resumeGame();
    } else if (this.state === "playing") {
      this.pauseGame(false);
    }
  }

  toggleSound() {
    const enabled = this.audio.toggle();
    saveSoundPreference(enabled);
    if (enabled && this.state === "playing") this.audio.startMusic("ambient");
    this.updateSoundButton();
    this.saveProgress();
  }

  updateSoundButton() {
    if (!this.soundButton) return;
    this.soundButton.setAttribute("aria-pressed", this.audio.enabled ? "true" : "false");
    this.soundButton.title = this.audio.enabled ? "Desactivar sonido" : "Activar sonido";
  }

  async toggleFullscreen() {
    const target = this.shell;
    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (error) {
      this.showFloatingHint("Pantalla completa no disponible en este navegador.");
    }
  }

  restartAdventure() {
    const ok = window.confirm("¿Borrar el progreso guardado y empezar una nueva aventura?");
    if (!ok) return;
    clearSave();
    this.audio.stopMusic();
    this.resetRuntime({ keepSound: true });
    this.showCatSelection();
  }

  exitGame() {
    this.saveProgress();
    this.audio.stopMusic();
    this.stopLoop();
    this.input.detach();
    this.active = false;
    this.setState("idle");
    this.overlay.hidden = true;
    this.shell.hidden = true;
    this.root.classList.remove("is-game-open");
    document.body.classList.remove("rpg-controls-locked");
    this.root.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  completeAdventure(playFinale) {
    this.setState("completed");
    this.flags.completed = true;
    this.player.mode = "celebrate";
    this.audio.stopMusic();
    if (playFinale) {
      this.audio.playFinale();
      this.audio.startMusic("finale");
    }
    this.spawnConfetti();
    this.saveProgress();
    this.updatePanel();
    this.showCompletedScreen();
  }

  showCompletedScreen() {
    const cat = getCatDefinition(this.selectedCatId);
    const completedCount = this.missions.completed.size;
    const finalBoys = ["#ff6d79", "#ffd36d", "#8be7ff", "#c77dff", "#7ee2a8", "#fff2ba", "#ff9aa8"]
      .map((color, index) => `<span class="rpg-final-boy" style="--boy-color:${color};--boy-delay:${index}"></span>`)
      .join("");
    this.overlay.hidden = false;
    this.overlay.innerHTML = `
      <div class="rpg-menu-card rpg-complete-card" role="dialog" aria-modal="true" aria-labelledby="rpg-complete-title">
        <p class="rpg-menu-kicker">Final de la aventura</p>
        <h3 id="rpg-complete-title">¡Llegamos justo a tiempo!</h3>
        <p>Gracias por acompañarme en esta aventura.</p>
        <div class="rpg-final-stage" aria-label="Escenario final con siete chicos y letrero BTS">
          <span class="rpg-final-sign">BTS</span>
          <div class="rpg-final-boys">${finalBoys}</div>
        </div>
        <div class="rpg-summary">
          <span>Gatito: <strong>${cat.name}</strong></span>
          <span>Misiones completadas: <strong>${completedCount}/${MISSION_DEFS.length}</strong></span>
        </div>
        <div class="rpg-menu-actions">
          <button class="rpg-primary-action" id="rpg-play-again" type="button">Volver a jugar</button>
          <button class="rpg-secondary-action" id="rpg-back-book" type="button">Regresar al libro</button>
        </div>
      </div>
    `;
    this.overlay.querySelector("#rpg-play-again").addEventListener("click", () => this.restartAdventure());
    this.overlay.querySelector("#rpg-back-book").addEventListener("click", () => this.exitGame());
  }

  spawnConfetti() {
    this.particles.length = 0;
    for (let i = 0; i < 64; i += 1) {
      this.particles.push({
        x: 60 + Math.random() * 260,
        y: 18 + Math.random() * 30,
        vx: -22 + Math.random() * 44,
        vy: 24 + Math.random() * 54,
        life: 1.4 + Math.random() * 1.4,
        color: ["#f5d66b", "#c77dff", "#ff6b9a", "#7ee2a8"][i % 4]
      });
    }
  }

  updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 22 * delta;
      particle.life -= delta;
      if (particle.life <= 0) this.particles.splice(i, 1);
    }
  }

  render(time = performance.now()) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
    this.updateCamera();
    this.drawZone(ctx, time);
    this.drawEntities(ctx, time);
    this.drawParticles(ctx);
    this.drawHud(ctx);
  }

  updateCamera() {
    const bounds = this.zoneBounds();
    this.camera.x = Math.max(bounds.x, Math.min(this.player.x - INTERNAL_WIDTH / 2, bounds.x + bounds.w - INTERNAL_WIDTH));
    this.camera.y = Math.max(bounds.y, Math.min(this.player.y - INTERNAL_HEIGHT / 2, bounds.y + bounds.h - INTERNAL_HEIGHT));
    if (bounds.w <= INTERNAL_WIDTH) this.camera.x = bounds.x;
    if (bounds.h <= INTERNAL_HEIGHT) this.camera.y = bounds.y;
  }

  drawZone(ctx, time) {
    const palette = this.zone.palette || {};
    ctx.save();
    ctx.fillStyle = palette.ground || "#7fb66d";
    ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);

    const offsetX = -this.camera.x;
    const offsetY = -this.camera.y;
    ctx.translate(offsetX, offsetY);

    this.drawGroundPattern(ctx, palette);
    (this.zone.paths || []).forEach((path) => this.drawPath(ctx, path));
    this.drawScenarioDetails(ctx, time);
    (this.zone.decor || []).forEach((object) => drawMapObject(ctx, object, { x: 0, y: 0 }, time));
    this.zone.solids.forEach((solid) => drawMapObject(ctx, solid, { x: 0, y: 0 }, time));
    (this.zone.exits || []).forEach((exit) => this.drawExit(ctx, exit));
    (this.zone.machines || []).forEach((machine) => drawMapObject(ctx, machine, { x: 0, y: 0 }, time));
    (this.zone.gates || []).forEach((gate) => drawMapObject(ctx, gate, { x: 0, y: 0 }, time));
    (this.zone.signs || []).forEach((sign) => this.drawSign(ctx, sign));
    if (this.currentZoneId === "concert" && this.state === "completed") {
      this.drawFinalBtsStage(ctx, this.zoneBounds(), time);
    }
    this.drawCatAbilityHint(ctx, time);
    ctx.restore();
  }

  drawGroundPattern(ctx, palette) {
    const bounds = this.zoneBounds();
    ctx.fillStyle = palette.dot || "rgba(255,255,255,0.16)";
    for (let y = bounds.y; y < bounds.y + bounds.h; y += 16) {
      for (let x = bounds.x; x < bounds.x + bounds.w; x += 16) {
        if (((x + y) / 16) % 3 === 0) ctx.fillRect(x + 3, y + 11, 2, 2);
      }
    }

    if (this.currentZoneId === "concert") {
      this.drawConcertCrowd(ctx, bounds);
    }
  }

  drawConcertCrowd(ctx, bounds) {
    const now = performance.now();
    const pulse = 0.55 + Math.sin(now / 260) * 0.25;
    const colors = ["#ff6d79", "#ffd36d", "#8be7ff", "#c77dff", "#7ee2a8", "#fff2ba"];
    const hairColors = ["#201334", "#6c2f35", "#5a3922", "#2b2739"];

    ctx.fillStyle = `rgba(166, 89, 255, ${pulse})`;
    ctx.fillRect(bounds.x + 52, bounds.y + 18, 260, 72);
    ctx.fillStyle = "rgba(255, 211, 109, 0.22)";
    ctx.fillRect(bounds.x + 122, bounds.y + 26, 28, 156);
    ctx.fillRect(bounds.x + 226, bounds.y + 26, 28, 156);
    ctx.fillStyle = "rgba(199, 125, 255, 0.22)";
    ctx.fillRect(bounds.x + 76, bounds.y + 42, 50, 184);
    ctx.fillRect(bounds.x + 252, bounds.y + 42, 50, 184);

    ctx.fillStyle = "#3d2359";
    ctx.fillRect(bounds.x + 70, bounds.y + 78, 226, 34);
    ctx.fillStyle = "#171020";
    ctx.fillRect(bounds.x + 84, bounds.y + 92, 198, 14);
    ctx.fillStyle = "#f5d66b";
    ctx.fillRect(bounds.x + 112, bounds.y + 84, 34, 6);
    ctx.fillRect(bounds.x + 218, bounds.y + 84, 34, 6);

    for (let row = 0; row < 8; row += 1) {
      const y = bounds.y + 136 + row * 21;
      const cols = row % 2 ? 17 : 18;
      for (let col = 0; col < cols; col += 1) {
        const x = bounds.x + 24 + col * 42 + (row % 2 ? 12 : 0);
        if (x > bounds.x + bounds.w - 24) continue;
        const index = row * 23 + col;
        const bob = Math.sin(now / 520 + index) > 0.9 ? 1 : 0;
        const shirt = colors[index % colors.length];
        const hair = hairColors[index % hairColors.length];
        const skin = index % 4 === 0 ? "#c88b6a" : index % 3 === 0 ? "#f0b28f" : "#d99a6c";

        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        ctx.fillRect(x - 3, y + 15, 16, 3);
        ctx.fillStyle = hair;
        ctx.fillRect(x, y + bob, 10, 5);
        ctx.fillStyle = skin;
        ctx.fillRect(x + 1, y + 3 + bob, 8, 7);
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 1, y + 10 + bob, 12, 11);
        ctx.fillStyle = index % 2 ? "#fff2ba" : "#c77dff";
        ctx.fillRect(x + 11, y + 6 + bob, 2, 12);
        if (index % 5 === 0) {
          ctx.fillStyle = "#8be7ff";
          ctx.fillRect(x - 4, y + 7 + bob, 2, 9);
        }
      }
    }

  }

  drawFinalBtsStage(ctx, bounds, now) {
    const stageX = bounds.x + 106;
    const stageY = bounds.y + 44;
    const stageW = 552;
    const stageH = 112;
    const colors = ["#ff6d79", "#ffd36d", "#8be7ff", "#c77dff", "#7ee2a8", "#fff2ba", "#ff9aa8"];
    const hair = ["#2b2739", "#6c2f35", "#5a3922", "#201334", "#3b2630", "#6c2f35", "#2b2739"];

    ctx.fillStyle = "#150d21";
    ctx.fillRect(stageX, stageY + 18, stageW, stageH);
    ctx.fillStyle = "#6d3f9c";
    ctx.fillRect(stageX + 18, stageY + 86, stageW - 36, 20);
    ctx.fillStyle = "#261533";
    ctx.fillRect(stageX + 34, stageY + 96, stageW - 68, 20);
    ctx.fillStyle = "#ffd36d";
    ctx.fillRect(stageX + 196, stageY + 6, 160, 28);
    ctx.fillStyle = "#20151f";
    ctx.fillRect(stageX + 201, stageY + 10, 150, 20);
    ctx.fillStyle = "#fff2ba";
    ctx.font = "18px monospace";
    ctx.fillText("BTS", stageX + 258, stageY + 27);
    ctx.fillStyle = "rgba(199, 125, 255, 0.32)";
    ctx.fillRect(stageX + 40, stageY + 34, 64, 78);
    ctx.fillRect(stageX + 448, stageY + 34, 64, 78);

    for (let i = 0; i < 7; i += 1) {
      const x = stageX + 92 + i * 60;
      const y = stageY + 82 + Math.round(Math.sin(now / 360 + i) * 1);
      this.drawFinalPerformer(ctx, x, y, colors[i], hair[i], i, now);
    }
  }

  drawFinalPerformer(ctx, x, y, color, hair, index, now) {
    const wave = Math.sin(now / 260 + index);
    const arm = wave > 0 ? -2 : 1;
    ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
    ctx.fillRect(x - 8, y + 25, 18, 3);
    ctx.fillStyle = "#20151f";
    ctx.fillRect(x - 7, y - 18, 16, 43);
    ctx.fillStyle = hair;
    ctx.fillRect(x - 5, y - 18, 12, 7);
    ctx.fillRect(x - 6, y - 13, 3, 6);
    ctx.fillRect(x + 6, y - 13, 3, 6);
    ctx.fillStyle = "#d99a6c";
    ctx.fillRect(x - 4, y - 12, 10, 9);
    ctx.fillStyle = color;
    ctx.fillRect(x - 6, y - 2, 14, 18);
    ctx.fillStyle = "#fff2ba";
    ctx.fillRect(x - 2, y + 2, 6, 3);
    ctx.fillStyle = "#d99a6c";
    ctx.fillRect(x - 10, y + arm, 4, 13);
    ctx.fillRect(x + 8, y - arm, 4, 13);
    ctx.fillStyle = "#252236";
    ctx.fillRect(x - 5, y + 15, 5, 11);
    ctx.fillRect(x + 3, y + 15, 5, 11);
    ctx.fillStyle = "#8be7ff";
    ctx.fillRect(x + 10, y - 8, 2, 18);
  }

  drawPath(ctx, path) {
    ctx.fillStyle = path.color || "#c8aa78";
    ctx.fillRect(path.x, path.y, path.w, path.h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(path.x, path.y, path.w, 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    ctx.fillRect(path.x, path.y + path.h - 2, path.w, 2);
    if (path.stripe) {
      ctx.fillStyle = path.stripe;
      for (let i = 0; i < path.w; i += 28) {
        ctx.fillRect(path.x + i, path.y + path.h / 2 - 1, 12, 2);
      }
    }
  }

  drawScenarioDetails(ctx, time) {
    if (this.currentZoneId === "house") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      for (let x = 28; x < 350; x += 26) ctx.fillRect(x, 24, 1, 168);
      ctx.fillStyle = "#a45b64";
      ctx.fillRect(132, 118, 78, 26);
      ctx.fillStyle = "#ffd7dc";
      ctx.fillRect(138, 123, 66, 4);
      ctx.fillRect(138, 134, 48, 3);
      return;
    }

    if (this.currentZoneId === "neighborhood") {
      this.drawLamp(ctx, 210, 162);
      this.drawLamp(ctx, 646, 164);
      this.drawFlowerPatch(ctx, 284, 152, 74, 18, time);
      this.drawFlowerPatch(ctx, 486, 154, 62, 18, time);
      this.drawCrosswalk(ctx, 706, 188, 42, 58, "vertical");
      ctx.fillStyle = "#5b4237";
      ctx.fillRect(38, 260, 96, 8);
      ctx.fillRect(474, 260, 96, 8);
      return;
    }

    if (this.currentZoneId === "park") {
      this.drawFlowerPatch(ctx, 222, 118, 92, 22, time);
      this.drawFlowerPatch(ctx, 446, 118, 92, 22, time);
      this.drawFlowerPatch(ctx, 222, 330, 116, 24, time);
      this.drawFlowerPatch(ctx, 438, 330, 116, 24, time);
      ctx.fillStyle = "#80c7d9";
      ctx.fillRect(354, 230, 58, 24);
      ctx.fillStyle = "#d7fbff";
      ctx.fillRect(366, 224, 34, 8);
      ctx.fillStyle = "#4a5c7a";
      ctx.fillRect(350, 252, 66, 5);
      return;
    }

    if (this.currentZoneId === "station") {
      ctx.fillStyle = "#ffd36d";
      for (let x = 104; x < 660; x += 24) ctx.fillRect(x, 246, 12, 3);
      ctx.fillStyle = "#c77dff";
      ctx.fillRect(590, 188, 78, 18);
      ctx.fillStyle = "#fff2ba";
      ctx.fillRect(598, 194, 46, 3);
      ctx.fillStyle = "#2b2939";
      for (let x = 146; x < 620; x += 92) {
        ctx.fillRect(x, 176, 10, 86);
        ctx.fillRect(x - 6, 176, 22, 5);
      }
      return;
    }

    if (this.currentZoneId === "downtown") {
      this.drawCrosswalk(ctx, 222, 176, 62, 100, "vertical");
      this.drawCrosswalk(ctx, 760, 176, 62, 100, "vertical");
      this.drawLamp(ctx, 274, 156);
      this.drawLamp(ctx, 560, 154);
      ctx.fillStyle = "#f8e7ff";
      for (let x = 20; x < 860; x += 52) {
        ctx.fillRect(x, 195, 24, 3);
        ctx.fillRect(x + 12, 250, 24, 3);
      }
      ctx.fillStyle = "#242134";
      ctx.fillRect(78, 154, 170, 10);
      ctx.fillRect(580, 154, 190, 10);
      return;
    }

    if (this.currentZoneId === "concert") {
      ctx.fillStyle = "#ffd36d";
      for (let x = 130; x < 646; x += 38) ctx.fillRect(x, 300, 18, 3);
      ctx.fillStyle = "#7b5ca4";
      ctx.fillRect(132, 304, 3, 68);
      ctx.fillRect(646, 304, 3, 68);
      ctx.fillRect(132, 326, 516, 3);
      ctx.fillRect(132, 350, 516, 3);
    }
  }

  drawLamp(ctx, x, y) {
    ctx.fillStyle = "#2a1c2d";
    ctx.fillRect(x, y, 4, 52);
    ctx.fillRect(x - 5, y, 14, 4);
    ctx.fillStyle = "#ffd36d";
    ctx.fillRect(x - 7, y - 7, 18, 8);
    ctx.fillStyle = "rgba(255, 211, 109, 0.18)";
    ctx.fillRect(x - 18, y + 1, 40, 18);
  }

  drawFlowerPatch(ctx, x, y, w, h, time) {
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#1f513c";
    ctx.fillRect(x, y + h - 4, w, 4);
    const colors = ["#c77dff", "#ff6d79", "#ffd36d", "#fff2ba"];
    for (let i = 0; i < Math.floor(w / 8); i += 1) {
      ctx.fillStyle = colors[i % colors.length];
      const fx = x + 4 + i * 8;
      const fy = y + 5 + Math.round(Math.sin(time / 260 + i) * 1);
      ctx.fillRect(fx, fy, 3, 3);
      ctx.fillStyle = "#7ee2a8";
      ctx.fillRect(fx + 1, fy + 3, 1, 6);
    }
  }

  drawCrosswalk(ctx, x, y, w, h, orientation) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
    if (orientation === "vertical") {
      for (let row = 0; row < h; row += 14) ctx.fillRect(x, y + row, w, 7);
    } else {
      for (let col = 0; col < w; col += 14) ctx.fillRect(x + col, y, 7, h);
    }
  }

  drawExit(ctx, exit) {
    const rect = asRect(exit);
    ctx.fillStyle = "rgba(255, 245, 173, 0.44)";
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = "#f6d66f";
    ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
  }

  drawSign(ctx, sign) {
    ctx.fillStyle = "#6a4328";
    ctx.fillRect(sign.x + 3, sign.y + 18, 3, 14);
    ctx.fillStyle = "#f5d66b";
    ctx.fillRect(sign.x, sign.y, 74, 20);
    ctx.strokeStyle = "#5a3223";
    ctx.strokeRect(sign.x + 0.5, sign.y + 0.5, 73, 19);
    ctx.fillStyle = "#2d2030";
    ctx.font = "7px monospace";
    this.wrapCanvasText(ctx, sign.text, sign.x + 4, sign.y + 8, 66, 8);
  }

  drawEntities(ctx, time) {
    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);
    const drawables = [];

    this.zone.items.forEach((item) => {
      if (!this.shouldHideItem(item) && !this.collectedItems.has(item.id)) {
        drawables.push({ y: item.y + 18, draw: () => drawItem(ctx, item, { x: 0, y: 0 }, time) });
      }
    });

    this.zone.npcs.forEach((npc) => {
      drawables.push({ y: npc.y + 28, draw: () => drawNpc(ctx, npc, { x: 0, y: 0 }, time) });
    });

    this.movingObstacles.forEach((obstacle) => {
      drawables.push({ y: obstacle.rect.y + obstacle.rect.h, draw: () => obstacle.draw(ctx, time) });
    });

    this.walkingPeople.forEach((person) => {
      drawables.push({ y: person.y + 30, draw: () => person.draw(ctx, time) });
    });

    if (this.cat) drawables.push({ y: this.cat.y + 13, draw: () => this.cat.draw(ctx, time) });
    drawables.push({ y: this.player.y + 20, draw: () => this.player.draw(ctx, time) });
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((entry) => entry.draw());
    ctx.restore();
  }

  drawCatAbilityHint(ctx, time) {
    if (!this.selectedCatId) return;
    const point = this.player.getCenter();
    const nearbyItem = this.zone.items.find((item) => {
      if (this.collectedItems.has(item.id) || this.shouldHideItem(item)) return false;
      return dist(point.x, point.y, item.x + item.w / 2, item.y + item.h / 2) < (this.selectedCatId === "orange" ? 84 : 36);
    });

    if (nearbyItem && this.selectedCatId === "orange") {
      const pulse = 2 + Math.sin(time / 150) * 1.5;
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.strokeRect(nearbyItem.x - pulse, nearbyItem.y - pulse, 18 + pulse * 2, 18 + pulse * 2);
      this.pendingHint = "Lucas detecta una pista cerca.";
      return;
    }

    if (this.currentZoneId === "concert" && this.selectedCatId === "siamese") {
      const correctGate = this.zone.gates.find((gate) => gate.correct);
      if (correctGate) {
        const rect = asRect(correctGate);
        ctx.fillStyle = "rgba(199, 125, 255, 0.55)";
        ctx.fillRect(rect.x + 4, rect.y - 8, rect.w - 8, 4);
      }
    }
  }

  drawParticles(ctx) {
    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);
    this.particles.forEach((particle) => {
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, 3, 3);
    });
    ctx.restore();
  }

  drawHud(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(31, 26, 44, 0.76)";
    ctx.fillRect(8, 8, 162, 30);
    ctx.strokeStyle = "#f5d66b";
    ctx.strokeRect(8.5, 8.5, 161, 29);
    ctx.fillStyle = "#fff7d7";
    ctx.font = "8px monospace";
    ctx.fillText(ZONE_LABELS[this.currentZoneId] || "Zona", 16, 21);
    const prompt = this.interactionPrompt();
    ctx.fillText(prompt, 16, 32);

    if (this.pendingHint) {
      ctx.fillStyle = "rgba(31, 26, 44, 0.84)";
      ctx.fillRect(190, 8, 184, 28);
      ctx.strokeStyle = "#c77dff";
      ctx.strokeRect(190.5, 8.5, 183, 27);
      ctx.fillStyle = "#fff7d7";
      this.wrapCanvasText(ctx, this.pendingHint, 198, 20, 166, 9);
    }

    if (this.state === "completed") {
      ctx.fillStyle = "rgba(68, 28, 93, 0.68)";
      ctx.fillRect(86, 44, 216, 36);
      ctx.strokeStyle = "#ffd166";
      ctx.strokeRect(86.5, 44.5, 215, 35);
      ctx.fillStyle = "#fff7d7";
      ctx.font = "10px monospace";
      ctx.fillText("¡Llegamos justo a tiempo!", 110, 64);
    }
    ctx.restore();
  }

  interactionPrompt() {
    if (this.state === "paused") return "Pausa";
    if (this.dialogue.isOpen()) return "Avanza el diálogo";
    const target = this.findNearestInteractable();
    if (!target) return "E para interactuar";
    if (target.type === "item") return `Recoger ${itemName(target.item.inventoryId || target.item.id)}`;
    if (target.type === "npc") return `Hablar con ${target.npc.name}`;
    if (target.type === "exit") return "Cambiar de zona";
    if (target.type === "machine") return "Usar punto";
    if (target.type === "gate") return "Presentar entrada";
    return "Interactuar";
  }

  wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let lineY = y;
    words.forEach((word) => {
      const test = `${line}${word} `;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, lineY);
        line = `${word} `;
        lineY += lineHeight;
      } else {
        line = test;
      }
    });
    ctx.fillText(line, x, lineY);
  }
}
