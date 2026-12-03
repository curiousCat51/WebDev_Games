import { canvas, clearCanvas, drawInfo } from "./canvas.js";
import { Timer } from "./Timer.js";
import { Viewport } from "./geometry/Viewport.js";
import { PortalSystem } from "./systems/PortalSystem.js";
import { objectRegistry } from "./registry/ObjectRegistry.js";

const STATUS = {
    INFO: 0,
    READY: 1,
    STARTED: 2,
    PAUSED: 3
};

/**
 * Level.js
 * Verwaltet den Lebenszyklus einer Testkammer, Kameraführung,
 * deklarative Objekterzeugung, Portalprojektile und die HUD-Telemetrie.
 */
export class Level {
    constructor(options = {}) {
        const canvasW = canvas ? canvas.width : 480;
        const canvasH = canvas ? canvas.height : 680;

        this.size = options.size || [canvasW, canvasH];

        const initialCamY = options.cameraPos ? options.cameraPos[1] : (this.size[1] - canvasH);
        const initialCamX = options.cameraPos ? options.cameraPos[0] : 0;
        this.viewport = new Viewport(initialCamX, initialCamY, canvasW, canvasH);

        this.cameraPos = [this.viewport.cameraPos.x, this.viewport.cameraPos.y];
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
        };

        // Portal-System
        this.portalSystem = new PortalSystem(this);

        this.elapsedTime = 0;
        this.hudTimer = typeof document !== "undefined" ? document.getElementById("hud-timer") : null;
        this.hudScore = typeof document !== "undefined" ? document.getElementById("hud-score") : null;

        this.timer = new Timer();
        this.timer.update = (deltaTime) => this.update(deltaTime);

        this.status = STATUS.READY;
        this.won = false;
        this.game = null;

        this.keyFuncRef = (e) => this.keyFunction(e);

        // Objekte initialisieren (unterstützt Klasseninstanzen und deklarative Deskriptoren)
        this.addObjects(options.objects || []);
        this.player = this.objectsOfType.Player ? this.objectsOfType.Player[0] : null;
    }

    addControls() {
        if (typeof window === "undefined") return;
        window.addEventListener("keydown", this.keyFuncRef);
    }

    removeControls() {
        if (typeof window === "undefined") return;
        window.removeEventListener("keydown", this.keyFuncRef);
    }

    keyFunction(e) {
        if (e.key === "s" || e.key === "S") {
            if (this.status === STATUS.INFO) {
                this.clearInfo();
            } else if (this.status === STATUS.READY) {
                this.start();
            } else if (this.status === STATUS.STARTED) {
                this.pause();
                drawInfo("Paused");
            } else if (this.status === STATUS.PAUSED) {
                this.resume();
            }
        } else if ((e.key === "r" || e.key === "R") && (this.status === STATUS.STARTED || this.status === STATUS.PAUSED)) {
            this.reset();
        } else if ((e.key === "b" || e.key === "B") && this.status === STATUS.STARTED) {
            this.portalSystem.shootPortal("blue", this.player);
        } else if ((e.key === "o" || e.key === "O") && this.status === STATUS.STARTED) {
            this.portalSystem.shootPortal("orange", this.player);
        }
    }

    addObjects(objects) {
        objects.forEach((obj) => this.addObject(obj));
    }

    /**
     * Fügt ein Objekt hinzu – unterstützt sowohl bereits instanziierte Objekte
     * als auch deklarative Deskriptor-Objekte via ObjectRegistry.
     * @param {Object} obj
     * @returns {Object}
     */
    addObject(obj) {
        let targetObj = obj;

        // Deklarative Objekterzeugung: falls kein `draw`-Verfahren vorhanden, aber ein Typ
        if (obj && typeof obj === "object" && typeof obj.draw !== "function" && obj.type) {
            if (objectRegistry.has(obj.type)) {
                targetObj = objectRegistry.create(obj.type, obj);
            }
        }

        const type = targetObj.type || "Rectangle";
        this.objects.push(targetObj);

        if (!this.objectsOfType[type]) {
            this.objectsOfType[type] = [];
        }
        this.objectsOfType[type].push(targetObj);
        targetObj.level = this;

        if (type === "Player" && !this.player) {
            this.player = targetObj;
        }

        return targetObj;
    }

    update(deltaTime) {
        clearCanvas();
        this.elapsedTime += deltaTime;

        this.updateObjects(deltaTime);
        this.portalSystem.update(deltaTime);
        this.updateCamera();
        this.drawObjects();
        this.portalSystem.draw(this.cameraPos);
        this.updateTelemetry();
        this.checkWin();
    }

    updateObjects(deltaTime) {
        this.objects.forEach((obj) => {
            if (typeof obj.update === "function") {
                obj.update(deltaTime);
            }
        });
    }

    updateCamera() {
        if (!this.player) return;

        const canvasW = canvas ? canvas.width : 480;
        const canvasH = canvas ? canvas.height : 680;
        this.viewport.size.set(canvasW, canvasH);

        const targetX = this.player.right !== undefined ? (this.player.right - this.player.size[0] / 2) : this.player.left;
        const targetY = this.player.top !== undefined ? this.player.top : (this.player.pos ? this.player.pos[1] : 0);

        this.viewport.follow(this.size[0], this.size[1], targetX, targetY);

        this.cameraPos[0] = this.viewport.cameraPos.x;
        this.cameraPos[1] = this.viewport.cameraPos.y;
    }

    drawObjects() {
        this.objects.forEach((obj) => {
            if (typeof obj.draw === "function") {
                obj.draw();
            }
        });
    }

    updateTelemetry() {
        if (this.hudTimer) {
            const totalSeconds = this.elapsedTime / 1000;
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = Math.floor(totalSeconds % 60);
            const tenths = Math.floor((totalSeconds % 1) * 10);

            const minStr = String(minutes).padStart(2, "0");
            const secStr = String(seconds).padStart(2, "0");
            this.hudTimer.textContent = `${minStr}:${secStr}.${tenths}`;
        }

        if (this.hudScore && this.player) {
            const altitude = Math.max(0, Math.floor((this.size[1] - this.player.bottom) / 10));
            this.hudScore.textContent = `${altitude} m`;
        }
    }

    checkWin() {
        if (!this.won) return;
        this.status = STATUS.PAUSED;
        this.timer.pause();
        this.removeControls();

        if (this.game && typeof this.game.switchToNextLevel === "function") {
            this.game.switchToNextLevel();
        }
    }

    start() {
        this.player = this.objectsOfType.Player ? this.objectsOfType.Player[0] : null;
        this.status = STATUS.STARTED;
        this.timer.paused = false;
        this.timer.start();
    }

    pause() {
        this.status = STATUS.PAUSED;
        this.timer.pause();
    }

    resume() {
        this.status = STATUS.STARTED;
        this.timer.paused = false;
        this.timer.start();
    }

    reset() {
        this.objects.forEach((obj) => {
            if (typeof obj.reset === "function") {
                obj.reset();
            }
        });

        this.elapsedTime = 0;
        this.portalSystem.reset();

        this.viewport.cameraPos.x = this.originalCameraPos[0];
        this.viewport.cameraPos.y = this.originalCameraPos[1];
        this.cameraPos = [...this.originalCameraPos];

        if (this.hudTimer) {
            this.hudTimer.textContent = "00:00.0";
        }
        if (this.hudScore) {
            this.hudScore.textContent = "0 m";
        }
    }

    clearInfo() {
        clearCanvas();
        this.status = STATUS.READY;
    }
}