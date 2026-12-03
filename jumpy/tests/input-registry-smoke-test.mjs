/**
 * input-registry-smoke-test.mjs
 * Automatisierter Smoke-Test für Etappe 4 (InputManager, ShapeRenderer & ObjectRegistry).
 * Ausführbar via: node tests/input-registry-smoke-test.mjs
 */

import { InputManager } from "../js/managers/InputManager.js";
import { ObjectRegistry } from "../js/registry/ObjectRegistry.js";
import { ShapeRenderer } from "../js/components/ShapeRenderer.js";
import { GameObject } from "../js/entities/GameObject.js";
import { Player } from "../js/objects/Player.js";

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

console.log("=== Start Input & Registry Smoke Tests (Etappe 4) ===\n");

// 1. InputManager Tests
const input = new InputManager();

// Simuliere Tastendruck PfeilRechts
input.onKeyDown({ key: "ArrowRight" });
assert(input.isActionActive("moveRight") === true, "InputManager erkennt Aktion 'moveRight' bei ArrowRight");
assert(input.isActionJustPressed("moveRight") === true, "InputManager erkennt 'justPressed' im ersten Frame");

// Zweiter Frame: Puffer geleert, Taste bleibt gehalten
input.clearFramePuffers();
assert(input.isActionActive("moveRight") === true, "InputManager hält Aktion aktiv");
assert(input.isActionJustPressed("moveRight") === false, "InputManager setzt justPressed nach Frame-Puffer-Bereinigung zurück");

// Taste loslassen
input.onKeyUp({ key: "ArrowRight" });
assert(input.isActionActive("moveRight") === false, "InputManager setzt Aktion auf inaktiv bei KeyUp");

// 2. ShapeRenderer Tests
const go = new GameObject("VisualObstacle", { position: [100, 200] });
const renderer = new ShapeRenderer({ shapeType: "rect", size: [80, 20], color: "blue" });
go.addComponent(renderer);

assert(go.hasComponent("ShapeRenderer"), "ShapeRenderer lässt sich an GameObject anhängen");
assert(renderer.color === "blue" && renderer.size[0] === 80, "ShapeRenderer initialisiert Optionen korrekt");

// 3. ObjectRegistry Tests
const registry = new ObjectRegistry();

assert(registry.has("Rectangle") === true, "ObjectRegistry enthält 'Rectangle' Standardprofil");
assert(registry.has("Box") === true, "ObjectRegistry enthält 'Box' Standardprofil");
assert(registry.has("Ball") === true, "ObjectRegistry enthält 'Ball' Standardprofil");

const createdBox = registry.create("Box", { pos: [300, 400], size: [50, 50], color: "orange" });
assert(createdBox.hasComponent("BoxCollider") === true, "Erstellte Box besitzt BoxCollider");
assert(createdBox.hasComponent("RigidBody") === true, "Erstellte Box besitzt RigidBody");
assert(createdBox.hasComponent("ShapeRenderer") === true, "Erstellte Box besitzt ShapeRenderer");
assert(createdBox.position.x === 300 && createdBox.position.y === 400, "Erstellte Box übernimmt Position");

// 4. Player Import & Initialisierung
const player = new Player({ pos: [100, 500] });
assert(player.pos[0] === 100 && player.pos[1] === 500, "Player wird korrekt aus Player.js exportiert und initialisiert");
assert(player.type === "Player", "Player behält seinen Objekttyp bei");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Input- & Registry-Tests für Etappe 4 erfolgreich abgeschlossen!\n");
    process.exit(0);
}