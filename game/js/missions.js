export const MISSION_DEFS = [
    {
        id: "house_items",
        title: "Preparar la mochila",
        description: "Recoge boleto, tarjeta de transporte y mochila antes de salir."
    },
    {
        id: "neighbor_help",
        title: "Ayudar a Lupe",
        description: "Encuentra el llavero perdido de Lupe en el barrio."
    },
    {
        id: "station_clue",
        title: "Conseguir una pista",
        description: "Habla con alguien en la plaza para ubicar la estacion correcta."
    },
    {
        id: "recharge_card",
        title: "Recargar la tarjeta",
        description: "Valida o recarga tu tarjeta de transporte."
    },
    {
        id: "choose_route",
        title: "Elegir la ruta",
        description: "Selecciona la ruta morada hacia el centro urbano."
    },
    {
        id: "cross_city",
        title: "Cruzar la ciudad",
        description: "Avanza por el centro urbano evitando obstaculos."
    },
    {
        id: "find_entrance",
        title: "Encontrar la entrada",
        description: "Ubica la entrada correcta del concierto."
    },
    {
        id: "present_ticket",
        title: "Presentar el boleto",
        description: "Muestra tu entrada para completar la aventura."
    }
];

export class MissionLog {
    constructor(saved = {}) {
        this.completed = new Set(saved.completed || []);
    }

    complete(id) {
        const wasNew = !this.completed.has(id);
        this.completed.add(id);
        return wasNew;
    }

    isDone(id) {
        return this.completed.has(id);
    }

    isCompleted(id) {
        return this.isDone(id);
    }

    toJSON() {
        return { completed: Array.from(this.completed) };
    }

    getList() {
        return MISSION_DEFS.map((mission) => ({
            ...mission,
            done: this.completed.has(mission.id)
        }));
    }
}

export function getObjectiveForState(game) {
    const inv = game.inventory;
    const missions = game.missions;

    if (!game.selectedCatId) return "Escoge a tu gatito para iniciar la aventura.";
    if (!inv.has("ticket")) return "Busca el boleto del concierto dentro de casa.";
    if (!inv.has("transport_card")) return "Recoge tu tarjeta o dinero para el transporte.";
    if (!inv.has("backpack")) return "No olvides la mochila antes de salir.";
    if (!missions.isDone("neighbor_help")) return "Ayuda a Lupe a encontrar su llavero.";
    if (!missions.isDone("station_clue")) return "Busca una pista sobre la estacion correcta en la plaza.";
    if (!missions.isDone("recharge_card")) return "Recarga o valida la tarjeta de transporte.";
    if (!missions.isDone("choose_route")) return "Elige la ruta morada hacia el centro urbano.";
    if (!missions.isDone("cross_city")) return "Cruza el centro urbano evitando los obstaculos.";
    if (!missions.isDone("find_entrance")) return "Encuentra la entrada correcta del concierto.";
    if (!missions.isDone("present_ticket")) return "Presenta tu boleto en el control de ingreso.";
    return "Disfruta el concierto. Llegaste justo a tiempo.";
}
