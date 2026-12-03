import { drawInfo } from "./canvas.js";
import { level1 } from "./levels/level1.js";
import { level2 } from "./levels/level2.js";

const currentLevel = document.getElementById('levelCount');

const STATUS = {
    INFO: 0,
    READY: 1,
    STARTED: 2,
    PAUSED: 3
}

export class Game{

    constructor(levelList){
        this.levelList = [];
        for(const lev of levelList){
            this.levelList.push(lev);
            lev.game = this;
            lev.index = this.levelList.length;
        }

        this.currentLevelIndex = 1;
    }

    get currentLevel(){
        return this.levelList[this.currentLevelIndex - 1];
    }

    start(){
        if(this.levelList.length === 0) return;

        if(this.currentLevelIndex > 10){
            currentLevel.textContent = `Testchamber ${currentLevelIndex}`;
        }
        else{
            currentLevel.textContent = `Testchamber 0${this.currentLevelIndex}`;
        }

        drawInfo("Press 's' to start or pause the game!\n Press 's' to reset!");
        this.currentLevel.addControls();

        if(this.currentLevel.status === STATUS.READY){
            this.currentLevel.drawObjects();
        }
    }

    switchToNextLevel(){
        this.currentLevelIndex++;
        
        if(this.currentLevelIndex > this.levelList.length){
            drawInfo("You won the game!");
            return;
        }

        if(this.currentLevelIndex > 10){
            currentLevel.textContent = `Testchamber ${currentLevelIndex}`;
        }
        else{
            currentLevel.textContent = `Testchamber 0${this.currentLevelIndex}`;
        }

        this.currentLevel.drawObjects();
        this.currentLevel.addControls();
        this.currentLevel.start();
    }
}

export const game = new Game([level1, level2]);