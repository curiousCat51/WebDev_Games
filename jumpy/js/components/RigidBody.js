import { Component } from "./Component.js";
import { Vector2 } from "../geometry/Vector2.js";

/**
 * RigidBody.js
 * Komponente für physikalisches Verhalten (Bewegung, Gravitation, Reibung und Kräfte).
 */
export class RigidBody extends Component {
    /**
     * @param {Object} [options={}]
     * @param {Vector2|number[]} [options.velocity=[0, 0]] - Initiale Geschwindigkeit
     * @param {number} [options.gravity=0.005] - Gravitationskonstante pro Millisekunde
     * @param {number} [options.friction=0] - Reibungskoeffizient (0 = keine Reibung)
     * @param {number} [options.acceleration=0] - Horizontale Beschleunigung
     * @param {number} [options.mass=1] - Masse des Objekts
     * @param {number} [options.bounciness=0] - Elastizitätsfaktor (0 = unelastisch)
     * @param {boolean} [options.isKinematic=false] - Wenn true, ignoriert der Body Gravitation
     */
    constructor(options = {}) {
        super("RigidBody");

        this.velocity = options.velocity instanceof Vector2
            ? options.velocity
            : (Array.isArray(options.velocity) ? Vector2.fromArray(options.velocity) : new Vector2(0, 0));

        this.gravity = options.gravity !== undefined ? Number(options.gravity) : 0.005;
        this.friction = options.friction !== undefined ? Number(options.friction) : 0;
        this.acceleration = Number(options.acceleration) || 0;
        this.mass = Math.max(0.001, Number(options.mass) || 1);
        this.bounciness = Number(options.bounciness) || 0;
        this.isKinematic = Boolean(options.isKinematic);

        this.onGround = false;
        this.originalVelocity = this.velocity.clone();
    }

    /**
     * Wendet eine einmalige Kraft/Impuls an.
     * @param {Vector2|number[]} force
     */
    applyImpulse(force) {
        const fx = force instanceof Vector2 ? force.x : force[0];
        const fy = force instanceof Vector2 ? force.y : force[1];
        this.velocity.x += fx / this.mass;
        this.velocity.y += fy / this.mass;
    }

    /**
     * Setzt die Geschwindigkeit auf ihren Ursprungswert zurück.
     */
    reset() {
        this.velocity.copy(this.originalVelocity);
        this.acceleration = 0;
        this.onGround = false;
    }
}