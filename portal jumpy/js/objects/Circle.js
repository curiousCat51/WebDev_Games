import { canvas, fillCircle } from "../canvas.js";

export class Circle {
    constructor(options = {}, type){
        this.center = options.center ||[0, 0];
        this.radius = options.radius || 0;
        this.diameter = this.radius * 2;
        this.color = options.color;
        this.type = type || "Circle";
        this.originalCenter = [...this.center];
    }

    get left(){
        return this.center[0] - this.radius;
    }

    get right(){
        return this.center[0] + this.radius;
    }

    get top(){
        return this.center[1] - this.radius;
    }

    get bottom(){
        return this.center[1] + this.radius;
    }

    set left(val){
        this.center[0] = val;
    }

    set right(val){
        this.center[0] = val - this.radius;
    }

    set top(val){
        this.center[1] = val;
    }

    set bottom(val){
        this.center[1] = val - this.radius;
    }

    
    draw(){
        const screenCenter = [
            this.center[0] - this.level.cameraPos[0],
            this.center[1] - this.level.cameraPos[1]
        ];

        fillCircle(
            screenCenter,
            this.radius,
            0,
            2,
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
        this.center = [...this.originalCenter];
    }
}