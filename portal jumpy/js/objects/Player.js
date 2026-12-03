import { Box } from "./Box.js";


export class Player extends Box{
    constructor(options, type){
        super(
            {
                pos: options.pos,
                size: options.size || [50, 100],
                color: "red",
                grav: 0.004,
                friction: 0.2
            }, 
            type || "Player"
        );
        this.walkSpeed = 0.012;
        this.jumpSpeed = 1.45;
        this.addControls();
    }

    addControls(){
        document.addEventListener("keydown", (e) => {
            switch(e.key){
                case "ArrowRight":{
                    this.acc = this.walkSpeed;
                    break;
                }

                case "ArrowLeft":{
                    this.acc = -this.walkSpeed;
                    break;
                }

                case "j":{
                    if(!this.onGround) return;
                    this.vel[1] = -this.jumpSpeed;
                }
            }
        });

        document.addEventListener("keyup", (e) => {
            switch(e.key){
                case "ArrowRight":{
                    this.acc = 0;
                    break;
                }

                case "ArrowLeft":{
                    this.acc = 0;
                    break;
                }
            }
        });
    }

    push(box){
        return {
            toLeft: () => {
                if(box.type !== "Box" && box.type !== "Ball") return false;

                const distance = box.right - this.left;

                if(box.canBeMoved([-distance, 0])){
                    box.right = this.left;
                    return true;
                }

                const smallDistance = box.getDistanceToLeftObject();

                if(box.canBeMoved([-smallDistance, 0])){
                    box.left = box.left - smallDistance;
                    this.left = box.right;
                    return true;
                }
                return false;
            },

            toRight: () => {
                if(box.type !== "Box" && box.type !== "Ball") return false;

                const distance = this.right - box.left;

                if(box.canBeMoved([distance, 0])){
                    box.left = this.right;
                    return true;
                }

                const smallDistance = box.getDistanceToRightObject();

                if(box.canBeMoved([smallDistance, 0])){
                    box.right = box.right + smallDistance;
                    this.right = box. left;
                    return true;
                }

                return false;
            }
        }
    }

    checkGoal(){
        this.level.won = this.level.objectsOfType.Goal.some((goal) => this.overlapsWith(goal));
    }
}