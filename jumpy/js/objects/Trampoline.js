import { Rectangle } from "./Rectangle.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

/**
 * Trampoline.js
 * Repräsentiert die Aperture Aerial Faith Plate (Katapultrampe).
 */
export class Trampoline extends Rectangle {
    constructor(options, type){
        super(options, type || "Trampoline");
    }

    /**
     * Rendert die kinetische Faith Plate mit Pneumatikzylindern und Leuchtpfeilen.
     */
    draw() {
        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        PortalRenderer.drawFaithPlate(
            this.left - cameraPos[0],
            this.top - cameraPos[1],
            this.size[0],
            this.size[1]
        );
    }
}