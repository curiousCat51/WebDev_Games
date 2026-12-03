/**
 * level-loader-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 7 (Deklaratives Level-Design, ObjectRegistry-Instanziierung & Testkammer 03).
 * Ausführbar via: node tests/level-loader-smoke-test.mjs
 */

import { Level } from "../js/Level.js";
import { Game } from "../js/Game.js";
import { level1 } from "../js/levels/level1.js";
import { level2 } from "../js/levels/level2.js";
import { level3 } from "../js/levels/level3.js";

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`[PASS] ${message}`);
        passed++;
    } else {
        console.error(`[FAIL] ${message}`);
        failed++;
    }
}

console.log("=== Start Level Loader & Chamber 03 Smoke Tests (Etappe 7) ===\n");

// 1. Deklarative Objekterzeugung über Deskriptoren
const declarativeLevel = new Level({
    size: [1000, 800],
    objects: [
        { type: "Player", pos: [50, 700] },
        { type: "Box", pos: [200, 680], size: [50, 50], color: "orange" },
        { type: "Ball", center: [400, 500], radius: 20 },
        { type: "Goal", pos: [800, 200], size: [60, 60] }
    ]
});

assert(declarativeLevel.objects.length === 4, "Level erzeugt alle 4 deklarierten Deskriptor-Objekte");
assert(declarativeLevel.objectsOfType.Player.length === 1, "Player wurde über ObjectRegistry instanziiert");
assert(declarativeLevel.objectsOfType.Box.length === 1, "Box wurde über ObjectRegistry instanziiert");
assert(declarativeLevel.objectsOfType.Ball.length === 1, "Ball wurde über ObjectRegistry instanziiert");
assert(declarativeLevel.objectsOfType.Goal.length === 1, "Goal wurde über ObjectRegistry instanziiert");
assert(declarativeLevel.player === declarativeLevel.objectsOfType.Player[0], "Level referenziert den erzeugten Spieler");

// 2. Testkammer 03 Validierung
assert(level3.size[0] === 1400 && level3.size[1] === 1100, "Testkammer 03 besitzt korrekte Abmessungen [1400, 1100]");
assert(level3.player !== null, "Testkammer 03 besitzt einen gültigen Spieler");
assert(level3.objectsOfType.Goal.length >= 1, "Testkammer 03 besitzt ein Ziel (Goal)");
assert(level3.portalSystem !== undefined, "Testkammer 03 ist mit dem PortalSystem verknüpft");

// 3. Game Ablauf mit 3 Testkammern
const testGame = new Game([level1, level2, level3]);
assert(testGame.levelList.length === 3, "Game verwaltet alle 3 Testkammern");
assert(testGame.currentLevelIndex === 1, "Game startet bei Testkammer 01");

testGame.switchToNextLevel();
assert(testGame.currentLevelIndex === 2, "Level-Wechsel schaltet auf Testkammer 02");

testGame.switchToNextLevel();
assert(testGame.currentLevelIndex === 3, "Level-Wechsel schaltet auf Testkammer 03");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Level-Loader- und Kammer-03-Tests erfolgreich abgeschlossen!\n");
    process.exit(0);
}