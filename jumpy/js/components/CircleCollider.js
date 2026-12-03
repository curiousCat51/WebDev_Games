import { Collider } from "./Collider.js";
import { Vector2 } from "../geometry/Vector2.js";
import { CircleShape } from "../geometry/CircleShape.js";
import { AABB } from "../geometry/AABB.js";

/**
 * CircleCollider.js
 * Runder Collider für Bälle, Projektile und kreisförmige Trigger.
 */
export class CircleCollider extends Collider {
    /**
     * @param {Object} [options={}]
     * @param {number} [options.radius=0] - Radius des Kreises
     * @param {Vector2|number[]} [options.offset=[0, 0]]
     * @param {boolean} [options.isTrigger=false]
     */
    constructor(options = {}) {
        super("CircleCollider", options);
        this.radius = Math.max(0, Number(options.radius) || 0);
    }

    /**
     * Gibt die geometrische Kreisform in Weltkoordinaten zurück.
     * @returns {CircleShape}
     */
    getShape() {
        const pos = this.worldPosition;
        return new CircleShape(pos.x, pos.y, this.radius);
    }

    /**
     * Gibt die Bounding Box (AABB) des Kreises zurück.
     * @returns {AABB}
     */
    getBounds() {
        return this.getShape().getBounds();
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