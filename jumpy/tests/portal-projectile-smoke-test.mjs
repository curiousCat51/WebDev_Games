/**
 * portal-projectile-smoke-test.mjs
 * Automatisierter Smoke-Test für Portal Gun Projektile, WAXD- & Maus-Zielen.
 * Ausführbar via: node tests/portal-projectile-smoke-test.mjs
 */

import { Player } from "../js/objects/Player.js";
import { PortalProjectile } from "../js/objects/PortalProjectile.js";
import { Rectangle } from "../js/objects/Rectangle.js";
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

console.log("=== Start Portal Projectile & Aim Tests ===\n");

// 1. WAXD-Zielsystem am Player
const player = new Player({ pos: [100, 800], size: [40, 40] });

// W: nach oben zielen
player.aimKeys.w = true;
player.updateAimDirection();
assert(player.aimDirection[0] === 0 && player.aimDirection[1] === -1, "Player zielt mit 'W' exakt nach oben [0, -1]");

// X: nach unten zielen
player.aimKeys.w = false;
player.aimKeys.x = true;
player.updateAimDirection();
assert(player.aimDirection[0] === 0 && player.aimDirection[1] === 1, "Player zielt mit 'X' exakt nach unten [0, 1]");

// 2. Maus-Zielen: Schräg nach oben-rechts simulieren
player.aimKeys.x = false;
player.level = { cameraPos: [0, 0] };
// Spieler-Zentrum ist bei (120, 820). Maus bei (320, 620) -> dx = 200, dy = -200 (diagonal oben-rechts)
player.lastMouseCanvasPos = [320, 620];
player.aimSource = "mouse";
player.updateMouseAim();

assert(player.aimDirection[0] > 0 && player.aimDirection[1] < 0, "Mauszielen berechnet schräg nach oben-rechts korrekt");

// 3. Wichtig: Drücken von B/O darf die Maus-Zielrichtung NICHT zurücksetzen
player.handleKeyDown({ key: "b" });
assert(player.aimDirection[0] > 0 && player.aimDirection[1] < 0, "Drücken der Schusstaste B setzt Maus-Richtung nicht auf geradeaus zurück!");

// 4. Projektilflug und Wandkollision
const wall = new Rectangle({ pos: [400, 200], size: [20, 300], color: "blue" });
const level = new Level({
    size: [1000, 1000],
    objects: [player, wall]
});

const projectile = new PortalProjectile({
    startPos: [200, 300],
    direction: [1, 0],
    colorType: "blue"
});

let hitResult = null;
for (let t = 0; t < 20; t++) {
    hitResult = projectile.update(16, level);
    if (hitResult) break;
}

assert(hitResult !== null, "Projektil trifft auf die Wand");
assert(hitResult.orientation === "vertical", "Projektil erkennt vertikale Wandoberfläche");
assert(hitResult.normal[0] === -1 && hitResult.normal[1] === 0, "Oberflächennormale zeigt korrekt nach links [-1, 0]");

// 5. Portal-Platzierung durch PortalSystem via Schuss
level.portalSystem.shootPortal("blue", player);
assert(level.portalSystem.projectiles.length === 1, "PortalSystem erzeugt aktives Projektil beim Schuss");

for (let t = 0; t < 60; t++) {
    level.portalSystem.update(16);
    if (level.portalSystem.bluePortal.active) break;
}

assert(level.portalSystem.bluePortal.active === true, "Blaues Portal öffnet sich erfolgreich nach Projektilaufprall");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Portal-Projektil- und Ziel-Tests erfolgreich abgeschlossen!\n");
    process.exit(0);
}