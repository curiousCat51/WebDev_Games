/**
 * architecture-smoke-test.mjs
 * Automatisierter Smoke-Test zur Validierung der neuen Grundarchitektur.
 * Ausführbar via: node tests/architecture-smoke-test.mjs
 */

import { Vector2 } from "../js/geometry/Vector2.js";
import { Component } from "../js/components/Component.js";
import { Transform } from "../js/components/Transform.js";
import { Entity } from "../js/entities/Entity.js";
import { GameObject } from "../js/entities/GameObject.js";
import { ComponentProfile } from "../js/profiles/ComponentProfile.js";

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

console.log("=== Start Architecture Smoke Tests (Etappe 1) ===\n");

// 1. Vector2 Tests
const v1 = new Vector2(10, 20);
const v2 = new Vector2(5, 5);
v1.add(v2);
assert(v1.x === 15 && v1.y === 25, "Vector2.add berechnet korrekte Summe");

v1.sub(new Vector2(5, 5));
assert(v1.x === 10 && v1.y === 20, "Vector2.sub berechnet korrekte Differenz");

v1.mult(2);
assert(v1.x === 20 && v1.y === 40, "Vector2.mult skaliert korrekt");

assert(new Vector2(3, 4).length() === 5, "Vector2.length berechnet korrekte Distanz");

// 2. Entity & Component Tests
const entity = new Entity("TestEntity");
class DummyComponent extends Component {
    constructor() {
        super("Dummy");
        this.updated = false;
    }
    update() {
        this.updated = true;
    }
}

const dummy = new DummyComponent();
entity.addComponent(dummy);

assert(entity.hasComponent("Dummy"), "Entity erkennt hinzugefügte Komponente per Name");
assert(entity.getComponent(DummyComponent) === dummy, "Entity findet Komponente per Klassen-Referenz");
assert(dummy.entity === entity, "Komponente besitzt Referenz auf übergeordnete Entität");

entity.update(16);
assert(dummy.updated === true, "Entity.update leitet Update an Komponenten weiter");

// 3. GameObject Tests
const go = new GameObject("PlayerGo", { position: [100, 200] });
assert(go.hasComponent("Transform"), "GameObject besitzt standardmäßig eine Transform-Komponente");
assert(go.position.x === 100 && go.position.y === 200, "GameObject positioniert sich korrekt über Konstruktor-Optionen");

go.transform.translate(10, -20);
assert(go.position.x === 110 && go.position.y === 180, "Transform.translate verschiebt Position korrekt");

// 4. ComponentProfile Tests
class ArmorComponent extends Component {
    constructor(val = 50) {
        super("Armor");
        this.armor = val;
    }
}

const profile = new ComponentProfile("CombatProfile")
    .withComponent(() => new ArmorComponent(75));

const targetEntity = new Entity("Soldier");
profile.applyTo(targetEntity);

assert(targetEntity.hasComponent("Armor"), "ComponentProfile wendet Komponenten erfolgreich an");
assert(targetEntity.getComponent("Armor").armor === 75, "ComponentProfile initialisiert Komponentenwerte korrekt");

console.log(`\nErgebnis: ${passed} bestanden, ${failed} fehlgeschlagen.`);

if (failed > 0) {
    process.exit(1);
} else {
    console.log("Alle Architektur-Tests für Etappe 1 erfolgreich abgeschlossen!\n");
    process.exit(0);
}