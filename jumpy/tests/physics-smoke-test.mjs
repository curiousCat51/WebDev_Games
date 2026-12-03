/**
 * physics-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 3 (RigidBody, PhysicsSystem, Ball-Rollen & Kreisgeometrie).
 * Ausführbar via: node tests/physics-smoke-test.mjs
 */

import { Vector2 } from "../js/geometry/Vector2.js";
import { AABB } from "../js/geometry/AABB.js";
import { CircleShape } from "../js/geometry/CircleShape.js";
import { GameObject } from "../js/entities/GameObject.js";
import { RigidBody } from "../js/components/RigidBody.js";
import { PhysicsSystem } from "../js/systems/PhysicsSystem.js";
import { Box } from "../js/objects/Box.js";
import { Ball } from "../js/objects/Ball.js";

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

console.log("=== Start Physics & Ball Smoke Tests (Etappe 3) ===\n");

// 1. RigidBody & PhysicsSystem Integration
const go = new GameObject("Crate", { position: [100, 100] });
const rb = new RigidBody({
    velocity: [0, 0],
    gravity: 0.005,
    acceleration: 0.01,
    friction: 0.1
});
go.addComponent(rb);

assert(go.hasComponent("RigidBody"), "GameObject besitzt RigidBody Komponente");
assert(rb.velocity.x === 0 && rb.velocity.y === 0, "RigidBody initialisiert Velocity korrekt");

// Zeitschritt (16ms) simulieren
PhysicsSystem.step(go.transform, rb, 16);
assert(rb.velocity.y > 0, "Gravitation erhöht vertikale Geschwindigkeit nach unten");
assert(go.transform.position.y > 100, "Position bewegt sich nach unten");

// Trampolin-Sprungkraft
const bouncedVelY = PhysicsSystem.calculateTrampolineBounce(-10);
assert(bouncedVelY === 9.5, "PhysicsSystem federt Trampolinsprung mit Faktor -0.95 ab");

// 2. Refaktorisierte Box Tests
const box = new Box({ pos: [100, 200], size: [50, 50], color: "blue", vel: [2, 0] });
assert(box.left === 100 && box.right === 150 && box.top === 200 && box.bottom === 250, "Box Bounds stimmen");

box.applyPhysics(10);
assert(box.pos[0] > 100, "Box.applyPhysics nutzt PhysicsSystem.integrateLegacy für horizontale Bewegung");
assert(box.pos[1] > 200, "Box.applyPhysics nutzt PhysicsSystem.integrateLegacy für vertikalen Fall");

// 3. Echte Kreisgeometrie vs. AABB Ecken-Test
// Ein Kreis bei (100, 100) mit Radius 10
const circleShape = new CircleShape(100, 100, 10);
// Ein Rechteck bei (108, 108) bis (120, 120).
// In AABB würde (100+10=110 > 108) eine Überlappung behaupten, die Diagonale (8, 8) ist aber Wurzel(128) ~ 11.31 > 10!
const cornerBox = new AABB(108, 108, 120, 120);

assert(circleShape.overlapsAABB(cornerBox) === false, "Echte Kreisgeometrie kollidiert an Ecken nicht fälschlich wie ein Rechteck");

// 4. Ball-Rollen und Rotation
const ball = new Ball({ center: [300, 300], radius: 20, color: "orange", vel: [1, 0] });
assert(ball.left === 280 && ball.right === 320, "Ball Bounds berechnen Radius korrekt");

ball.applyPhysics(20);
assert(ball.rot > 0, "Ball berechnet Rotation rot beim horizontalen Rollen");
assert(ball.center[0] > 300, "Ball rollt vorwärts");

// 5. Kanten-Setter Test (Korrigierter Bug)
ball.left = 100;
assert(ball.left === 100 && ball.center[0] === 120, "Ball.left Setter platziert linken Rand exakt bei 100");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Physik- und Ball-Tests erfolgreich abgeschlossen!\n");
    process.exit(0);
}