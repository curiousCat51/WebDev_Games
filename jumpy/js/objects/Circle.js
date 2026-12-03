import { ctx } from "../canvas.js";
import { CircleShape } from "../geometry/CircleShape.js";
import { AABB } from "../geometry/AABB.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

export class Circle {
    constructor(options = {}, type){
        this.center = options.center || [0, 0];
        this.radius = options.radius || 0;
        this.diameter = this.radius * 2;
        this.color = options.color;
        this.type = type || "Circle";
        this.rot = 0;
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
        this.center[0] = val + this.radius;
    }

    set right(val){
        this.center[0] = val - this.radius;
    }

    set top(val){
        this.center[1] = val + this.radius;
    }

    set bottom(val){
        this.center[1] = val - this.radius;
    }

    getShape() {
        return new CircleShape(this.center[0], this.center[1], this.radius);
    }

    /**
     * Rendert die rotierende Aperture Edgeless Safety Sphere.
     */
    draw(){
        if (!ctx) return;

        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        const screenX = this.center[0] - cameraPos[0];
        const screenY = this.center[1] - cameraPos[1];

        PortalRenderer.drawSafetySphere(screenX, screenY, this.radius, this.rot || 0, this.color || "#a855f7");
    }

    overlapsWith(obj, offset = [0, 0]){
        if(this === obj) return false;

        const shape = this.getShape();

        if (obj.radius !== undefined && obj.center) {
            const otherShape = new CircleShape(obj.center[0], obj.center[1], obj.radius);
            return shape.overlapsCircle(otherShape, offset);
        }

        const aabb = new AABB(obj.left, obj.top, obj.right, obj.bottom);
        return shape.overlapsAABB(aabb, offset);
    }

    update(){

    }

    reset(){
        this.center = [...this.originalCenter];
        this.rot = 0;
    }
}