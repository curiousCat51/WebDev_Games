/**
 * canvas.js
 * Verwaltet das HTML5-Canvas, dynamische Skalierung im Breitbild-Portal-Format
 * und Zeichenroutinen. Enthält Node.js-Umgebungsprüfungen für automatisierte Tests.
 */

export const canvas = typeof document !== "undefined" ? document.getElementById("gameCanvas") : null;
export const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;

// Modernes, spielfreundliches Breitbild-Seitenverhältnis (Breite / Höhe = 4:3)
const ASPECT_RATIO = 4 / 3;

// Canvas dynamisch an den verfügbaren Viewport anpassen
export function resizeCanvas() {
    if (!canvas || !canvas.parentElement || typeof window === "undefined") return;

    const frame = canvas.parentElement;
    const container = frame.parentElement;
    if (!container || !frame) return;

    // Verfügbare Breite im Inhaltsbereich (mit Sicherheitsabstand)
    const availableWidth = Math.max(300, container.clientWidth - 24);

    // Verfügbare Höhe unter Berücksichtigung des oberen Fensterrands
    const topOffset = frame.getBoundingClientRect().top;
    const availableHeight = Math.max(300, window.innerHeight - topOffset - 40);

    // Größe unter optimaler Ausnutzung des Seitenverhältnisses berechnen
    let width = Math.floor(
        Math.min(
            availableWidth,
            availableHeight * ASPECT_RATIO
        )
    );

    // Obergrenze für gestochen scharfe Lesbarkeit festlegen
    width = Math.max(480, Math.min(1280, width));
    let height = Math.floor(width / ASPECT_RATIO);

    // Falls die Höhe den Viewport übersteigt, nach der Höhe deckeln
    if (height > availableHeight && availableHeight > 250) {
        height = Math.floor(availableHeight);
        width = Math.floor(height * ASPECT_RATIO);
    }

    // Nur ändern, wenn sich die Dimensionen tatsächlich verändert haben
    if (canvas.width !== width || canvas.height !== height) {
        document.documentElement.style.setProperty('--canvas-width', `${width}px`);
        document.documentElement.style.setProperty('--canvas-height', `${height}px`);

        canvas.width = width;
        canvas.height = height;
    }
}

// Browser-spezifische Resize-Listener
if (typeof window !== "undefined") {
    window.addEventListener("resize", resizeCanvas);

    if (typeof ResizeObserver !== "undefined" && canvas && canvas.parentElement && canvas.parentElement.parentElement) {
        const resizeObserver = new ResizeObserver(() => {
            resizeCanvas();
        });
        resizeObserver.observe(canvas.parentElement.parentElement);
    }

    // Initiale Größenanpassung
    resizeCanvas();
}

export function clearCanvas() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawInfo(info) {
    if (!ctx || !canvas) return;

    let posX = canvas.width / 2;
    let posY = canvas.height / 2 - 20;
    let maxWidth = canvas.width - 60;
    let lineHeight = 30;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.font = "bold 22px 'Courier New', Consolas, monospace";
    ctx.strokeStyle = "#ff7b00";
    ctx.fillStyle = "#00a2ff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const paragraphs = info.split('\n');

    for (let p = 0; p < paragraphs.length; p++) {
        const words = paragraphs[p].split(' ');
        let line = '';

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);

            if (metrics.width > maxWidth && n > 0) {
                ctx.fillText(line.trim(), posX, posY);
                ctx.strokeText(line.trim(), posX, posY);
                line = words[n] + ' ';
                posY += lineHeight;
            } else {
                line = testLine;
            }
        }

        ctx.fillText(line.trim(), posX, posY);
        ctx.strokeText(line.trim(), posX, posY);
        posY += lineHeight;
    }
}

export function fillCircle(center, radius, startRadius, endRadius, color) {
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(center[0], center[1], radius, startRadius, Math.PI * endRadius);
    ctx.fillStyle = color;
    ctx.fill();
}