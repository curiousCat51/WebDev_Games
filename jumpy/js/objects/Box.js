import { Rectangle } from "./Rectangle.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { PhysicsSystem } from "../systems/PhysicsSystem.js";
import { AABB } from "../geometry/AABB.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

export class Box extends Rectangle {

    constructor(options, type){
        const {pos, size, color, grav, friction, vel} = options;
        super({pos, size, color}, type || "Box");
        this.grav = grav || 0.005;
        this.friction = friction || 0;
        this.vel = vel || [0, 0];
        this.acc = 0;
        this.onGround = false;
        this.ppos = [...this.pos];
        this.originalVel = [...this.vel];
    }

    get prevLeft(){
        return this.ppos[0];
    }

    get prevRight(){
        return this.ppos[0] + this.size[0];
    }

    get prevTop(){
        return this.ppos[1];
    }

    get prevBottom(){
        return this.ppos[1] + this.size[1];
    }

    reset(){
        this.pos = [...this.originalPos];
        this.vel = [...this.originalVel];
        this.acc = 0;
    }

    applyPhysics(deltaTime){
        PhysicsSystem.integrateLegacy({
            pos: this.pos,
            vel: this.vel,
            acc: this.acc,
            friction: this.friction,
            grav: this.grav
        }, deltaTime);
        this.onGround = false;
    }

    update(deltaTime){
        this.ppos = [...this.pos];
        this.applyPhysics(deltaTime);
        this.level.objects.forEach(obj => {
            if(obj.type === "Goal"){
                return;
            }
            this.collideWith(obj).fromAbove();
            this.collideWith(obj).fromBelow();
            this.collideWith(obj).fromLeft();
            this.collideWith(obj).fromRight();
        });
        this.boundToLevel();
        this.checkGoal();
    }

    checkGoal(){
        //
    }

    push(){
        return{
            toLeft: () => false,
            toRight: () => false,
        };
    }

    getPrevBounds() {
        return new AABB(this.prevLeft, this.prevTop, this.prevRight, this.prevBottom);
    }

    getCurrentBounds() {
        return new AABB(this.left, this.top, this.right, this.bottom);
    }

    collideWith(obj){
        const prevBounds = this.getPrevBounds();
        const currentBounds = this.getCurrentBounds();
        const targetBounds = new AABB(obj.left, obj.top, obj.right, obj.bottom);
        const sides = CollisionSystem.checkSides(prevBounds, currentBounds, targetBounds);

        return {
            fromAbove: () => {
                if(sides.fromAbove()){
                    this.bottom = obj.top;
                    this.onGround = true;
                    if(obj.type === "Trampoline"){
                        this.vel[1] = PhysicsSystem.calculateTrampolineBounce(this.vel[1]);
                        return;
                    }

                    this.vel[1] = 0;
                }
            },

            fromBelow: () => {
                if(sides.fromBelow()){
                    this.top = obj.bottom;
                    this.vel[1] = 0;
                }
            },

            fromLeft: () => {
                if(sides.fromLeft()){
                    if(this.push(obj).toRight()) return;
                    this.right = obj.left;
                    this.vel[0] = 0;
                }
            },

            fromRight: () => {
                if(sides.fromRight()){
                    if(this.push(obj).toLeft()) return;
                    this.left = obj.right;
                    this.vel[0] = 0;
                }
            }
        };
    }

    boundToLevel(){
        if(this.bottom >= this.level.size[1]){
            this.vel[1] = 0;
            this.bottom = this.level.size[1];
            this.onGround = true;
        }

        if(this.left <= 0){
            this.vel[0] = 0;
            this.left = 0;
        }

        if(this.right >= this.level.size[0]){
            this.vel[0] = 0;
            this.right = this.level.size[0];
        }
    }

    canBeMoved(offset){
        if(this.left + offset[0] < 0 || this.right + offset[0] > this.level.size[0] || this.top + offset[1] < 0 || this.bottom + offset[1] > this.level.size[1]){
            return false;
        }

        return [...this.level.objectsOfType.Rectangle, ...this.level.objectsOfType.Box, ...this.level.objectsOfType.Circle, ...this.level.objectsOfType.Ball].every((obj) => !this.overlapsWith(obj, offset));
    }

    getDistanceToRightObject(){
        const obstacles = [
            ...this.level.objectsOfType.Rectangle,
            ...this.level.objectsOfType.Box,
            ...this.level.objectsOfType.Circle,
            ...this.level.objectsOfType.Ball
        ].map(obj => new AABB(obj.left, obj.top, obj.right, obj.bottom));

        return CollisionSystem.getDistanceToRight(this.getCurrentBounds(), obstacles, this.level.size[0]);
    }

    getDistanceToLeftObject(){
        const obstacles = [
            ...this.level.objectsOfType.Rectangle,
            ...this.level.objectsOfType.Box,
            ...this.level.objectsOfType.Circle,
            ...this.level.objectsOfType.Ball
        ].map(obj => new AABB(obj.left, obj.top, obj.right, obj.bottom));

        return CollisionSystem.getDistanceToLeft(this.getCurrentBounds(), obstacles);
    }

    /**
     * Rendert den originalen Aperture Weighted Storage Cube.
     */
    draw() {
        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        PortalRenderer.drawStorageCube(
            this.left - cameraPos[0],
            this.top - cameraPos[1],
            this.size[0],
            this.size[1]
        );
    }
}