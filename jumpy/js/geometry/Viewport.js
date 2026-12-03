import { Vector2 } from "./Vector2.js";
import { AABB } from "./AABB.js";

/**
 * Viewport.js
 * Kapselt die Kamera und trennt Weltkoordinaten sauber von Bildschirmkoordinaten.
 */
export class Viewport {
    /**
     * @param {number} [cameraX=0]
     * @param {number} [cameraY=0]
     * @param {number} [width=480]
     * @param {number} [height=680]
     */
    constructor(cameraX = 0, cameraY = 0, width = 480, height = 680) {
        this.cameraPos = new Vector2(cameraX, cameraY);
        this.size = new Vector2(width, height);
    }

    /**
     * Konvertiert eine Weltposition in Bildschirm-/Canvas-Koordinaten.
     * @param {Vector2|number[]} worldPos
     * @returns {Vector2}
     */
    worldToScreen(worldPos) {
        const wx = worldPos instanceof Vector2 ? worldPos.x : worldPos[0];
        const wy = worldPos instanceof Vector2 ? worldPos.y : worldPos[1];
        return new Vector2(wx - this.cameraPos.x, wy - this.cameraPos.y);
    }

    /**
     * Konvertiert eine Bildschirmposition zurück in Weltkoordinaten.
     * @param {Vector2|number[]} screenPos
     * @returns {Vector2}
     */
    screenToWorld(screenPos) {
        const sx = screenPos instanceof Vector2 ? screenPos.x : screenPos[0];
        const sy = screenPos instanceof Vector2 ? screenPos.y : screenPos[1];
        return new Vector2(sx + this.cameraPos.x, sy + this.cameraPos.y);
    }

    /**
     * Gibt den aktuellen Sichtbereich als AABB in Weltkoordinaten zurück.
     * @returns {AABB}
     */
    getVisibleBounds() {
        return new AABB(
            this.cameraPos.x,
            this.cameraPos.y,
            this.cameraPos.x + this.size.x,
            this.cameraPos.y + this.size.y
        );
    }

    /**
     * Prüft, ob eine AABB im aktuellen Sichtfenster sichtbar ist.
     * @param {AABB} aabb
     * @returns {boolean}
     */
    isAABBVisible(aabb) {
        return this.getVisibleBounds().overlaps(aabb);
    }

    /**
     * Begrenzt die Kamera innerhalb der Levelgrenzen (entspricht Level.updateCamera).
     * @param {number} levelWidth
     * @param {number} levelHeight
     * @param {number} targetX - z. B. Fokuspunkt X (Spieler)
     * @param {number} targetY - z. B. Fokuspunkt Y (Spieler)
     */
    follow(levelWidth, levelHeight, targetX, targetY) {
        const maxCamX = Math.max(0, levelWidth - this.size.x);
        const maxCamY = Math.max(0, levelHeight - this.size.y);

        this.cameraPos.x = Math.max(0, Math.min(maxCamX, targetX - this.size.x / 2));
        this.cameraPos.y = Math.max(0, Math.min(maxCamY, targetY - this.size.y / 2));
    }
}