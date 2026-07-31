export const ZONES = {
    house: {
        id: "house",
        name: "Casa en SJL",
        palette: { ground: "#6c4a56", path: "#8d6170", border: "#3a2632" },
        width: 384,
        height: 216,
        start: { x: 178, y: 154 },
        spawnFrom: {
            neighborhood: { x: 344, y: 114 }
        },
        solids: [
            { x: 0, y: 0, w: 384, h: 18 },
            { x: 0, y: 0, w: 18, h: 216 },
            { x: 366, y: 0, w: 18, h: 216 },
            { x: 0, y: 198, w: 384, h: 18 },
            { x: 42, y: 42, w: 76, h: 42, kind: "bed" },
            { x: 154, y: 64, w: 52, h: 34, kind: "table" },
            { x: 248, y: 44, w: 56, h: 38, kind: "window" }
        ],
        paths: [
            { x: 18, y: 18, w: 348, h: 180, color: "#76505f" },
            { x: 128, y: 108, w: 182, h: 44, color: "#8d6170" }
        ],
        items: [
            { id: "ticket", name: "Boleto del concierto", x: 166, y: 70, w: 14, h: 10, color: "#b070ff", inner: "#ffe9ff", required: true },
            { id: "transport_card", name: "Tarjeta de transporte", x: 206, y: 84, w: 14, h: 10, color: "#4ed0ff", inner: "#e9fdff", required: true },
            { id: "backpack", name: "Mochila pequeña", x: 292, y: 137, w: 16, h: 14, color: "#e63d4e", inner: "#ff9aa8", required: true }
        ],
        npcs: [],
        exits: [
            {
                id: "house_door",
                name: "Puerta de salida",
                x: 344,
                y: 92,
                w: 22,
                h: 44,
                target: "neighborhood",
                requires: ["ticket", "transport_card", "backpack"]
            }
        ],
        signs: [
            { x: 26, y: 170, text: "Usa WASD o flechas. Pulsa E para interactuar." }
        ]
    },

    neighborhood: {
        id: "neighborhood",
        name: "Barrio de SJL",
        palette: { ground: "#4f6442", path: "#a46f55", border: "#233526" },
        width: 768,
        height: 432,
        start: { x: 60, y: 326 },
        spawnFrom: {
            house: { x: 62, y: 326 },
            park: { x: 702, y: 208 }
        },
        solids: [
            { x: 58, y: 54, w: 120, h: 84, kind: "house", color: "#c96b59" },
            { x: 236, y: 42, w: 130, h: 92, kind: "shop" },
            { x: 480, y: 58, w: 142, h: 92, kind: "house", color: "#d99a58" },
            { x: 110, y: 266, w: 36, h: 48, kind: "tree" },
            { x: 420, y: 270, w: 38, h: 52, kind: "tree" },
            { x: 568, y: 274, w: 70, h: 28, kind: "car", color: "#f19f32" }
        ],
        paths: [
            { x: 0, y: 176, w: 768, h: 82, color: "#a46f55", stripe: "#f2d18b" },
            { x: 0, y: 292, w: 768, h: 54, color: "#7a604c" },
            { x: 182, y: 138, w: 50, h: 214, color: "#b88968" }
        ],
        items: [
            { id: "neighbor_keychain", name: "Llavero de Lupe", x: 506, y: 322, w: 12, h: 12, color: "#ffd36d", inner: "#fff6c8", mission: "neighbor_help" },
            { id: "calico_coin", name: "Moneda brillante", x: 322, y: 302, w: 10, h: 10, color: "#ffe58a", inner: "#fff9ca", bonusFor: "calico" }
        ],
        npcs: [
            {
                id: "neighbor",
                name: "Lupe",
                x: 152,
                y: 228,
                clothes: "#ad6dff",
                hair: "#6c2f35",
                accent: "#ffd36d",
                dialogue: [
                    "Hijita, se me perdió un llavero cerca de los arboles. Si lo ves, me salvas el dia.",
                    "Dicen que para llegar al concierto conviene seguir hacia la plaza."
                ]
            },
            {
                id: "mototaxi_driver",
                name: "Conductor",
                x: 610,
                y: 236,
                clothes: "#4ed0ff",
                hair: "#2b2739",
                pants: "#4e314f",
                dialogue: [
                    "Las calles estan movidas, pero si sigues las señales moradas vas bien."
                ]
            }
        ],
        people: [
            { x: 246, y: 210, clothes: "#ffd36d", hair: "#5a3922", skin: "#c88b6a", axis: "x", range: 82, speed: 20, phase: 0.2 },
            { x: 392, y: 228, clothes: "#7ee2a8", hair: "#3b2630", skin: "#f0b28f", axis: "x", range: 110, speed: 18, phase: 1.8 },
            { x: 690, y: 318, clothes: "#ff6d79", hair: "#6c2f35", skin: "#d99a6c", axis: "x", range: 44, speed: 22, phase: 3.4 },
            { x: 312, y: 330, clothes: "#c77dff", hair: "#2b2739", skin: "#d99a6c", axis: "y", range: 32, speed: 16, phase: 2.7 }
        ],
        exits: [
            { id: "to_park", name: "Camino a la plaza", x: 724, y: 184, w: 28, h: 80, target: "park" },
            { id: "to_house", name: "Volver a casa", x: 0, y: 286, w: 24, h: 78, target: "house" }
        ],
        signs: [
            { x: 640, y: 168, text: "Plaza ->" },
            { x: 28, y: 356, text: "<- Casa" }
        ]
    },

    park: {
        id: "park",
        name: "Plaza de las Flores",
        palette: { ground: "#497e56", path: "#b2835d", border: "#24442d" },
        width: 768,
        height: 432,
        start: { x: 58, y: 218 },
        spawnFrom: {
            neighborhood: { x: 62, y: 218 },
            station: { x: 698, y: 218 }
        },
        solids: [
            { x: 166, y: 74, w: 48, h: 58, kind: "tree" },
            { x: 528, y: 76, w: 48, h: 58, kind: "tree" },
            { x: 300, y: 186, w: 76, h: 22, kind: "bench" },
            { x: 130, y: 292, w: 76, h: 22, kind: "bench" },
            { x: 466, y: 292, w: 76, h: 22, kind: "bench" }
        ],
        paths: [
            { x: 0, y: 178, w: 768, h: 48, color: "#b2835d" },
            { x: 354, y: 96, w: 46, h: 258, color: "#c69b72" },
            { x: 104, y: 254, w: 560, h: 34, color: "#a97755" }
        ],
        items: [
            { id: "route_note", name: "Pista de ruta", x: 420, y: 198, w: 12, h: 12, color: "#b070ff", inner: "#f6e6ff", mission: "station_clue" },
            { id: "snack", name: "Snack para el camino", x: 562, y: 310, w: 12, h: 10, color: "#ffb84d", inner: "#fff0bf", bonusFor: "calico" }
        ],
        npcs: [
            {
                id: "student",
                name: "Ruth",
                x: 246,
                y: 182,
                clothes: "#ff6d79",
                role: "student",
                hair: "#2b2739",
                dialogue: [
                    "Vi carteles morados cerca de la estacion ficticia Sol Andino.",
                    "Si encuentras la nota en la banca central, sabras que direccion tomar."
                ]
            },
            {
                id: "florist",
                name: "Florista",
                x: 588,
                y: 220,
                clothes: "#52c77d",
                role: "vendor",
                hair: "#6c2f35",
                dialogue: [
                    "Que bonito gatito. Las luces moradas siempre anuncian buen camino."
                ]
            }
        ],
        people: [
            { x: 92, y: 204, clothes: "#8be7ff", hair: "#5a3922", skin: "#f0b28f", axis: "x", range: 92, speed: 18, phase: 0.5 },
            { x: 408, y: 258, clothes: "#ffd36d", hair: "#3b2630", skin: "#c88b6a", axis: "x", range: 78, speed: 20, phase: 2.2 },
            { x: 666, y: 214, clothes: "#c77dff", hair: "#6c2f35", skin: "#d99a6c", axis: "y", range: 40, speed: 17, phase: 4.1 },
            { x: 300, y: 326, clothes: "#7ee2a8", hair: "#2b2739", skin: "#f0b28f", axis: "x", range: 64, speed: 19, phase: 5.4 }
        ],
        exits: [
            { id: "to_neighborhood", name: "Volver al barrio", x: 0, y: 176, w: 24, h: 88, target: "neighborhood" },
            { id: "to_station", name: "Ir a estacion", x: 724, y: 176, w: 28, h: 88, target: "station", requiresMissions: ["station_clue"] }
        ],
        signs: [
            { x: 618, y: 164, text: "Estacion Sol Andino ->" }
        ]
    },

    station: {
        id: "station",
        name: "Estacion Sol Andino",
        palette: { ground: "#58556b", path: "#9d8da7", border: "#2b2939" },
        width: 768,
        height: 432,
        start: { x: 64, y: 220 },
        spawnFrom: {
            park: { x: 64, y: 220 },
            downtown: { x: 700, y: 220 }
        },
        solids: [
            { x: 198, y: 78, w: 372, h: 92, kind: "station" },
            { x: 184, y: 282, w: 78, h: 34, kind: "table" },
            { x: 334, y: 282, w: 102, h: 34, kind: "table" },
            { x: 512, y: 278, w: 70, h: 38, kind: "table" }
        ],
        paths: [
            { x: 0, y: 178, w: 768, h: 64, color: "#8b8297", stripe: "#e6d8ff" },
            { x: 100, y: 250, w: 568, h: 42, color: "#746a82" }
        ],
        items: [],
        npcs: [
            {
                id: "station_helper",
                name: "Vanesa",
                x: 286,
                y: 234,
                clothes: "#8659ff",
                role: "guard",
                hair: "#2b2739",
                dialogue: [
                    "Esta es una estacion original de esta aventura. Nada de logos, solo señales propias.",
                    "Recarga la tarjeta y elige la Ruta Morada hacia Centro Aurora."
                ]
            }
        ],
        people: [
            { x: 124, y: 214, clothes: "#ff6d79", hair: "#6c2f35", skin: "#f0b28f", axis: "x", range: 58, speed: 18, phase: 0.9 },
            { x: 468, y: 222, clothes: "#ffd36d", hair: "#5a3922", skin: "#c88b6a", axis: "x", range: 76, speed: 15, phase: 3.1 },
            { x: 632, y: 218, clothes: "#7ee2a8", hair: "#3b2630", skin: "#d99a6c", axis: "x", range: 54, speed: 17, phase: 5.0 },
            { x: 256, y: 326, clothes: "#8be7ff", hair: "#2b2739", skin: "#f0b28f", axis: "x", range: 66, speed: 16, phase: 2.4 }
        ],
        machines: [
            { id: "recharge", name: "Punto de recarga", x: 190, y: 276, w: 66, h: 42 },
            { id: "route", name: "Panel de rutas", x: 330, y: 274, w: 110, h: 46 }
        ],
        exits: [
            { id: "to_park", name: "Volver a la plaza", x: 0, y: 178, w: 24, h: 84, target: "park" },
            { id: "to_downtown", name: "Subir al tren urbano", x: 724, y: 178, w: 28, h: 84, target: "downtown", requiresMissions: ["recharge_card", "choose_route"] }
        ],
        signs: [
            { x: 566, y: 176, text: "Ruta Morada: Centro Aurora" }
        ]
    },

    downtown: {
        id: "downtown",
        name: "Centro Aurora",
        palette: { ground: "#676273", path: "#343244", border: "#1d1b2b" },
        width: 896,
        height: 432,
        start: { x: 62, y: 220 },
        spawnFrom: {
            station: { x: 62, y: 220 },
            concert: { x: 820, y: 220 }
        },
        solids: [
            { x: 90, y: 54, w: 130, h: 92, kind: "shop" },
            { x: 318, y: 48, w: 126, h: 96, kind: "house", color: "#886eb5" },
            { x: 606, y: 52, w: 142, h: 98, kind: "shop" },
            { x: 150, y: 318, w: 96, h: 46, kind: "bench" },
            { x: 568, y: 314, w: 88, h: 46, kind: "bench" }
        ],
        paths: [
            { x: 0, y: 176, w: 896, h: 44, color: "#343244", stripe: "#f8e7ff" },
            { x: 0, y: 232, w: 896, h: 44, color: "#343244", stripe: "#f8e7ff" },
            { x: 0, y: 284, w: 896, h: 30, color: "#777183" }
        ],
        moving: [
            { id: "car_1", x: 260, y: 202, w: 48, h: 22, kind: "car", color: "#ff6d79", axis: "x", range: 120, speed: 42, phase: 0 },
            { id: "car_2", x: 520, y: 248, w: 52, h: 22, kind: "car", color: "#4ed0ff", axis: "x", range: 150, speed: 35, phase: 2 },
            { id: "moto_1", x: 410, y: 186, w: 38, h: 18, kind: "car", color: "#ffb84d", axis: "x", range: 180, speed: 58, phase: 4 }
        ],
        items: [
            { id: "purple_map", name: "Mapa morado", x: 742, y: 310, w: 12, h: 12, color: "#b070ff", inner: "#f8e7ff", mission: "cross_city" }
        ],
        npcs: [
            {
                id: "vendor",
                name: "Vendedora",
                x: 704,
                y: 246,
                clothes: "#ffb84d",
                role: "vendor",
                hair: "#6c2f35",
                dialogue: [
                    "La entrada correcta tiene luces moradas y un cartel de estrellas inventadas.",
                    "Toma el mapa morado antes de seguir."
                ]
            }
        ],
        people: [
            { x: 84, y: 214, clothes: "#c77dff", hair: "#2b2739", skin: "#f0b28f", axis: "x", range: 92, speed: 20, phase: 0.4 },
            { x: 286, y: 292, clothes: "#7ee2a8", hair: "#5a3922", skin: "#c88b6a", axis: "x", range: 120, speed: 21, phase: 1.6 },
            { x: 494, y: 220, clothes: "#ffd36d", hair: "#3b2630", skin: "#d99a6c", axis: "x", range: 105, speed: 19, phase: 2.9 },
            { x: 760, y: 292, clothes: "#ff6d79", hair: "#6c2f35", skin: "#f0b28f", axis: "x", range: 58, speed: 24, phase: 4.6 },
            { x: 642, y: 216, clothes: "#8be7ff", hair: "#2b2739", skin: "#d99a6c", axis: "y", range: 24, speed: 14, phase: 5.2 }
        ],
        exits: [
            { id: "to_station", name: "Volver a la estacion", x: 0, y: 176, w: 24, h: 92, target: "station" },
            { id: "to_concert", name: "Ir a la entrada del concierto", x: 858, y: 174, w: 28, h: 96, target: "concert", requiresMissions: ["cross_city"] }
        ],
        signs: [
            { x: 776, y: 164, text: "Concierto ->" }
        ]
    },

    concert: {
        id: "concert",
        name: "Entrada del concierto",
        palette: { ground: "#272039", path: "#503d66", border: "#140f20" },
        width: 768,
        height: 432,
        start: { x: 72, y: 230 },
        spawnFrom: {
            downtown: { x: 70, y: 230 }
        },
        solids: [
            { x: 262, y: 54, w: 244, h: 120, kind: "stage" },
            { x: 170, y: 286, w: 70, h: 28, color: "#3a244b" },
            { x: 520, y: 286, w: 70, h: 28, color: "#3a244b" }
        ],
        paths: [
            { x: 0, y: 188, w: 768, h: 54, color: "#503d66" },
            { x: 122, y: 306, w: 538, h: 58, color: "#39264b" }
        ],
        npcs: [
            {
                id: "guard",
                name: "Control de ingreso",
                x: 372,
                y: 244,
                clothes: "#8659ff",
                role: "guard",
                hair: "#2b2739",
                dialogue: [
                    "Bienvenida. Si tienes tu boleto, estas a un paso del escenario."
                ]
            }
        ],
        people: [
            { x: 98, y: 256, clothes: "#ff6d79", hair: "#6c2f35", skin: "#f0b28f", axis: "x", range: 50, speed: 15, phase: 0.7 },
            { x: 250, y: 338, clothes: "#ffd36d", hair: "#5a3922", skin: "#c88b6a", axis: "x", range: 48, speed: 12, phase: 1.7 },
            { x: 472, y: 336, clothes: "#7ee2a8", hair: "#3b2630", skin: "#d99a6c", axis: "x", range: 58, speed: 13, phase: 2.5 },
            { x: 642, y: 256, clothes: "#8be7ff", hair: "#2b2739", skin: "#f0b28f", axis: "x", range: 44, speed: 14, phase: 3.9 }
        ],
        gates: [
            { id: "wrong_a", name: "Entrada Eco", x: 156, y: 318, w: 70, h: 42, correct: false },
            { id: "correct", name: "Entrada Estrella Morada", x: 348, y: 318, w: 86, h: 42, correct: true },
            { id: "wrong_b", name: "Entrada Luna", x: 542, y: 318, w: 70, h: 42, correct: false }
        ],
        items: [],
        exits: [
            { id: "to_downtown", name: "Volver al centro", x: 0, y: 188, w: 24, h: 84, target: "downtown" }
        ],
        signs: [
            { x: 320, y: 292, text: "Entrada Estrella Morada" }
        ]
    }
};

export function getZone(id) {
    return ZONES[id] || ZONES.house;
}
