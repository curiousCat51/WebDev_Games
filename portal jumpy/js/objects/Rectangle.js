import { ctx } from "../canvas.js";

export class Rectangle {
    constructor(options = {}, type) {
        this.pos = options.pos || [0, 0];
        this.size = options.size || [0, 0];
        this.color = options.color || "#470059";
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

    draw() {        
        ctx.fillStyle = this.color;
        ctx.fillRect(this.pos[0] - this.level.cameraPos[0], this.pos[1] - this.level.cameraPos[1], this.size[0], this.size[1]);
    }

    overlapsWith(obj, offset = [0, 0]){
        if(this === obj) return false;
        return(
            this.left + offset[0] < obj.right &&
            this.right + offset[0] > obj.left &&
            this.bottom + offset[1] > obj.top &&
            this.top + offset[1]< obj.bottom
        );
    }

    update(){

    }

    reset(){
        this.pos = [...this.originalPos];
    }
}
