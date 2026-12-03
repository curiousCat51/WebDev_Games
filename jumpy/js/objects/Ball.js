import { Circle } from "./Circle.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { PhysicsSystem } from "../systems/PhysicsSystem.js";
import { AABB } from "../geometry/AABB.js";

export class Ball extends Circle{
    constructor(options, type){
        const{center, radius, color, grav, friction, vel} = options;
        super({center, radius, color}, type || "Ball");
        this.grav = grav || 0.005;
        this.friction = friction !== undefined ? friction : 0.01; // Leichte Rollreibung
        this.vel = vel || [0, 0];
        this.rot = 0;
        this.acc = 0;
        this.onGround = false;
        this.pcenter = [...this.center];
        this.originalVel = [...this.vel];
    }

    get prevLeft(){
        return this.pcenter[0] - this.radius;
    }

    get prevRight(){
        return this.pcenter[0] + this.radius;
    }

    get prevTop(){
        return this.pcenter[1] - this.radius;
    }

    get prevBottom(){
        return this.pcenter[1] + this.radius;
    }

    reset(){
        this.center = [...this.originalCenter];
        this.vel = [...this.originalVel];
        this.acc = 0;
        this.rot = 0;
    }

    applyPhysics(deltaTime){
        PhysicsSystem.integrateLegacy({
            pos: this.center,
            vel: this.vel,
            acc: this.acc,
            friction: this.friction,
            grav: this.grav
        }, deltaTime);

        // Rotation anhand der tatsächlichen Rollgeschwindigkeit berechnen: rot = s / r
        if (this.radius > 0) {
            const rollDistance = this.vel[0] * deltaTime;
            this.rot += rollDistance / this.radius;
        }

        this.onGround = false;
    }

    update(deltaTime){
        this.pcenter = [...this.center];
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

        // Zusätzliche echte Kreis-Überprüfung
        const overlaps = this.overlapsWith(obj);

        return{
            fromAbove: () => {
                if(overlaps && sides.fromAbove()){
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
                if(overlaps && sides.fromBelow()){
                    this.top = obj.bottom;
                    this.vel[1] = 0;
                }
            },

            fromLeft: () => {
                if(overlaps && sides.fromLeft()){
                    this.right = obj.left;
                    // Beim Anprall an eine Wand rollt er ab bzw. prallt leicht zurück
                    this.vel[0] = -this.vel[0] * 0.4;
                }
            },

            fromRight: () => {
                if(overlaps && sides.fromRight()){
                    this.left = obj.right;
                    this.vel[0] = -this.vel[0] * 0.4;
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
            this.left = 0;
            this.vel[0] = -this.vel[0] * 0.4;
        }

        if(this.right >= this.level.size[0]){
            this.right = this.level.size[0];
            this.vel[0] = -this.vel[0] * 0.4;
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
}