import { Circle } from "./Circle.js";


export class Ball extends Circle{
    constructor(options, type){
        const{center, radius, color, grav, friction, vel} = options;
        super({center, radius, color}, type || "Ball");
        this.grav = grav || 0.005;
        this.friction = friction || 0;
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
        this.vel[0] += this.acc * deltaTime;
        this.vel[0] *= 1 - this.friction;
        this.vel[1] += this.grav * deltaTime;
        this.center[0] += this.vel[0] * deltaTime;
        this.center[1] += this.vel[1] * deltaTime;
        this.onGround = false;
    }

    update(delaTime){
        this.pcenter = [...this.center];
        this.applyPhysics(delaTime);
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

    collideWith(obj){
        return{
            fromAbove: () => {
                if(this.prevBottom <= obj.top && this.overlapsWith(obj)){
                    this.bottom = obj.top;
                    this.onGround = true;

                    if(obj.type === "Trampoline"){
                        this.vel[1] *= -0.95;
                        return;
                    }

                    this.vel[1] = 0;
                }
            },

            fromBelow: () => {
                if(this.prevTop >= obj.bottom && this.overlapsWith(obj)){
                    this.top = obj.bottom;
                    this.vel[1] = 0;
                }
            },

            fromLeft: () => {
                if(this.prevRight <= obj.left && this.overlapsWith(obj)){
                    this.right = obj.left;
                    this.vel[0] = 0;
                }
            },

            fromRight: () => {
                if(this.prevLeft >= obj.right && this.overlapsWith(obj)){
                    this.left = obj.right;
                    this.vel[0] = 0;
                }
            }
        }
    }

    boundToLevel(){
        if(this.bottom >= this.level.size[1]){
            this.vel[1] = 0;
            this.bottom = this.level.size[1];
            this.center[1] = this.bottom - this.radius;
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
        let d = this.level.size[0] - this.right;
        [...this.level.objectsOfType.Rectangle, ...this.level.objectsOfType.Box, ...this.level.objectsOfType.Circle, ...this.level.objectsOfType.Ball].forEach(obj => {
            if(this.right <= obj.left && this.bottom > obj.top && this.top < obj.bottom){
                d = Math.min(d, obj.left - this.right);
            }
        });
        return d;
    }

    getDistanceToLeftObject(){
        let d = this.left;
        [...this.level.objectsOfType.Rectangle, ...this.level.objectsOfType.Box, ...this.level.objectsOfType.Circle, ...this.level.objectsOfType.Ball].forEach(obj => {
            if(this.left >= obj.right && this.bottom > obj.top && this.top < obj.bottom){
                d = Math.min(d, this.left - obj.right);
            }
        });
        return d;
    }
}