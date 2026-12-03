import { drawInfo } from "./canvas.js";
import { level1 } from "./levels/level1.js";
import { level2 } from "./levels/level2.js";
import { level3 } from "./levels/level3.js";

const currentLevel = typeof document !== "undefined" ? document.getElementById('levelCount') : null;

const STATUS = {
    INFO: 0,
    READY: 1,
    STARTED: 2,
    PAUSED: 3
};

/**
 * Game.js
 * Verwaltet den Spielablauf, Level-Wechsel und Gesamtsieg über alle Testkammern.
 */
export class Game {

    constructor(levelList) {
        this.levelList = [];
        for (const lev of levelList) {
            this.levelList.push(lev);
            lev.game = this;
            lev.index = this.levelList.length;
        }

        this.currentLevelIndex = 1;
    }

    get currentLevel() {
        return this.levelList[this.currentLevelIndex - 1];
    }

    updateHUD() {
        if (!currentLevel) return;
        if (this.currentLevelIndex >= 10) {
            currentLevel.textContent = `Testchamber ${this.currentLevelIndex}`;
        } else {
            currentLevel.textContent = `Testchamber 0${this.currentLevelIndex}`;
        }
    }

    start() {
        if (this.levelList.length === 0) return;

        this.updateHUD();
        drawInfo("Press 's' to start or pause the game!\n Press 'r' to reset!");
        this.currentLevel.addControls();

        if (this.currentLevel.status === STATUS.READY) {
            this.currentLevel.drawObjects();
        }
    }

    switchToNextLevel() {
        this.currentLevelIndex++;

        // Alle Kammern erfolgreich absolviert
        if (this.currentLevelIndex > this.levelList.length) {
            drawInfo("ALL TEST CHAMBERS COMPLETED!\nYOU WON THE GAME!\nAperture Science thanks you.");
            return;
        }

        this.updateHUD();
        this.currentLevel.drawObjects();
        this.currentLevel.addControls();
        this.currentLevel.start();
    }
}

export const game = new Game([level1, level2, level3]);