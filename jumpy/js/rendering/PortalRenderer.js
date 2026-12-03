import { ctx } from "../canvas.js";

/**
 * PortalRenderer.js
 * Erzeugt hochwertige Aperture Science Vektor-Grafiken direkt auf dem Canvas.
 */
export class PortalRenderer {
    /**
     * Zeichnet das Aperture Test-Subjekt mit Long Fall Boots und Portal Gun.
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     * @param {number} facingDir - 1 für rechts, -1 für links
     * @param {number[]} aimDir - [dx, dy] Zielvektor
     * @param {boolean} onGround
     * @param {boolean} isMoving
     */
    static drawPlayer(x, y, w, h, facingDir = 1, aimDir = [1, 0], onGround = true, isMoving = false) {
        if (!ctx) return;

        ctx.save();
        ctx.translate(x + w / 2, y + h);

        // Bei Blick nach links spiegeln
        if (facingDir === -1) {
            ctx.scale(-1, 1);
        }

        const headY = -h + 10;
        const torsoY = -h + 24;
        const legY = -34;

        // 1. Long Fall Boots (an den Fesseln / Fersen)
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#1b2028";
        ctx.lineWidth = 2;

        // Hinterer / Linker Boot
        ctx.beginPath();
        ctx.moveTo(-9, legY + 12);
        ctx.quadraticCurveTo(-15, -10, -10, -2);
        ctx.lineTo(-4, -2);
        ctx.lineTo(-4, legY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Vorderer / Rechter Boot
        ctx.beginPath();
        ctx.moveTo(3, legY + 12);
        ctx.quadraticCurveTo(9, -10, 4, -2);
        ctx.lineTo(10, -2);
        ctx.lineTo(10, legY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Schwarze Federsohlen
        ctx.fillStyle = "#111111";
        ctx.fillRect(-12, -3, 10, 3);
        ctx.fillRect(2, -3, 10, 3);

        // 2. Beine / Orangefarbene Aperture-Hose
        ctx.fillStyle = "#ff7b00";
        ctx.fillRect(-8, legY, 6, 22);
        ctx.fillRect(2, legY, 6, 22);

        // 3. Torso (Weißes Aperture-Testshirt mit Gürtel)
        ctx.fillStyle = "#161b22";
        ctx.fillRect(-9, torsoY + 20, 18, 5); // Gürtel

        ctx.fillStyle = "#f0f6fc";
        ctx.beginPath();
        ctx.roundRect(-9, torsoY, 18, 20, 3);
        ctx.fill();

        // Aperture Logo / Kragen-Detail
        ctx.fillStyle = "#00a2ff";
        ctx.beginPath();
        ctx.arc(0, torsoY + 6, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // 4. Kopf & Haare / Visier
        ctx.fillStyle = "#f5c59e"; // Hautton
        ctx.beginPath();
        ctx.arc(0, headY, 8.5, 0, Math.PI * 2);
        ctx.fill();

        // Braune Haare mit Zopf
        ctx.fillStyle = "#3d2714";
        ctx.beginPath();
        ctx.arc(0, headY - 2, 8.5, Math.PI * 0.8, Math.PI * 2.2);
        ctx.fill();

        // Zopf nach hinten
        ctx.beginPath();
        ctx.ellipse(-7, headY - 1, 4, 7, -0.4, 0, Math.PI * 2);
        ctx.fill();

        // 5. Portal Gun (Arm und Waffe rotieren dynamisch in Zielrichtung)
        const armOriginX = 2;
        const armOriginY = torsoY + 8;

        // Winkel zur Schussrichtung berechnen (angepasst bei Spiegelung)
        const aimAngle = Math.atan2(aimDir[1], aimDir[0] * facingDir);

        ctx.save();
        ctx.translate(armOriginX, armOriginY);
        ctx.rotate(aimAngle);

        // Arm
        ctx.fillStyle = "#f5c59e";
        ctx.fillRect(0, -3.5, 12, 7);

        // Portal Gun Gehäuse (Weiß / Schwarz)
        ctx.fillStyle = "#f0f6fc";
        ctx.strokeStyle = "#1a1f26";
        ctx.lineWidth = 1.5;

        // Weißer Hauptkörper
        ctx.beginPath();
        ctx.roundRect(8, -5.5, 16, 11, 4);
        ctx.fill();
        ctx.stroke();

        // Schwarze Düse & Greifer
        ctx.fillStyle = "#11161d";
        ctx.fillRect(24, -3.5, 6, 7);

        // Greifklauen
        ctx.strokeStyle = "#8b949e";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(30, -5);
        ctx.lineTo(34, -2);
        ctx.moveTo(30, 5);
        ctx.lineTo(34, 2);
        ctx.stroke();

        // Leuchtender Energiekern in der Gun
        ctx.fillStyle = "#00a2ff";
        ctx.shadowColor = "#00a2ff";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(16, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        ctx.restore();
    }

    /**
     * Zeichnet den offiziellen Aperture Weighted Storage Cube.
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     */
    static drawStorageCube(x, y, w, h) {
        if (!ctx) return;

        ctx.save();

        // 1. Dunkler Metallkörper
        ctx.fillStyle = "#1e242d";
        ctx.fillRect(x, y, w, h);

        // Subtiler 3D-Rahmen
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#2d3748";
        ctx.strokeRect(x, y, w, h);

        // 2. Eckkanten-Verstärkungen
        const cornerSize = Math.max(8, w * 0.28);
        ctx.fillStyle = "#525f73";

        // 4 Eckplatten
        ctx.fillRect(x, y, cornerSize, cornerSize);
        ctx.fillRect(x + w - cornerSize, y, cornerSize, cornerSize);
        ctx.fillRect(x, y + h - cornerSize, cornerSize, cornerSize);
        ctx.fillRect(x + w - cornerSize, y + h - cornerSize, cornerSize, cornerSize);

        // 3. Zentraler runder Insasse
        const centerX = x + w / 2;
        const centerY = y + h / 2;
        const radius = Math.min(w, h) * 0.32;

        ctx.fillStyle = "#12161c";
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#00a2ff";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#00a2ff";
        ctx.shadowBlur = 10;
        ctx.stroke();

        // 4. Aperture Logo-Icon im Zentrum
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#00a2ff";
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        // Schrauben / Nieten
        ctx.fillStyle = "#9ba9bf";
        const offset = 4;
        ctx.fillRect(x + offset, y + offset, 2, 2);
        ctx.fillRect(x + w - offset - 2, y + offset, 2, 2);
        ctx.fillRect(x + offset, y + h - offset - 2, 2, 2);
        ctx.fillRect(x + w - offset - 2, y + h - offset - 2, 2, 2);

        ctx.restore();
    }

    /**
     * Zeichnet die Aperture Edgeless Safety Sphere mit Rotationsanzeige.
     * @param {number} cx
     * @param {number} cy
     * @param {number} r
     * @param {number} rot
     * @param {string} accentColor
     */
    static drawSafetySphere(cx, cy, r, rot = 0, accentColor = "#a855f7") {
        if (!ctx) return;

        ctx.save();
        ctx.translate(cx, cy);

        // 1. Kugelschale mit 3D-Farbverlauf
        const gradient = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.5, "#d0d7de");
        gradient.addColorStop(1, "#323842");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // 2. Rotierende Aperture-Seitenpanele und Leuchtstreifen
        ctx.rotate(rot);

        ctx.strokeStyle = "#1b2028";
        ctx.lineWidth = Math.max(2, r * 0.08);

        // Äquator-Linie
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.95, r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Leuchtender Energiekern
        ctx.fillStyle = accentColor;
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Aperture Iris-Punkte
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    /**
     * Zeichnet die Aperture Testkammer-Luftschleuse (Goal / Exit Airlock).
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     */
    static drawExitAirlock(x, y, w, h) {
        if (!ctx) return;

        ctx.save();

        // 1. Schwerer Außenrahmen
        ctx.fillStyle = "#161b22";
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = "#30363d";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);

        // 2. Doppelte Schiebetür-Paneele
        const doorInset = 6;
        const doorW = (w - doorInset * 2) / 2;
        const doorH = h - doorInset * 2;

        ctx.fillStyle = "#262c36";
        ctx.fillRect(x + doorInset, y + doorInset, doorW - 1, doorH);
        ctx.fillRect(x + doorInset + doorW + 1, y + doorInset, doorW - 1, doorH);

        // Tür-Vertiefungen
        ctx.strokeStyle = "#0d1117";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + doorInset + 4, y + doorInset + 8, doorW - 9, doorH - 16);
        ctx.strokeRect(x + doorInset + doorW + 5, y + doorInset + 8, doorW - 9, doorH - 16);

        // 3. Leuchtendes EXIT-Symbol / Aperture Chamber Exit
        const signH = Math.min(22, h * 0.3);
        const signY = y + 8;
        const signW = w * 0.75;
        const signX = x + (w - signW) / 2;

        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(signX, signY, signW, signH);

        // Strahlend grüner Leuchtindikator (Test erfolgreich)
        ctx.fillStyle = "#00ff88";
        ctx.shadowColor = "#00ff88";
        ctx.shadowBlur = 12;

        ctx.font = `bold ${Math.max(10, Math.floor(signH * 0.65))}px 'Courier New', monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("EXIT ▶", x + w / 2, signY + signH / 2);

        ctx.restore();
    }

    /**
     * Zeichnet die Aperture Aerial Faith Plate (Trampolin / Katapult).
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     */
    static drawFaithPlate(x, y, w, h) {
        if (!ctx) return;

        ctx.save();

        // 1. Basis-Fundament
        ctx.fillStyle = "#1a202a";
        ctx.fillRect(x, y + h * 0.4, w, h * 0.6);

        ctx.strokeStyle = "#2e3744";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y + h * 0.4, w, h * 0.6);

        // 2. Hydraulikzylinder
        ctx.fillStyle = "#7d8590";
        ctx.fillRect(x + w * 0.2, y + h * 0.25, 4, h * 0.35);
        ctx.fillRect(x + w * 0.8 - 4, y + h * 0.25, 4, h * 0.35);

        // 3. Schwebende Katapultplatte
        ctx.fillStyle = "#f0f6fc";
        ctx.fillRect(x, y, w, Math.max(4, h * 0.35));

        // 4. Leuchtende Aperture-Katapult-Pfeile (▲▲▲)
        ctx.fillStyle = "#00a2ff";
        ctx.shadowColor = "#00a2ff";
        ctx.shadowBlur = 8;

        const arrowCount = 3;
        const step = w / (arrowCount + 1);
        for (let i = 1; i <= arrowCount; i++) {
            const ax = x + i * step;
            const ay = y + h * 0.18;
            ctx.beginPath();
            ctx.moveTo(ax, ay - 3);
            ctx.lineTo(ax - 3, ay + 3);
            ctx.lineTo(ax + 3, ay + 3);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }

    /**
     * Zeichnet modulare Aperture Testkammer-Wandpaneele.
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     * @param {string} customColor
     */
    static drawChamberTiles(x, y, w, h, customColor) {
        if (!ctx) return;

        ctx.save();

        // Grundkörper
        const isHazard = customColor === "green" || customColor === "#ff7b00";
        const baseColor = customColor && customColor.startsWith("#") ? customColor : "#181f2a";

        ctx.fillStyle = baseColor;
        ctx.fillRect(x, y, w, h);

        // Kantenfase
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, w, h);

        // Kachel-Rasterfugen bei größeren Flächen
        const tileSize = 30;
        ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
        ctx.lineWidth = 1;

        if (w >= tileSize * 2) {
            for (let px = x + tileSize; px < x + w; px += tileSize) {
                ctx.beginPath();
                ctx.moveTo(px, y);
                ctx.lineTo(px, y + h);
                ctx.stroke();
            }
        }

        if (h >= tileSize * 2) {
            for (let py = y + tileSize; py < y + h; py += tileSize) {
                ctx.beginPath();
                ctx.moveTo(x, py);
                ctx.lineTo(x + w, py);
                ctx.stroke();
            }
        }

        // Bei schmalen Plattformen: subtile Leuchtkante an der Oberseite
        if (h <= 20) {
            ctx.fillStyle = "rgba(0, 162, 255, 0.7)";
            ctx.fillRect(x, y, w, 2);
        }

        ctx.restore();
    }
}