import { Level } from "../Level.js";

/**
 * level3.js – Testkammer 03: "Momentum Fling Chamber"
 * Deklarativ aufgebautes Level, das gezielt die Portal-Gun Mechanik erfordert:
 * Eine gigantische Trennwand blockiert den Weg; man muss durch Portalplatzierung
 * an hohen Wänden und dem Boden den vollen Schwung nutzen, um das Ziel zu erreichen.
 */
export const level3 = new Level({
    size: [1400, 1100],
    objects: [
        // 1. Spieler auf der Start-Plattform
        { type: "Player", pos: [60, 960], size: [40, 40] },
        { type: "Rectangle", pos: [20, 1000], size: [220, 20], color: "#00a2ff" },

        // 2. Tiefer Schacht / Kammerboden
        { type: "Rectangle", pos: [240, 1080], size: [900, 20], color: "#2e3744" },

        // 3. Zentrale monumentale Trennwand (kann nicht normal übersprungen werden)
        { type: "Rectangle", pos: [620, 280], size: [35, 800], color: "#2e3744" },

        // 4. Hohe Absprung- und Portal-Flächen auf der linken Kammerseite
        { type: "Rectangle", pos: [280, 720], size: [180, 15], color: "#00a2ff" },
        { type: "Rectangle", pos: [120, 450], size: [160, 15], color: "#00a2ff" },
        { type: "Rectangle", pos: [450, 320], size: [150, 15], color: "#00a2ff" },

        // 5. Rechte Kammerseite: Zielbereich und hohe Plattformen
        { type: "Rectangle", pos: [1000, 350], size: [350, 20], color: "#00a2ff" },
        { type: "Goal", pos: [1180, 280], size: [60, 60], color: "#ff7b00" },
        { type: "Rectangle", pos: [750, 680], size: [200, 15], color: "#00a2ff" },

        // 6. Kiste und rollender Aperture-Ball für interaktive Physikrätsel
        { type: "Box", pos: [320, 660], size: [60, 60], color: "orange" },
        { type: "Ball", center: [850, 630], radius: 25, color: "violet" },

        // 7. Notfall-Trampolin am Schachtboden
        { type: "Trampoline", pos: [780, 1065], size: [90, 12], color: "white" }
    ]
});