import { Box } from "./Box.js";
import { ctx, canvas } from "../canvas.js";
import { PortalRenderer } from "../rendering/PortalRenderer.js";

/**
 * Player.js
 * Verwaltet den Spieler, Bewegung, WAXD-Tastaturzielen und
 * stufenloses Maus-Zielen inklusive Long Fall Boots und Aperture Portal Gun.
 */
export class Player extends Box {
    constructor(options = {}, type) {
        super(
            {
                pos: options.pos || [0, 0],
                size: options.size || [50, 100],
                color: "red",
                grav: 0.004,
                friction: 0.2
            }, 
            type || "Player"
        );
        this.walkSpeed = 0.012;
        this.jumpSpeed = 1.45;

        this.moveKeys = {
            left: false,
            right: false
        };

        this.aimKeys = {
            w: false,
            a: false,
            x: false,
            d: false
        };

        this.aimSource = "mouse";
        this.lastMouseCanvasPos = null;

        this.aimDirection = [1, 0];
        this.facingDirection = 1;

        this.addControls();
    }

    addControls() {
        this._onKeyDown = (e) => this.handleKeyDown(e);
        this._onKeyUp = (e) => this.handleKeyUp(e);
        this._onMouseMove = (e) => this.handleMouseMove(e);
        this._onMouseDown = (e) => this.handleMouseDown(e);

        this.onKeyDown = this._onKeyDown;
        this.onKeyUp = this._onKeyUp;

        if (typeof document !== "undefined") {
            document.addEventListener("keydown", this._onKeyDown);
            document.addEventListener("keyup", this._onKeyUp);
        }

        if (typeof window !== "undefined" && canvas) {
            this._onContextMenu = (e) => e.preventDefault();

            canvas.addEventListener("mousemove", this._onMouseMove);
            canvas.addEventListener("mousedown", this._onMouseDown);
            canvas.addEventListener("contextmenu", this._onContextMenu);
        }
    }

    handleKeyDown(e) {
        if (!e || !e.key) return;

        const isAimKey = (
            e.key === "w" || e.key === "W" ||
            e.key === "a" || e.key === "A" ||
            e.key === "d" || e.key === "D" ||
            e.key === "x" || e.key === "X" ||
            e.key === "c" || e.key === "C"
        );

        if (isAimKey) {
            if (e.key === "w" || e.key === "W") this.aimKeys.w = true;
            if (e.key === "a" || e.key === "A") this.aimKeys.a = true;
            if (e.key === "d" || e.key === "D") this.aimKeys.d = true;
            if (e.key === "x" || e.key === "X" || e.key === "c" || e.key === "C") this.aimKeys.x = true;
            this.aimSource = "keyboard";
            this.updateAimDirection();
        }

        if (e.key === "ArrowRight") {
            this.moveKeys.right = true;
            this.facingDirection = 1;
            this.acc = this.walkSpeed;
            if (this.aimSource === "keyboard" && !this.isAnyAimKeyPressed()) {
                this.updateAimDirection();
            }
        }
        if (e.key === "ArrowLeft") {
            this.moveKeys.left = true;
            this.facingDirection = -1;
            this.acc = -this.walkSpeed;
            if (this.aimSource === "keyboard" && !this.isAnyAimKeyPressed()) {
                this.updateAimDirection();
            }
        }

        if ((e.key === "j" || e.key === "J") && this.onGround) {
            this.vel[1] = -this.jumpSpeed;
        }
    }

    handleKeyUp(e) {
        if (!e || !e.key) return;

        const isAimKey = (
            e.key === "w" || e.key === "W" ||
            e.key === "a" || e.key === "A" ||
            e.key === "d" || e.key === "D" ||
            e.key === "x" || e.key === "X" ||
            e.key === "c" || e.key === "C"
        );

        if (isAimKey) {
            if (e.key === "w" || e.key === "W") this.aimKeys.w = false;
            if (e.key === "a" || e.key === "A") this.aimKeys.a = false;
            if (e.key === "d" || e.key === "D") this.aimKeys.d = false;
            if (e.key === "x" || e.key === "X" || e.key === "c" || e.key === "C") this.aimKeys.x = false;
            this.updateAimDirection();
        }

        if (e.key === "ArrowRight") {
            this.moveKeys.right = false;
            this.acc = this.moveKeys.left ? -this.walkSpeed : 0;
        }
        if (e.key === "ArrowLeft") {
            this.moveKeys.left = false;
            this.acc = this.moveKeys.right ? this.walkSpeed : 0;
        }
    }

    handleMouseMove(e) {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const mouseX = (e.clientX - rect.left) * scaleX;
        const mouseY = (e.clientY - rect.top) * scaleY;

        this.lastMouseCanvasPos = [mouseX, mouseY];
        this.aimSource = "mouse";
        this.updateMouseAim();
    }

    handleMouseDown(e) {
        if (!this.level || !this.level.portalSystem) return;
        if (this.level.status !== 2) return;

        this.updateMouseAim();

        if (e.button === 0) {
            this.level.portalSystem.shootPortal("blue", this);
        } else if (e.button === 2) {
            this.level.portalSystem.shootPortal("orange", this);
        }
    }

    isAnyAimKeyPressed() {
        return Boolean(this.aimKeys.w || this.aimKeys.a || this.aimKeys.x || this.aimKeys.d);
    }

    updateMouseAim() {
        if (!this.lastMouseCanvasPos || !this.level) return;

        const cameraX = this.level.cameraPos ? this.level.cameraPos[0] : 0;
        const cameraY = this.level.cameraPos ? this.level.cameraPos[1] : 0;

        const playerScreenX = (this.left + this.size[0] / 2) - cameraX;
        const playerScreenY = (this.top + this.size[1] / 2) - cameraY;

        const dx = this.lastMouseCanvasPos[0] - playerScreenX;
        const dy = this.lastMouseCanvasPos[1] - playerScreenY;
        const len = Math.sqrt(dx * dx + dy * dy);

        if (len > 0) {
            this.aimDirection = [dx / len, dy / len];
        }
    }

    updateAimDirection() {
        if (this.isAnyAimKeyPressed()) {
            this.aimSource = "keyboard";
            let dx = 0;
            let dy = 0;

            if (this.aimKeys.d) dx += 1;
            if (this.aimKeys.a) dx -= 1;
            if (this.aimKeys.x) dy += 1;
            if (this.aimKeys.w) dy -= 1;

            const len = Math.sqrt(dx * dx + dy * dy);
            if (len > 0) {
                this.aimDirection = [dx / len, dy / len];
            }
        } else if (this.aimSource === "mouse" && this.lastMouseCanvasPos) {
            this.updateMouseAim();
        } else {
            this.aimDirection = [this.facingDirection, 0];
        }
    }

    update(deltaTime) {
        if (this.aimSource === "mouse" && this.lastMouseCanvasPos) {
            this.updateMouseAim();
        }
        super.update(deltaTime);
    }

    draw() {
        const cameraPos = this.level ? this.level.cameraPos : [0, 0];
        const screenX = this.left - cameraPos[0];
        const screenY = this.top - cameraPos[1];
        const isMoving = Math.abs(this.acc) > 0 || Math.abs(this.vel[0]) > 0.05;

        // Render Test-Subjekt mit Aperture Portal Gun
        PortalRenderer.drawPlayer(
            screenX,
            screenY,
            this.size[0],
            this.size[1],
            this.facingDirection,
            this.aimDirection,
            this.onGround,
            isMoving
        );

        this.drawAimIndicator();
    }

    drawAimIndicator() {
        if (!ctx || !this.level) return;

        const cameraX = this.level.cameraPos ? this.level.cameraPos[0] : 0;
        const cameraY = this.level.cameraPos ? this.level.cameraPos[1] : 0;

        const centerX = (this.left + this.size[0] / 2) - cameraX;
        const centerY = (this.top + this.size[1] / 2) - cameraY;

        const aimDist = 42;
        const targetX = centerX + this.aimDirection[0] * aimDist;
        const targetY = centerY + this.aimDirection[1] * aimDist;

        ctx.save();

        ctx.beginPath();
        ctx.setLineDash([3, 3]);
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(targetX, targetY);
        ctx.strokeStyle = "rgba(0, 162, 255, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.setLineDash([]);
        ctx.arc(targetX, targetY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 162, 255, 0.85)";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
    }

    push(box) {
        return {
            toLeft: () => {
                if (box.type !== "Box" && box.type !== "Ball") return false;
                const distance = box.right - this.left;

                if (box.canBeMoved([-distance, 0])) {
                    box.right = this.left;
                    if (box.type === "Ball") {
                        box.vel[0] = Math.min(box.vel[0], -0.2);
                    }
                    return true;
                }

                const smallDistance = box.getDistanceToLeftObject();
                if (box.canBeMoved([-smallDistance, 0])) {
                    box.left = box.left - smallDistance;
                    this.left = box.right;
                    if (box.type === "Ball") {
                        box.vel[0] = Math.min(box.vel[0], -0.2);
                    }
                    return true;
                }
                return false;
            },

            toRight: () => {
                if (box.type !== "Box" && box.type !== "Ball") return false;
                const distance = this.right - box.left;

                if (box.canBeMoved([distance, 0])) {
                    box.left = this.right;
                    if (box.type === "Ball") {
                        box.vel[0] = Math.max(box.vel[0], 0.2);
                    }
                    return true;
                }

                const smallDistance = box.getDistanceToRightObject();
                if (box.canBeMoved([smallDistance, 0])) {
                    box.right = box.right + smallDistance;
                    this.right = box.left;
                    if (box.type === "Ball") {
                        box.vel[0] = Math.max(box.vel[0], 0.2);
                    }
                    return true;
                }
                return false;
            }
        };
    }

    checkGoal() {
        if (!this.level || !this.level.objectsOfType || !this.level.objectsOfType.Goal) return;
        this.level.won = this.level.objectsOfType.Goal.some((goal) => this.overlapsWith(goal));
    }
}

export default Player;