import { ctx } from "../canvas.js";
import { AABB } from "../geometry/AABB.js";

/**
 * PortalProjectile.js
 * Repräsentiert ein schnelles Energieprojektil der Portal Gun.
 */
export class PortalProjectile {
    /**
     * @param {Object} options
     * @param {number[]} options.startPos - Startposition [x, y]
     * @param {number[]} options.direction - Richtungsvektor [dx, dy]
     * @param {string} options.colorType - "blue" oder "orange"
     */
    constructor(options = {}) {
        this.pos = options.startPos ? [...options.startPos] : [0, 0];
        this.colorType = options.colorType || "blue";
        this.speed = 1.35; // Pixel pro Millisekunde

        // Richtung normalisieren
        const dirX = options.direction ? options.direction[0] : 1;
        const dirY = options.direction ? options.direction[1] : 0;
        const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;

        this.vel = [
            (dirX / len) * this.speed,
            (dirY / len) * this.speed
        ];

        this.radius = 6;
        this.active = true;
        this.color = this.colorType === "blue" ? "#00a2ff" : "#ff7b00";
        this.trail = [];
        this.maxTrailLength = 6;
    }

    /**
     * Aktualisiert Position und prüft Kollision mit Oberflächen.
     * @param {number} deltaTime
     * @param {import('../Level.js').Level} level
     * @returns {Object|null} Kollisionsdaten oder null
     */
    update(deltaTime, level) {
        if (!this.active) return null;

        // Schweif-Positionen speichern
        this.trail.unshift([...this.pos]);
        if (this.trail.length > this.maxTrailLength) {
            this.trail.pop();
        }

        const prevX = this.pos[0];
        const prevY = this.pos[1];

        this.pos[0] += this.vel[0] * deltaTime;
        this.pos[1] += this.vel[1] * deltaTime;

        // 1. Kollision mit Levelgrenzen prüfen
        if (this.pos[0] <= 0) {
            this.active = false;
            return { hitX: 0, hitY: this.pos[1], normal: [1, 0], orientation: "vertical" };
        }
        if (this.pos[0] >= level.size[0]) {
            this.active = false;
            return { hitX: level.size[0], hitY: this.pos[1], normal: [-1, 0], orientation: "vertical" };
        }
        if (this.pos[1] <= 0) {
            this.active = false;
            return { hitX: this.pos[0], hitY: 0, normal: [0, 1], orientation: "horizontal" };
        }
        if (this.pos[1] >= level.size[1]) {
            this.active = false;
            return { hitX: this.pos[0], hitY: level.size[1], normal: [0, -1], orientation: "horizontal" };
        }

        // 2. Kollision mit festen Hindernissen (Plattformen / Rechtecke) prüfen
        const solidObjects = level.objectsOfType.Rectangle || [];
        for (const rect of solidObjects) {
            // Projektil-Bounding Box
            const projBounds = new AABB(
                this.pos[0] - this.radius,
                this.pos[1] - this.radius,
                this.pos[0] + this.radius,
                this.pos[1] + this.radius
            );

            const rectBounds = new AABB(rect.left, rect.top, rect.right, rect.bottom);

            if (projBounds.overlaps(rectBounds)) {
                this.active = false;

                // Ermittlung der getroffenen Oberfläche (Kollisionsnormale)
                // Anhand der Flugrichtung und vorherigen Position
                const fromLeft = prevX <= rect.left && this.vel[0] > 0;
                const fromRight = prevX >= rect.right && this.vel[0] < 0;
                const fromAbove = prevY <= rect.top && this.vel[1] > 0;
                const fromBelow = prevY >= rect.bottom && this.vel[1] < 0;

                if (fromAbove) {
                    return { hitX: this.pos[0], hitY: rect.top, normal: [0, -1], orientation: "horizontal" };
                } else if (fromBelow) {
                    return { hitX: this.pos[0], hitY: rect.bottom, normal: [0, 1], orientation: "horizontal" };
                } else if (fromLeft) {
                    return { hitX: rect.left, hitY: this.pos[1], normal: [-1, 0], orientation: "vertical" };
                } else if (fromRight) {
                    return { hitX: rect.right, hitY: this.pos[1], normal: [1, 0], orientation: "vertical" };
                }

                // Fallback: dominante Bewegungsachse
                if (Math.abs(this.vel[0]) > Math.abs(this.vel[1])) {
                    const normalX = this.vel[0] > 0 ? -1 : 1;
                    return { hitX: this.pos[0], hitY: this.pos[1], normal: [normalX, 0], orientation: "vertical" };
                } else {
                    const normalY = this.vel[1] > 0 ? -1 : 1;
                    return { hitX: this.pos[0], hitY: this.pos[1], normal: [0, normalY], orientation: "horizontal" };
                }
            }
        }

        return null;
    }

    /**
     * Zeichnet das Projektil und seinen Energieschweif.
     * @param {number[]} cameraPos
     */
    draw(cameraPos = [0, 0]) {
        if (!this.active || !ctx) return;

        const screenX = this.pos[0] - cameraPos[0];
        const screenY = this.pos[1] - cameraPos[1];

        ctx.save();

        // 1. Schweif zeichnen
        for (let i = 0; i < this.trail.length; i++) {
            const point = this.trail[i];
            const alpha = (1 - (i / this.trail.length)) * 0.45;
            const r = this.radius * (1 - (i / this.trail.length) * 0.5);

            ctx.beginPath();
            ctx.arc(point[0] - cameraPos[0], point[1] - cameraPos[1], r, 0, Math.PI * 2);
            ctx.fillStyle = this.colorType === "blue" ? `rgba(0, 162, 255, ${alpha})` : `rgba(255, 123, 0, ${alpha})`;
            ctx.fill();
        }

        // 2. Projektilkopf mit starkem Leuchten
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(screenX, screenY, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = this.color;
        ctx.stroke();

        ctx.restore();
    }
}