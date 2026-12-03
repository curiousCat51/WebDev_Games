import { Component } from "./Component.js";
import { Vector2 } from "../geometry/Vector2.js";

/**
 * Transform.js
 * Verwaltet Position, Skalierung und Rotation eines Spielobjekts im Raum.
 */
export class Transform extends Component {
    /**
     * @param {Object} options
     * @param {Vector2|number[]} [options.position]
     * @param {Vector2|number[]} [options.scale]
     * @param {number} [options.rotation]
     */
    constructor(options = {}) {
        super("Transform");

        this.position = options.position instanceof Vector2
            ? options.position
            : (Array.isArray(options.position) ? Vector2.fromArray(options.position) : new Vector2(0, 0));

        this.scale = options.scale instanceof Vector2
            ? options.scale
            : (Array.isArray(options.scale) ? Vector2.fromArray(options.scale) : new Vector2(1, 1));

        this.rotation = options.rotation || 0;
    }

    /**
     * Verschiebt die Position um das angegebene Offset.
     * @param {number|Vector2} dx
     * @param {number} [dy=0]
     */
    translate(dx, dy = 0) {
        if (dx instanceof Vector2) {
            this.position.add(dx);
        } else {
            this.position.x += dx;
            this.position.y += dy;
        }
    }

    /**
     * Rotiert das Objekt um einen Winkel im Bogenmaß.
     * @param {number} angle
     */
    rotate(angle) {
        this.rotation += angle;
    }

    /**
     * Setzt die Position direkt.
     * @param {number} x
     * @param {number} y
     */
    setPosition(x, y) {
        this.position.set(x, y);
    }
}