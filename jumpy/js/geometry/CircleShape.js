import { Vector2 } from "./Vector2.js";
import { AABB } from "./AABB.js";

/**
 * CircleShape.js
 * Repräsentiert eine echte Kreis-Geometrie für runde Spielobjekte und Collider.
 */
export class CircleShape {
    /**
     * @param {number} [centerX=0]
     * @param {number} [centerY=0]
     * @param {number} [radius=0]
     */
    constructor(centerX = 0, centerY = 0, radius = 0) {
        this.center = new Vector2(centerX, centerY);
        this.radius = Math.max(0, Number(radius) || 0);
    }

    /**
     * Linke Kante der Kreisbegrenzung
     * @returns {number}
     */
    get left() {
        return this.center.x - this.radius;
    }

    /**
     * Rechte Kante der Kreisbegrenzung
     * @returns {number}
     */
    get right() {
        return this.center.x + this.radius;
    }

    /**
     * Obere Kante der Kreisbegrenzung
     * @returns {number}
     */
    get top() {
        return this.center.y - this.radius;
    }

    /**
     * Untere Kante der Kreisbegrenzung
     * @returns {number}
     */
    get bottom() {
        return this.center.y + this.radius;
    }

    /**
     * Durchmesser des Kreises
     * @returns {number}
     */
    get diameter() {
        return this.radius * 2;
    }

    /**
     * Gibt die Bounding Box (AABB) des Kreises zurück.
     * @returns {AABB}
     */
    getBounds() {
        return new AABB(this.left, this.top, this.right, this.bottom);
    }

    /**
     * Prüft, ob der Kreis mit einer AABB überlappt (echte Kreis-vs-AABB-Kollision).
     * @param {AABB} aabb
     * @param {number[]|Vector2} [offset=[0, 0]]
     * @returns {boolean}
     */
    overlapsAABB(aabb, offset = [0, 0]) {
        const ox = offset instanceof Vector2 ? offset.x : (offset[0] || 0);
        const oy = offset instanceof Vector2 ? offset.y : (offset[1] || 0);

        const circleX = this.center.x + ox;
        const circleY = this.center.y + oy;

        // Finde den am nächsten liegenden Punkt auf dem Rechteck
        const closestX = Math.max(aabb.left, Math.min(circleX, aabb.right));
        const closestY = Math.max(aabb.top, Math.min(circleY, aabb.bottom));

        // Abstand zwischen Kreiszentrum und dem nächsten Punkt
        const dx = circleX - closestX;
        const dy = circleY - closestY;

        return (dx * dx + dy * dy) < (this.radius * this.radius);
    }

    /**
     * Prüft, ob der Kreis mit einem anderen Kreis überlappt.
     * @param {CircleShape} other
     * @param {number[]|Vector2} [offset=[0, 0]]
     * @returns {boolean}
     */
    overlapsCircle(other, offset = [0, 0]) {
        const ox = offset instanceof Vector2 ? offset.x : (offset[0] || 0);
        const oy = offset instanceof Vector2 ? offset.y : (offset[1] || 0);

        const dx = (this.center.x + ox) - other.center.x;
        const dy = (this.center.y + oy) - other.center.y;
        const radiusSum = this.radius + other.radius;

        return (dx * dx + dy * dy) < (radiusSum * radiusSum);
    }

    /**
     * Prüft, ob ein Punkt im Kreis liegt.
     * @param {Vector2|number[]} point
     * @returns {boolean}
     */
    contains(point) {
        const px = point instanceof Vector2 ? point.x : point[0];
        const py = point instanceof Vector2 ? point.y : point[1];

        const dx = px - this.center.x;
        const dy = py - this.center.y;
        return (dx * dx + dy * dy) <= (this.radius * this.radius);
    }

    /**
     * Erstellt eine Kopie dieser Kreisform.
     * @returns {CircleShape}
     */
    clone() {
        return new CircleShape(this.center.x, this.center.y, this.radius);
    }
}