import { Component } from "./Component.js";
import { Vector2 } from "../geometry/Vector2.js";
import { AABB } from "../geometry/AABB.js";

/**
 * Collider.js
 * Abstrakte Basisklasse für Kollisions-Komponenten.
 */
export class Collider extends Component {
    /**
     * @param {string} [name="Collider"]
     * @param {Object} [options={}]
     * @param {Vector2|number[]} [options.offset]
     * @param {boolean} [options.isTrigger=false]
     */
    constructor(name = "Collider", options = {}) {
        super(name);

        this.offset = options.offset instanceof Vector2
            ? options.offset
            : (Array.isArray(options.offset) ? Vector2.fromArray(options.offset) : new Vector2(0, 0));

        this.isTrigger = Boolean(options.isTrigger);
    }

    /**
     * Liefert die absolute Position (Entity-Transform + Offset).
     * @returns {Vector2}
     */
    get worldPosition() {
        if (this.entity && this.entity.transform) {
            return new Vector2(
                this.entity.transform.position.x + this.offset.x,
                this.entity.transform.position.y + this.offset.y
            );
        }
        return this.offset.clone();
    }

    /**
     * Gibt die umschließende Bounding Box (AABB) zurück.
     * Muss von Unterklassen implementiert werden.
     * @returns {AABB}
     */
    getBounds() {
        const pos = this.worldPosition;
        return new AABB(pos.x, pos.y, pos.x, pos.y);
    }

    /**
     * Prüft Überlappung mit einem anderen Collider.
     * @param {Collider} other
     * @param {number[]|Vector2} [offset=[0, 0]]
     * @returns {boolean}
     */
    overlaps(other, offset = [0, 0]) {
        if (!other || this === other) return false;
        return this.getBounds().overlaps(other.getBounds(), offset);
    }
}