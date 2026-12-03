import { Portal } from "../objects/Portal.js";
import { PortalProjectile } from "../objects/PortalProjectile.js";
import { AABB } from "../geometry/AABB.js";

/**
 * PortalSystem.js
 * Verwaltet Portale, Projektilflug und physikalische Teleportation mit Impulstransformation.
 */
export class PortalSystem {
    /**
     * @param {import('../Level.js').Level} level
     */
    constructor(level) {
        this.level = level;

        this.bluePortal = new Portal({ colorType: "blue" });
        this.orangePortal = new Portal({ colorType: "orange" });

        /** @type {PortalProjectile[]} */
        this.projectiles = [];

        /** @type {WeakMap<Object, number>} */
        this.teleportCooldowns = new WeakMap();
        this.cooldownDuration = 350;
    }

    get areBothActive() {
        return this.bluePortal.active && this.orangePortal.active;
    }

    /**
     * Feuert ein Portal-Projektil aus der Spielerposition in dessen Blickrichtung ab.
     * @param {"blue"|"orange"} colorType
     * @param {import('../objects/Player.js').Player} player
     */
    shootPortal(colorType, player) {
        if (!player) return;

        const startX = player.left + player.size[0] / 2;
        const startY = player.top + player.size[1] / 2;
        const direction = player.aimDirection || [1, 0];

        const projectile = new PortalProjectile({
            startPos: [startX, startY],
            direction: direction,
            colorType: colorType
        });

        this.projectiles.push(projectile);
    }

    /**
     * Aktualisiert Projektile, Portale und Teleportation.
     * @param {number} deltaTime
     */
    update(deltaTime) {
        this.bluePortal.update(deltaTime);
        this.orangePortal.update(deltaTime);

        // 1. Projektile aktualisieren und Kollisionen prüfen
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            const hitResult = p.update(deltaTime, this.level);

            if (hitResult) {
                // Portal an der Aufpralloberfläche platzieren
                if (p.colorType === "blue") {
                    this.bluePortal.openOnSurface(
                        hitResult.hitX,
                        hitResult.hitY,
                        hitResult.normal,
                        hitResult.orientation
                    );
                } else {
                    this.orangePortal.openOnSurface(
                        hitResult.hitX,
                        hitResult.hitY,
                        hitResult.normal,
                        hitResult.orientation
                    );
                }
                this.projectiles.splice(i, 1);
            } else if (!p.active) {
                this.projectiles.splice(i, 1);
            }
        }

        // 2. Teleportation prüfen, wenn beide Portale offen sind
        if (!this.areBothActive) return;

        const teleportCandidates = [
            ...(this.level.objectsOfType.Player || []),
            ...(this.level.objectsOfType.Box || []),
            ...(this.level.objectsOfType.Ball || [])
        ];

        teleportCandidates.forEach(obj => this.processTeleport(obj, deltaTime));
    }

    /**
     * @param {Object} obj
     * @param {number} deltaTime
     */
    processTeleport(obj, deltaTime) {
        const currentCooldown = this.teleportCooldowns.get(obj) || 0;
        if (currentCooldown > 0) {
            this.teleportCooldowns.set(obj, Math.max(0, currentCooldown - deltaTime));
            return;
        }

        const objBounds = new AABB(obj.left, obj.top, obj.right, obj.bottom);

        // Blau -> Orange
        if (this.bluePortal.getBounds().overlaps(objBounds)) {
            this.teleportObject(obj, this.bluePortal, this.orangePortal);
            this.teleportCooldowns.set(obj, this.cooldownDuration);
            return;
        }

        // Orange -> Blau
        if (this.orangePortal.getBounds().overlaps(objBounds)) {
            this.teleportObject(obj, this.orangePortal, this.bluePortal);
            this.teleportCooldowns.set(obj, this.cooldownDuration);
        }
    }

    /**
     * Teleportiert ein Objekt und transformiert den Geschwindigkeitsvektor
     * anhand der Austrittsnormalen (Impulserhaltung).
     * @param {Object} obj
     * @param {Portal} fromPortal
     * @param {Portal} toPortal
     */
    teleportObject(obj, fromPortal, toPortal) {
        // Berechne Gesamtschwung (Speed) des hereinkommenden Objekts
        const vx = (obj.vel && obj.vel[0]) || 0;
        const vy = (obj.vel && obj.vel[1]) || 0;
        const inSpeed = Math.sqrt(vx * vx + vy * vy);
        const exitSpeed = Math.max(0.65, inSpeed);

        // Position leicht vor das Portal in Normalenrichtung versetzen
        const offsetDist = 20;
        const exitCenterX = toPortal.center[0] + toPortal.normal[0] * offsetDist;
        const exitCenterY = toPortal.center[1] + toPortal.normal[1] * offsetDist;

        if (obj.center && Array.isArray(obj.center)) {
            obj.center[0] = exitCenterX;
            obj.center[1] = exitCenterY;
        } else if (obj.pos && Array.isArray(obj.pos)) {
            const halfW = (obj.size ? obj.size[0] / 2 : 20);
            const halfH = (obj.size ? obj.size[1] / 2 : 20);
            obj.pos[0] = exitCenterX - halfW;
            obj.pos[1] = exitCenterY - halfH;
        }

        // Austrittsgeschwindigkeit entlang der Normalen des Ausgangsportals ausrichten
        if (obj.vel && Array.isArray(obj.vel)) {
            obj.vel[0] = toPortal.normal[0] * exitSpeed;
            obj.vel[1] = toPortal.normal[1] * exitSpeed;
        }
    }

    /**
     * Zeichnet Portale und fliegende Projektile.
     * @param {number[]} cameraPos
     */
    draw(cameraPos) {
        this.bluePortal.draw(cameraPos);
        this.orangePortal.draw(cameraPos);
        this.projectiles.forEach(p => p.draw(cameraPos));
    }

    reset() {
        this.bluePortal.close();
        this.orangePortal.close();
        this.projectiles = [];
    }
}