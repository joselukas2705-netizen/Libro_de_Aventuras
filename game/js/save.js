export const SAVE_KEY = "sjl_concert_rpg_save_v1";
const SOUND_KEY = "sjl_concert_rpg_sound";
export const SAVE_SCHEMA_VERSION = 1;

export function loadSave() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (data.version !== SAVE_SCHEMA_VERSION) return null;
        return data;
    } catch {
        return null;
    }
}

export function hasSave() {
    return Boolean(loadSave());
}

export function writeSave(game) {
    const data = {
        version: SAVE_SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        catId: game.selectedCatId,
        zoneId: game.currentZoneId,
        player: { x: Math.round(game.player.x), y: Math.round(game.player.y) },
        inventory: Array.from(game.inventory),
        collectedItems: Array.from(game.collectedItems || []),
        missions: game.missions.toJSON(),
        flags: { ...game.flags },
        routeAttempts: game.routeAttempts || 0,
        completed: game.state === "completed"
    };

    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        return { ok: true, data };
    } catch {
        return { ok: false };
    }
}

export function clearSave() {
    localStorage.removeItem(SAVE_KEY);
}

export function loadSoundPreference() {
    try {
        const value = localStorage.getItem(SOUND_KEY);
        return value == null ? true : value === "true";
    } catch {
        return true;
    }
}

export function saveSoundPreference(enabled) {
    try {
        localStorage.setItem(SOUND_KEY, String(Boolean(enabled)));
    } catch {
        // localStorage can fail in private contexts; sound still works for this session.
    }
}
