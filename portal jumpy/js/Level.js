import { canvas, clearCanvas, drawInfo } from "./canvas.js";
import { Timer } from "./Timer.js";

const STATUS = {
    INFO: 0,
    READY: 1,
    STARTED: 2,
    PAUSED: 3
}

export class Level{
    constructor(options){
        this.size = options.size || [canvas.width, canvas.height];
        this.cameraPos = options.cameraPos || [0, this.size[1] - canvas.height];
        this.originalCameraPos = [...this.cameraPos];
        this.objects = [];
        this.objectsOfType = {
            Rectangle: [],
            Player: [],
            Box: [],
            Goal: [],
            Trampoline: [],
            Circle: [],
            Ball: []
        }

        this.addObjects(options.objects || []);
        this.player = null;
        this.timer = new Timer();
        this.timer.update = (deltaTime) => this.update(deltaTime);
        this.status = STATUS.READY;
        this.won = false;
        this.keyFuncRef = (e) => this.keyFunction(e);
        this.game = null;
    }

    addControls(){
        window.addEventListener("keydown", this.keyFuncRef);
        window.addEventListener("scroll", this.keyFuncRef);
    }

    removeControls(){
        window.removeEventListener("keydown", this.keyFuncRef);
    }

    keyFunction(e){
        if(e.key === "s"){
            if(this.status === STATUS.INFO){
                this.clearInfo();
            }
            else if(this.status === STATUS.READY){
                this.start();
            }
            else if(this.status === STATUS.STARTED){
                this.pause();
                drawInfo("Paused");
            }
            else if(this.status === STATUS.PAUSED){
                this.resume();
            }
        }
        else if(e.key === "r" && this.status === STATUS.STARTED){
            this.reset();
        }
    }

    addObjects(objects) {
        objects.forEach((obj) => this.addObject(obj));
    }

    addObject(obj) {
        const type = obj.type;
        this.objects.push(obj);
        this.objectsOfType[type].push(obj);
        obj.level = this;
    }

    update(deltaTime){
        clearCanvas();
        this.updateObjects(deltaTime);
        this.updateCamera();
        this.drawObjects();
        this.checkWin();
    }

    updateObjects(deltaTime){
        this.objects.forEach((obj) => obj.update(deltaTime));
    }

    updateCamera(){
        this.cameraPos[0] = Math.max(0, Math.min(this.size[0] - canvas.width, this.player.right - canvas.width / 2));
        this.cameraPos[1] = Math.max(0, Math.min(this.size[1] - canvas.height, this.player.top - canvas.height / 2));
    }

    drawObjects(){
        this.objects.forEach((obj) => obj.draw());
    }

    checkWin(){
        if(!this.won) return;
        this.status = STATUS.PAUSED;
        this.timer.pause();
        this.removeControls();
        this.game.switchToNextLevel();
    }

    start(){
        this.player = this.objectsOfType.Player[0];
        this.status = STATUS.STARTED;
        this.timer.paused = false;
        this.timer.start();
    }

    pause(){
        this.status = STATUS.PAUSED;
        this.timer.pause();
    }

    resume(){
        this.status = STATUS.STARTED;
        this.timer.paused = false;
        this.timer.start();
    }

    reset(){
        this.objects.forEach((obj) => obj.reset());
        this.cameraPos = [...this.originalCameraPos];
    }

    clearInfo(){
        clearCanvas();
        this.status = STATUS.READY;
    }
}