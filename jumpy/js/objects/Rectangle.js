import { ctx } from "../canvas.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

export class Rectangle {
    constructor(options = {}, type) {
        this.pos = options.pos || [0, 0];
        this.size = options.size || [0, 0];
        this.color = options.color || "#181f2a";
        this.type = type || "Rectangle";
        this.originalPos = [...this.pos];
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

    set left(val) {
        this.pos[0] = val;
    }

    set right(val) {
        this.pos[0] = val - this.size[0];
    }

    set top(val) {
        this.pos[1] = val;
    }

    set bottom(val) {
        this.pos[1] = val - this.size[1];
    }

    /**
     * Rendert strukturierte Aperture Testkammer-Wandpaneele.
     */
    draw() {        
        if (!ctx) return;
        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        PortalRenderer.drawChamberTiles(
            this.pos[0] - cameraPos[0],
            this.pos[1] - cameraPos[1],
            this.size[0],
            this.size[1],
            this.color
        );
    }

    overlapsWith(obj, offset = [0, 0]){
        if(this === obj) return false;
        return(
            this.left + offset[0] < obj.right &&
            this.right + offset[0] > obj.left &&
            this.bottom + offset[1] > obj.top &&
            this.top + offset[1] < obj.bottom
        );
    }

    update(){

    }

    reset(){
        this.pos = [...this.originalPos];
    }
}