import { Vector2 } from "./Vector2.js";

/**
 * AABB.js
 * Repräsentiert eine achsenparallele Bounding Box (Axis-Aligned Bounding Box).
 * Bietet exakte Kantenabfragen und Überlappungsprüfungen.
 */
export class AABB {
    /**
     * @param {number} [minX=0]
     * @param {number} [minY=0]
     * @param {number} [maxX=0]
     * @param {number} [maxY=0]
     */
    constructor(minX = 0, minY = 0, maxX = 0, maxY = 0) {
        this.min = new Vector2(minX, minY);
        this.max = new Vector2(maxX, maxY);
    }

    /**
     * Linke Kante (X-Minimum)
     * @returns {number}
     */
    get left() {
        return this.min.x;
    }

    /**
     * Rechte Kante (X-Maximum)
     * @returns {number}
     */
    get right() {
        return this.max.x;
    }

    /**
     * Obere Kante (Y-Minimum im Canvas-Koordinatensystem)
     * @returns {number}
     */
    get top() {
        return this.min.y;
    }

    /**
     * Untere Kante (Y-Maximum im Canvas-Koordinatensystem)
     * @returns {number}
     */
    get bottom() {
        return this.max.y;
    }

    /**
     * Breite der Box
     * @returns {number}
     */
    get width() {
        return Math.max(0, this.max.x - this.min.x);
    }

    /**
     * Höhe der Box
     * @returns {number}
     */
    get height() {
        return Math.max(0, this.max.y - this.min.y);
    }

    /**
     * Mittelpunkt der Box
     * @returns {Vector2}
     */
    get center() {
        return new Vector2(
            this.min.x + this.width / 2,
            this.min.y + this.height / 2
        );
    }

    /**
     * Setzt die Box anhand von Position (oben-links) und Größe.
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @returns {AABB} this
     */
    setFromPositionSize(x, y, width, height) {
        this.min.set(x, y);
        this.max.set(x + width, y + height);
        return this;
    }

    /**
     * Setzt die Box anhand eines Mittelpunkts und der halben Ausdehnung.
     * @param {number} centerX
     * @param {number} centerY
     * @param {number} width
     * @param {number} height
     * @returns {AABB} this
     */
    setFromCenterSize(centerX, centerY, width, height) {
        const halfW = width / 2;
        const halfH = height / 2;
        this.min.set(centerX - halfW, centerY - halfH);
        this.max.set(centerX + halfW, centerY + halfH);
        return this;
    }

    /**
     * Prüft, ob diese AABB mit einer anderen AABB überlappt (inkl. optionalem Offset).
     * Entspricht exakt der Überlappungslogik des bestehenden Spiels.
     * @param {AABB} other
     * @param {number[]|Vector2} [offset=[0, 0]]
     * @returns {boolean}
     */
    overlaps(other, offset = [0, 0]) {
        const ox = offset instanceof Vector2 ? offset.x : (offset[0] || 0);
        const oy = offset instanceof Vector2 ? offset.y : (offset[1] || 0);

        return (
            this.left + ox < other.right &&
            this.right + ox > other.left &&
            this.bottom + oy > other.top &&
            this.top + oy < other.bottom
        );
    }

    /**
     * Prüft, ob ein Punkt innerhalb der Box liegt.
     * @param {Vector2|number[]} point
     * @returns {boolean}
     */
    contains(point) {
        const px = point instanceof Vector2 ? point.x : point[0];
        const py = point instanceof Vector2 ? point.y : point[1];

        return px >= this.min.x && px <= this.max.x && py >= this.min.y && py <= this.max.y;
    }

    /**
     * Erstellt eine Kopie dieser AABB.
     * @returns {AABB}
     */
    clone() {
        return new AABB(this.min.x, this.min.y, this.max.x, this.max.y);
    }
}