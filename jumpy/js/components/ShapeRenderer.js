import { Component } from "./Component.js";
import { fillCircle } from "../canvas.js";

/**
 * ShapeRenderer.js
 * Komponente für die standardisierte grafische Darstellung von Rechtecken und Kreisen.
 */
export class ShapeRenderer extends Component {
    /**
     * @param {Object} [options={}]
     * @param {string} [options.shapeType="rect"] - "rect" oder "circle"
     * @param {string} [options.color="#ffffff"] - Füllfarbe
     * @param {number[]} [options.size=[40, 40]] - Breite und Höhe bei Rechtecken
     * @param {number} [options.radius=20] - Radius bei Kreisen
     * @param {string|null} [options.strokeColor=null] - Umrandungsfarbe
     * @param {number} [options.lineWidth=1] - Linienstärke
     */
    constructor(options = {}) {
        super("ShapeRenderer");

        this.shapeType = options.shapeType || "rect";
        this.color = options.color || "#ffffff";
        this.size = options.size ? [...options.size] : [40, 40];
        this.radius = options.radius !== undefined ? Number(options.radius) : 20;
        this.strokeColor = options.strokeColor || null;
        this.lineWidth = Number(options.lineWidth) || 1;
    }

    /**
     * Rendert die Form auf dem Canvas unter Einbeziehung des Kamera-Offsets.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number[]} [cameraPos=[0, 0]]
     */
    render(ctx, cameraPos = [0, 0]) {
        if (!ctx || !this.entity || !this.entity.transform) return;

        const posX = this.entity.transform.position.x - cameraPos[0];
        const posY = this.entity.transform.position.y - cameraPos[1];

        if (this.shapeType === "rect") {
            ctx.fillStyle = this.color;
            ctx.fillRect(posX, posY, this.size[0], this.size[1]);

            if (this.strokeColor) {
                ctx.strokeStyle = this.strokeColor;
                ctx.lineWidth = this.lineWidth;
                ctx.strokeRect(posX, posY, this.size[0], this.size[1]);
            }
        } else if (this.shapeType === "circle") {
            fillCircle([posX, posY], this.radius, 0, 2, this.color);

            if (this.strokeColor) {
                ctx.beginPath();
                ctx.arc(posX, posY, this.radius, 0, Math.PI * 2);
                ctx.strokeStyle = this.strokeColor;
                ctx.lineWidth = this.lineWidth;
                ctx.stroke();
            }
        }
    }
}