/**
 * assets-smoke-test.mjs
 * Automatisierter Smoke-Test zur Prüfung aller neuen Portal-Visualisierungen & Render-Routinen.
 * Ausführbar via: node tests/assets-smoke-test.mjs
 */

import { PortalRenderer } from "../js/rendering/PortalRenderer.js";
import { Player } from "../js/objects/Player.js";
import { Box } from "../js/objects/Box.js";
import { Circle } from "../js/objects/Circle.js";
import { Goal } from "../js/objects/Goal.js";
import { Trampoline } from "../js/objects/Trampoline.js";
import { Rectangle } from "../js/objects/Rectangle.js";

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

console.log("=== Start Portal Asset & Renderer Smoke Tests ===\n");

// 1. PortalRenderer Methoden-Prüfung
assert(typeof PortalRenderer.drawPlayer === "function", "PortalRenderer.drawPlayer existiert");
assert(typeof PortalRenderer.drawStorageCube === "function", "PortalRenderer.drawStorageCube existiert");
assert(typeof PortalRenderer.drawSafetySphere === "function", "PortalRenderer.drawSafetySphere existiert");
assert(typeof PortalRenderer.drawExitAirlock === "function", "PortalRenderer.drawExitAirlock existiert");
assert(typeof PortalRenderer.drawFaithPlate === "function", "PortalRenderer.drawFaithPlate existiert");
assert(typeof PortalRenderer.drawChamberTiles === "function", "PortalRenderer.drawChamberTiles existiert");

// Aufruf ohne aktives Canvas (Node-Sicherheit)
try {
    PortalRenderer.drawPlayer(0, 0, 50, 100);
    PortalRenderer.drawStorageCube(0, 0, 60, 60);
    PortalRenderer.drawSafetySphere(50, 50, 20);
    PortalRenderer.drawExitAirlock(0, 0, 50, 50);
    PortalRenderer.drawFaithPlate(0, 0, 50, 5);
    PortalRenderer.drawChamberTiles(0, 0, 100, 20, "#00a2ff");
    assert(true, "PortalRenderer fängt Node.js ohne Canvas fehlerfrei ab");
} catch (e) {
    assert(false, `PortalRenderer stürzte in Node.js ab: ${e.message}`);
}

// 2. Spielobjekte nutzen die neuen Zeichenroutinen
const player = new Player({ pos: [100, 200], size: [40, 80] });
const box = new Box({ pos: [200, 300], size: [60, 60] });
const ball = new Circle({ center: [300, 400], radius: 25 });
const goal = new Goal({ pos: [500, 100], size: [50, 50] });
const tramp = new Trampoline({ pos: [400, 500], size: [50, 5] });
const rect = new Rectangle({ pos: [0, 550], size: [600, 20] });

// Dummy level anhängen
const dummyLevel = { cameraPos: [0, 0] };
[player, box, ball, goal, tramp, rect].forEach(obj => obj.level = dummyLevel);

try {
    player.draw();
    box.draw();
    ball.draw();
    goal.draw();
    tramp.draw();
    rect.draw();
    assert(true, "Alle Spielobjekte führen ihre neuen Portal-Draw-Methoden fehlerfrei aus");
} catch (e) {
    assert(false, `Objekt-Draw schlug fehl: ${e.message}`);
}

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Asset- und Renderer-Tests erfolgreich abgeschlossen!\n");
    process.exit(0);
}