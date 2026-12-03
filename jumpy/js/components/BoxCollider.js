import { Collider } from "./Collider.js";
import { Vector2 } from "../geometry/Vector2.js";
import { AABB } from "../geometry/AABB.js";

/**
 * BoxCollider.js
 * Rechteckige Kollisionskomponente für Kisten, Plattformen und Wände.
 */
export class BoxCollider extends Collider {
    /**
     * @param {Object} [options={}]
     * @param {Vector2|number[]} [options.size=[0, 0]] - Breite und Höhe der Box
     * @param {Vector2|number[]} [options.offset=[0, 0]]
     * @param {boolean} [options.isTrigger=false]
     */
    constructor(options = {}) {
        super("BoxCollider", options);

        this.size = options.size instanceof Vector2
            ? options.size
            : (Array.isArray(options.size) ? Vector2.fromArray(options.size) : new Vector2(0, 0));
    }

    /**
     * Gibt die Bounding Box unter Berücksichtigung von Weltposition und Größe zurück.
     * @returns {AABB}
     */
    getBounds() {
        const pos = this.worldPosition;
        return new AABB(pos.x, pos.y, pos.x + this.size.x, pos.y + this.size.y);
    }

    get left() {
        return this.getBounds().left;
    }

    get right() {
        return this.getBounds().right;
    }

    get top() {
        return this.getBounds().top;
    }

    get bottom() {
        return this.getBounds().bottom;
    }
}