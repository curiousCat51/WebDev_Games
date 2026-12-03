/**
 * geometry-collider-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 2 (Geometrie, Viewport, Collider & CollisionSystem).
 * Ausführbar via: node tests/geometry-collider-smoke-test.mjs
 */

import { Vector2 } from "../js/geometry/Vector2.js";
import { AABB } from "../js/geometry/AABB.js";
import { CircleShape } from "../js/geometry/CircleShape.js";
import { Viewport } from "../js/geometry/Viewport.js";
import { GameObject } from "../js/entities/GameObject.js";
import { BoxCollider } from "../js/components/BoxCollider.js";
import { CircleCollider } from "../js/components/CircleCollider.js";
import { CollisionSystem } from "../js/systems/CollisionSystem.js";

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

console.log("=== Start Geometry & Collider Smoke Tests (Etappe 2) ===\n");

// 1. AABB Tests
const aabb1 = new AABB(10, 10, 50, 50);
const aabb2 = new AABB(40, 40, 80, 80);
const aabb3 = new AABB(100, 100, 150, 150);

assert(aabb1.width === 40 && aabb1.height === 40, "AABB berechnet Breite und Höhe korrekt");
assert(aabb1.overlaps(aabb2) === true, "AABB Überlappung bei Berührung erkannt");
assert(aabb1.overlaps(aabb3) === false, "Getrennte AABBs überlappen nicht");
assert(aabb1.overlaps(aabb3, [70, 70]) === true, "AABB Überlappung mit Offset korrekt erkannt");

// 2. CircleShape Tests
const circle = new CircleShape(100, 100, 25);
assert(circle.left === 75 && circle.right === 125, "CircleShape Kantenbegrenzungen stimmen");
assert(circle.getBounds().width === 50, "CircleShape erzeugt korrekte AABB-Bounds");
assert(circle.contains([100, 110]) === true, "Punkt innerhalb des Kreises erkannt");
assert(circle.contains([100, 130]) === false, "Punkt außerhalb des Kreises erkannt");

// 3. Viewport Tests
const viewport = new Viewport(100, 200, 480, 680);
const screenPos = viewport.worldToScreen(new Vector2(150, 250));
assert(screenPos.x === 50 && screenPos.y === 50, "Viewport konvertiert Welt in Bildschirmkoordinaten korrekt");

const worldPos = viewport.screenToWorld(screenPos);
assert(worldPos.x === 150 && worldPos.y === 250, "Viewport konvertiert Bildschirmkoordinaten zurück in Welt");

// 4. Collider Tests an GameObjects
const boxEntity = new GameObject("TestBox", { position: [200, 300] });
const boxCollider = new BoxCollider({ size: [60, 60] });
boxEntity.addComponent(boxCollider);

const bounds = boxCollider.getBounds();
assert(bounds.left === 200 && bounds.top === 300 && bounds.right === 260 && bounds.bottom === 360,
    "BoxCollider leitet Weltbounds korrekt von Transform ab");

const ballEntity = new GameObject("TestBall", { position: [230, 250] });
const ballCollider = new CircleCollider({ radius: 20 });
ballEntity.addComponent(ballCollider);

assert(ballCollider.left === 210 && ballCollider.right === 250,
    "CircleCollider leitet Kreis-Bounds korrekt von Transform ab");

// 5. CollisionSystem (Richtungskollision) Tests
const obstacle = new AABB(200, 400, 300, 450); // Plattform
const prevFalling = new AABB(220, 350, 260, 390); // Zuvor über der Plattform
const currentFalling = new AABB(220, 380, 260, 420); // Jetzt überschneidend

const collisionSides = CollisionSystem.checkSides(prevFalling, currentFalling, obstacle);
assert(collisionSides.fromAbove() === true, "CollisionSystem erkennt Kollision von oben (Landung)");
assert(collisionSides.fromBelow() === false, "CollisionSystem schließt falsche Richtung von unten aus");

// Horizontale Abstände
const distRight = CollisionSystem.getDistanceToRight(new AABB(100, 400, 150, 450), [obstacle], 1000);
assert(distRight === 50, "CollisionSystem berechnet horizontalen Abstand zum rechten Objekt korrekt (200 - 150 = 50)");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Geometrie- & Collider-Tests für Etappe 2 erfolgreich abgeschlossen!\n");
    process.exit(0);
}