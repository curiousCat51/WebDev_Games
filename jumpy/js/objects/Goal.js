import { Rectangle } from "./Rectangle.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

/**
 * Goal.js
 * Repräsentiert die Aperture Testkammer-Luftschleuse / Ausgang.
 */
export class Goal extends Rectangle {
    constructor(options, type){
        super(options, type || "Goal");
    }

    /**
     * Rendert die futuristische Aperture Panzertür mit Leuchtanzeige.
     */
    draw() {
        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        PortalRenderer.drawExitAirlock(
            this.left - cameraPos[0],
            this.top - cameraPos[1],
            this.size[0],
            this.size[1]
        );
    }
}