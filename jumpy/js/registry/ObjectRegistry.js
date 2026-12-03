import { GameObject } from "../entities/GameObject.js";
import { BoxCollider } from "../components/BoxCollider.js";
import { CircleCollider } from "../components/CircleCollider.js";
import { RigidBody } from "../components/RigidBody.js";
import { ShapeRenderer } from "../components/ShapeRenderer.js";

// Legacy-Objekte für 100% nahtlose Interaktion in bestehenden Leveln
import { Rectangle } from "../objects/Rectangle.js";
import { Box } from "../objects/Box.js";
import { Ball } from "../objects/Ball.js";
import { Player } from "../objects/Player.js";
import { Trampoline } from "../objects/Trampoline.js";
import { Goal } from "../objects/Goal.js";

/**
 * ObjectRegistry.js
 * Zentrale Registrierungs- und Fabrikklasse (Registry / Factory) für Spielobjekte.
 * Unterstützt deklarative Objekterstellung für Level-Definitionen.
 */
export class ObjectRegistry {
    constructor() {
        /** @type {Map<string, (options: Object) => Object>} */
        this.factories = new Map();

        this.registerDefaults();
    }

    /**
     * Registriert eine Erzeugungsfunktion für einen Objekttyp.
     * @param {string} type
     * @param {(options: Object) => Object} factory
     */
    register(type, factory) {
        this.factories.set(type, factory);
    }

    /**
     * Prüft, ob ein Objekttyp registriert ist.
     * @param {string} type
     * @returns {boolean}
     */
    has(type) {
        return this.factories.has(type);
    }

    /**
     * Erstellt ein Spielobjekt eines registrierten Typs.
     * @param {string} type
     * @param {Object} [options={}]
     * @returns {Object}
     */
    create(type, options = {}) {
        const factory = this.factories.get(type);
        if (!factory) {
            throw new Error(`Unbekannter Objekttyp in ObjectRegistry: "${type}"`);
        }
        return factory(options);
    }

    /**
     * Registriert die Standard-Objektprofile für Portal Jumpy.
     */
    registerDefaults() {
        this.register("Player", (opts = {}) => new Player(opts));
        this.register("Box", (opts = {}) => new Box(opts));
        this.register("Ball", (opts = {}) => new Ball(opts));
        this.register("Rectangle", (opts = {}) => new Rectangle(opts));
        this.register("Trampoline", (opts = {}) => new Trampoline(opts));
        this.register("Goal", (opts = {}) => new Goal(opts));

        // Rein komponentenbasierte Entitäten für zukünftige Erweiterungen
        this.register("ComponentBox", (opts = {}) => {
            const size = opts.size || [60, 60];
            const go = new GameObject("ComponentBox", { position: opts.pos || [0, 0] });
            go.addComponent(new BoxCollider({ size }));
            go.addComponent(new RigidBody({ velocity: opts.vel || [0, 0], friction: opts.friction || 0 }));
            go.addComponent(new ShapeRenderer({ shapeType: "rect", size, color: opts.color || "orange" }));
            return go;
        });

        this.register("ComponentBall", (opts = {}) => {
            const radius = opts.radius || 20;
            const go = new GameObject("ComponentBall", { position: opts.center || [100, 100] });
            go.addComponent(new CircleCollider({ radius }));
            go.addComponent(new RigidBody({ velocity: opts.vel || [0, 0], friction: 0.01 }));
            go.addComponent(new ShapeRenderer({ shapeType: "circle", radius, color: opts.color || "purple" }));
            return go;
        });
    }
}

export const objectRegistry = new ObjectRegistry();