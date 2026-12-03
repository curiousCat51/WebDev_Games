/**
 * level-telemetry-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 5 (Level-Klasse, Viewport-Anbindung & Telemetrie-Berechnung).
 * Ausführbar via: node tests/level-telemetry-smoke-test.mjs
 */

import { Level } from "../js/Level.js";
import { Player } from "../js/objects/Player.js";
import { Box } from "../js/objects/Box.js";
import { Goal } from "../js/objects/Goal.js";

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

console.log("=== Start Level & Telemetry Smoke Tests (Etappe 5) ===\n");

// 1. Level-Erstellung und Viewport-Initialisierung
const player = new Player({ pos: [100, 800], size: [40, 40] });
const goal = new Goal({ pos: [400, 100], size: [50, 50] });

const testLevel = new Level({
    size: [1200, 1000],
    objects: [player, goal]
});

assert(testLevel.size[0] === 1200 && testLevel.size[1] === 1000, "Level übernimmt definierte Abmessungen");
assert(testLevel.viewport !== undefined, "Level bindet Viewport-Komponente ein");
assert(testLevel.cameraPos[1] === (1000 - 680), "Level berechnet anfängliche Kameraposition am Boden");
assert(testLevel.objectsOfType.Player.length === 1, "Level registriert Player im Type-Cache");
assert(testLevel.objectsOfType.Goal.length === 1, "Level registriert Goal im Type-Cache");

// 2. Kamera-Nachführung (Viewport.follow Integration)
testLevel.player = player;
player.pos = [600, 400]; // Spieler bewegt sich nach oben-rechts
testLevel.updateCamera();

assert(testLevel.cameraPos[0] > 0, "Kamera folgt Spieler horizontal nach rechts");
assert(testLevel.cameraPos[1] < (1000 - 680), "Kamera folgt Spieler vertikal nach oben");

// 3. Telemetrie-Berechnungen (Zeit & Höhe)
testLevel.elapsedTime = 65400; // 1 Minute, 5 Sekunden und 400ms

// Mock-HUD Elemente für Node.js Test
const mockHudTimer = { textContent: "" };
const mockHudScore = { textContent: "" };
testLevel.hudTimer = mockHudTimer;
testLevel.hudScore = mockHudScore;

testLevel.updateTelemetry();
assert(mockHudTimer.textContent === "01:05.4", "Telemetrie formatiert Zeit korrekt als MM:SS.s (01:05.4)");

// Höhe: Kammerhöhe 1000 - Spieler-Unterkante (400 + 40 = 440) = 560 Einheiten => 56 m
assert(mockHudScore.textContent === "56 m", "Telemetrie berechnet relative Spielerhöhe korrekt (56 m)");

// 4. Level-Reset Test
testLevel.reset();
assert(testLevel.elapsedTime === 0, "Level-Reset setzt Kammerzeit auf 0 zurück");
assert(mockHudTimer.textContent === "00:00.0", "Level-Reset setzt Timer-Anzeige zurück");
assert(mockHudScore.textContent === "0 m", "Level-Reset setzt Score-Anzeige zurück");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Level- & Telemetrie-Tests für Etappe 5 erfolgreich abgeschlossen!\n");
    process.exit(0);
}