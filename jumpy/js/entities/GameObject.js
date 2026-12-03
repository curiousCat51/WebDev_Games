import { Entity } from "./Entity.js";
import { Transform } from "../components/Transform.js";

/**
 * GameObject.js
 * Spezialisierte Entität für sichtbare oder physische Objekte in der Welt.
 * Besitzt standardmäßig immer eine Transform-Komponente.
 */
export class GameObject extends Entity {
    /**
     * @param {string} [name="GameObject"]
     * @param {Object} [options={}]
     */
    constructor(name = "GameObject", options = {}) {
        super(name);

        // Jedes GameObject hat standardmäßig eine Transform-Komponente
        this.transform = new Transform(options);
        this.addComponent(this.transform);

        /** @type {any} Optionale Referenz auf das aktive Level */
        this.level = null;
    }

    /**
     * Shortcut für die Position
     * @returns {import('../geometry/Vector2.js').Vector2}
     */
    get position() {
        return this.transform.position;
    }
}