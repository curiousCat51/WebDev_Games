import { AABB } from "../geometry/AABB.js";

/**
 * CollisionSystem.js
 * Kapselt die zentrale Kollisionslogik, Richtungsauflösungen und Abstandsermittlungen.
 * Dient als zentrale Berechnungsstelle, um duplizierten Code aus Box und Ball zu vereinen.
 */
export class CollisionSystem {
    /**
     * Überprüft, aus welcher Richtung eine Kollision zwischen bewegtem Objekt und Zielobjekt stattfindet.
     * Bildet die exakte 4-Seiten-Kollisionslogik von Box und Ball nach.
     *
     * @param {AABB} prevBounds - Bounds des Objekts im vorherigen Frame
     * @param {AABB} currentBounds - Bounds des Objekts im aktuellen Frame
     * @param {AABB} targetBounds - Bounds des Kollisionspartners
     * @returns {Object} Directional Collision Tester
     */
    static checkSides(prevBounds, currentBounds, targetBounds) {
        const isOverlapping = currentBounds.overlaps(targetBounds);

        return {
            fromAbove: () => prevBounds.bottom <= targetBounds.top && isOverlapping,
            fromBelow: () => prevBounds.top >= targetBounds.bottom && isOverlapping,
            fromLeft:  () => prevBounds.right <= targetBounds.left && isOverlapping,
            fromRight: () => prevBounds.left >= targetBounds.right && isOverlapping
        };
    }

    /**
     * Berechnet den minimalen horizontalen Abstand zu einem Hindernis auf der rechten Seite.
     * @param {AABB} selfBounds
     * @param {AABB[]} obstacleBoundsList
     * @param {number} maxLevelWidth
     * @returns {number}
     */
    static getDistanceToRight(selfBounds, obstacleBoundsList, maxLevelWidth) {
        let distance = maxLevelWidth - selfBounds.right;

        for (const obstacle of obstacleBoundsList) {
            if (
                selfBounds.right <= obstacle.left &&
                selfBounds.bottom > obstacle.top &&
                selfBounds.top < obstacle.bottom
            ) {
                distance = Math.min(distance, obstacle.left - selfBounds.right);
            }
        }

        return distance;
    }

    /**
     * Berechnet den minimalen horizontalen Abstand zu einem Hindernis auf der linken Seite.
     * @param {AABB} selfBounds
     * @param {AABB[]} obstacleBoundsList
     * @returns {number}
     */
    static getDistanceToLeft(selfBounds, obstacleBoundsList) {
        let distance = selfBounds.left;

        for (const obstacle of obstacleBoundsList) {
            if (
                selfBounds.left >= obstacle.right &&
                selfBounds.bottom > obstacle.top &&
                selfBounds.top < obstacle.bottom
            ) {
                distance = Math.min(distance, selfBounds.left - obstacle.right);
            }
        }

        return distance;
    }

    /**
     * Prüft, ob ein Objekt mit einem Offset verschoben werden kann, ohne mit Hindernissen zu kollidieren.
     * @param {AABB} selfBounds
     * @param {number[]} offset
     * @param {AABB[]} obstacleBoundsList
     * @param {number} levelWidth
     * @param {number} levelHeight
     * @returns {boolean}
     */
    static canMoveBy(selfBounds, offset, obstacleBoundsList, levelWidth, levelHeight) {
        const newLeft = selfBounds.left + offset[0];
        const newRight = selfBounds.right + offset[0];
        const newTop = selfBounds.top + offset[1];
        const newBottom = selfBounds.bottom + offset[1];

        // Prüfung auf Levelgrenzen
        if (newLeft < 0 || newRight > levelWidth || newTop < 0 || newBottom > levelHeight) {
            return false;
        }

        // Prüfung auf Hindernisüberlappungen
        return obstacleBoundsList.every(obstacle => !selfBounds.overlaps(obstacle, offset));
    }
}