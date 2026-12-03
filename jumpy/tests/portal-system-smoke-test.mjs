/**
 * portal-system-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 6 (Portal, PortalSystem & Teleportation mit Impulserhaltung).
 * Ausführbar via: node tests/portal-system-smoke-test.mjs
 */

import { Portal } from "../js/objects/Portal.js";
import { PortalSystem } from "../js/systems/PortalSystem.js";
import { Player } from "../js/objects/Player.js";
import { Ball } from "../js/objects/Ball.js";
import { Level } from "../js/Level.js";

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

console.log("=== Start Portal System Smoke Tests (Etappe 6) ===\n");

// 1. Portal-Erstellung und Eigenschaften
const blue = new Portal({ colorType: "blue" });
assert(blue.colorType === "blue" && blue.primaryColor === "#00a2ff", "Blaues Portal besitzt korrekte Aperture-Farbe");
assert(blue.active === false, "Portal ist initial inaktiv");

blue.openAt(100, 200);
assert(blue.active === true && blue.pos[0] === 100 && blue.pos[1] === 200, "Portal öffnet sich an Zielkoordinaten");

// 2. PortalSystem & Aktivierungsstatus
const player = new Player({ pos: [100, 200], size: [40, 40] });
const ball = new Ball({ center: [500, 200], radius: 20, vel: [1.5, 0] });

const level = new Level({
    size: [1000, 1000],
    objects: [player, ball]
});

const portalSystem = level.portalSystem;
assert(portalSystem.areBothActive === false, "PortalSystem erkennt, dass noch nicht beide Portale aktiv sind");

// Blaues Portal beim Spieler platzieren
portalSystem.placePortal("blue", player);
assert(portalSystem.bluePortal.active === true, "Blaues Portal erfolgreich platziert");

// Oranges Portal weiter oben rechts platzieren
portalSystem.orangePortal.openAt(800, 100);
assert(portalSystem.areBothActive === true, "Beide Portale sind nun scharf geschaltet");

// 3. Teleportation des Spielers (Blau -> Orange)
player.pos = [100, 200]; // Direkt in das blaue Portal bewegen
player.vel = [2, 0]; // Horizontale Geschwindigkeit

portalSystem.update(16);

// Spieler muss nun am orangen Portal (800, 100) herauskommen
assert(Math.abs(player.pos[0] - 800) < 50, "Spieler wurde erfolgreich zum orangen Portal teleportiert");
assert(player.vel[0] === 2, "Impulserhaltung: Horizontale Geschwindigkeit blieb beim Teleport erhalten");

// 4. Teleportation eines rollenden Balls (Orange -> Blau)
ball.center = [815, 135]; // In das orange Portal rollen
ball.vel = [-1.5, 0];

portalSystem.update(16);

// Ball muss am blauen Portal (100, 200) herauskommen
assert(Math.abs(ball.center[0] - 115) < 30, "Rollender Ball wurde erfolgreich durch die Portale transportiert");
assert(ball.vel[0] === -1.5, "Impulserhaltung: Ball behält Rollgeschwindigkeit bei");

// 5. Portalsystem Reset
portalSystem.reset();
assert(portalSystem.bluePortal.active === false && portalSystem.orangePortal.active === false,
    "Reset schließt beide Portale sauber");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Portal-Tests für Etappe 6 erfolgreich abgeschlossen!\n");
    process.exit(0);
}