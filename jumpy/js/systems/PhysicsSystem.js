import { Vector2 } from "../geometry/Vector2.js";

/**
 * PhysicsSystem.js
 * Verwaltet und integriert physikalische Berechnungen wie Geschwindigkeit,
 * Beschleunigung, Reibung, Schwerkraft und Begrenzungen.
 */
export class PhysicsSystem {
    /**
     * Berechnet die neue Geschwindigkeit und Position für einen Zeitschritt (deltaTime).
     * @param {Object} physicsData
     * @param {number[]} physicsData.pos - Position [x, y]
     * @param {number[]} physicsData.vel - Geschwindigkeit [vx, vy]
     * @param {number} physicsData.acc - Horizontale Beschleunigung
     * @param {number} physicsData.friction - Reibungsfaktor
     * @param {number} physicsData.grav - Gravitationsfaktor
     * @param {number} deltaTime - Vergangene Zeit in Millisekunden
     */
    static integrateLegacy(physicsData, deltaTime) {
        physicsData.vel[0] += physicsData.acc * deltaTime;
        physicsData.vel[0] *= (1 - physicsData.friction);
        physicsData.vel[1] += physicsData.grav * deltaTime;

        physicsData.pos[0] += physicsData.vel[0] * deltaTime;
        physicsData.pos[1] += physicsData.vel[1] * deltaTime;
    }

    /**
     * Integriert Bewegung für Entitäten mit Transform und RigidBody.
     * @param {import('../components/Transform.js').Transform} transform
     * @param {import('../components/RigidBody.js').RigidBody} rigidBody
     * @param {number} deltaTime
     */
    static step(transform, rigidBody, deltaTime) {
        if (!transform || !rigidBody || rigidBody.isKinematic) return;

        // Horizontale Beschleunigung
        rigidBody.velocity.x += rigidBody.acceleration * deltaTime;

        // Reibung
        rigidBody.velocity.x *= (1 - rigidBody.friction);

        // Gravitation
        rigidBody.velocity.y += rigidBody.gravity * deltaTime;

        // Positionsaktualisierung
        transform.position.x += rigidBody.velocity.x * deltaTime;
        transform.position.y += rigidBody.velocity.y * deltaTime;

        rigidBody.onGround = false;
    }

    /**
     * Berechnet den Trampolin-Abprallfaktor.
     * @param {number} currentVelY
     * @param {number} [factor=-0.95]
     * @returns {number}
     */
    static calculateTrampolineBounce(currentVelY, factor = -0.95) {
        return currentVelY * factor;
    }
}