import { ctx } from "../canvas.js";
import { AABB } from "../geometry/AABB.js";

/**
 * Portal.js
 * Repräsentiert ein Aperture-Portal mit dynamischer Ausrichtung (horizontal oder vertikal).
 */
export class Portal {
    /**
     * @param {Object} options
     * @param {string} options.colorType - "blue" oder "orange"
     */
    constructor(options = {}) {
        this.colorType = options.colorType || "blue";
        this.pos = [0, 0];
        this.orientation = "vertical"; // "vertical" oder "horizontal"
        this.normal = [1, 0]; // Austrittsrichtung
        this.active = false;
        this.pulseTime = 0;

        // Abmessungen für beide Orientierungen
        this.defaultThickness = 16;
        this.defaultLength = 70;

        this.primaryColor = this.colorType === "blue" ? "#00a2ff" : "#ff7b00";
        this.glowColor = this.colorType === "blue" ? "rgba(0, 162, 255, 0.4)" : "rgba(255, 123, 0, 0.4)";
        this.innerColor = "#0d1015";
    }

    get size() {
        if (this.orientation === "horizontal") {
            return [this.defaultLength, this.defaultThickness];
        }
        return [this.defaultThickness, this.defaultLength];
    }

    get left() {
        return this.pos[0];
    }

    get right() {
        return this.pos[0] + this.size[0];
    }

    get top() {
        return this.pos[1];
    }

    get bottom() {
        return this.pos[1] + this.size[1];
    }

    get center() {
        return [
            this.pos[0] + this.size[0] / 2,
            this.pos[1] + this.size[1] / 2
        ];
    }

    getBounds() {
        return new AABB(this.left, this.top, this.right, this.bottom);
    }

    /**
     * Platziert und öffnet das Portal an einer Oberfläche.
     * @param {number} hitX
     * @param {number} hitY
     * @param {number[]} normal - Oberflächennormale
     * @param {"vertical"|"horizontal"} orientation
     */
    openOnSurface(hitX, hitY, normal, orientation) {
        this.orientation = orientation;
        this.normal = [...normal];

        if (this.orientation === "vertical") {
            const posX = normal[0] > 0 ? hitX : (hitX - this.defaultThickness);
            const posY = hitY - (this.defaultLength / 2);
            this.pos = [posX, posY];
        } else {
            const posX = hitX - (this.defaultLength / 2);
            const posY = normal[1] > 0 ? hitY : (hitY - this.defaultThickness);
            this.pos = [posX, posY];
        }

        this.active = true;
    }

    close() {
        this.active = false;
    }

    update(deltaTime) {
        if (!this.active) return;
        this.pulseTime += deltaTime * 0.005;
    }

    draw(cameraPos = [0, 0]) {
        if (!this.active || !ctx) return;

        const screenX = this.center[0] - cameraPos[0];
        const screenY = this.center[1] - cameraPos[1];

        const pulse = Math.sin(this.pulseTime) * 1.5;
        let radiusX, radiusY;

        if (this.orientation === "vertical") {
            radiusX = (this.size[0] / 2) + pulse;
            radiusY = this.size[1] / 2;
        } else {
            radiusX = this.size[0] / 2;
            radiusY = (this.size[1] / 2) + pulse;
        }

        ctx.save();

        ctx.shadowColor = this.primaryColor;
        ctx.shadowBlur = 16;

        // Äußere Ellipse
        ctx.beginPath();
        ctx.ellipse(screenX, screenY, Math.max(2, radiusX), Math.max(2, radiusY), 0, 0, Math.PI * 2);
        ctx.fillStyle = this.innerColor;
        ctx.fill();

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = this.primaryColor;
        ctx.stroke();

        // Innerer Portalwirbel
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.ellipse(screenX, screenY, Math.max(1, radiusX * 0.55), Math.max(1, radiusY * 0.55), 0, 0, Math.PI * 2);
        ctx.fillStyle = this.glowColor;
        ctx.fill();

        ctx.restore();
    }
}