import { clearSave, hasSave } from "./save.js";

let gameInstance = null;
let engineModulePromise = null;

async function getGame(root) {
  if (gameInstance) return gameInstance;
  engineModulePromise ||= import("./engine.js");
  const { AdventureGame } = await engineModulePromise;
  gameInstance = new AdventureGame(root);
  return gameInstance;
}

function refreshLauncher(root) {
  const continueButton = root.querySelector("#rpg-continue-btn");
  const newButton = root.querySelector("#rpg-new-btn");
  const saved = hasSave();
  if (continueButton) continueButton.hidden = !saved;
  if (newButton) newButton.hidden = !saved;
}

function bindLauncher() {
  const root = document.querySelector("#rpg-adventure");
  if (!root) return;

  const startButton = root.querySelector("#rpg-start-btn");
  const continueButton = root.querySelector("#rpg-continue-btn");
  const newButton = root.querySelector("#rpg-new-btn");

  refreshLauncher(root);

  startButton?.addEventListener("click", async () => {
    const mode = hasSave()
      ? (window.confirm("Ya existe una partida guardada. ¿Deseas empezar una nueva aventura?") ? "new" : "continue")
      : "new";
    const game = await getGame(root);
    await game.start({ mode });
    refreshLauncher(root);
  });

  continueButton?.addEventListener("click", async () => {
    const game = await getGame(root);
    await game.start({ mode: "continue" });
  });

  newButton?.addEventListener("click", async () => {
    const ok = window.confirm("¿Borrar la partida guardada y comenzar de nuevo?");
    if (!ok) return;
    clearSave();
    refreshLauncher(root);
    const game = await getGame(root);
    await game.start({ mode: "new" });
  });

  root.addEventListener("rpg-save-changed", () => refreshLauncher(root));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindLauncher, { once: true });
} else {
  bindLauncher();
}
