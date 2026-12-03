
export const canvas = document.getElementById("gameCanvas");
export const ctx = canvas.getContext("2d");

// Ursprüngliches Seitenverhältnis des Canvas
const ASPECT_RATIO = 480 / 680;

// Canvas dynamisch an den verfügbaren Viewport anpassen
export function resizeCanvas() {

    const container = canvas.parentElement.parentElement;
    const frame = canvas.parentElement;

    // Verfügbare Breite
    const availableWidth = container.clientWidth - 12;

    // Verfügbare Höhe unterhalb des oberen Canvas-Randes
    const availableHeight =
        window.innerHeight - frame.getBoundingClientRect().top - 24;

    // Größe unter Berücksichtigung des Seitenverhältnisses berechnen
    const width = Math.floor(
        Math.max(1, Math.min(
            availableWidth,
            availableHeight * ASPECT_RATIO
        ))
    );

    const height = Math.floor(width / ASPECT_RATIO);

    // Nur ändern, wenn sich die Größe tatsächlich verändert hat
    if (canvas.width !== width || canvas.height !== height) {

        document.documentElement.style.setProperty('--canvas-width', `${width}`);
        document.documentElement.style.setProperty('--canvas-height', `${height}`);

        canvas.width = getComputedStyle(canvas).getPropertyValue('--canvas-width').trim();
        canvas.height = getComputedStyle(canvas).getPropertyValue('--canvas-height').trim();
    }
}

// Auf Änderungen des Browserfensters reagieren
window.addEventListener("resize", resizeCanvas);

// Auch Änderungen der Containergröße erkennen
const resizeObserver = new ResizeObserver(() => {
    resizeCanvas();
});

resizeObserver.observe(canvas.parentElement.parentElement);

// Initiale Größe festlegen
resizeCanvas();

export function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawInfo(info){

    let posX = canvas.width / 2;
    let posY = canvas.height / 2;
    let maxWidth = canvas.width - 10;
    let lineHeight = 20;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.font = "bold 20px Arial, sans-serif";
    ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--portal-orange-strong-glow');
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--portal-blue-glow');
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const paragraphs = info.split('\n');

    for (let p = 0; p < paragraphs.length; p++) {
      const words = paragraphs[p].split(' ');
      let line = '';

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        // 2. Prüfen, ob die Zeile zu breit wird
        if (testWidth > maxWidth && n > 0) {
          ctx.fillText(line.trim(), posX, posY);
          ctx.strokeText(line.trim(), posX, posY);
          line = words[n] + ' ';
          posY += lineHeight; // Nach unten in die nächste Zeile rücken
        } else {
          line = testLine;
        }
      }
      
      // Restliche Wörter des Absatzes zeichnen
      ctx.fillText(line.trim(), posX, posY);
      ctx.strokeText(line.trim(), posX, posY);
      posY += lineHeight;
    }  
}

export function fillCircle(center, radius, startRadius, endRadius, color){
    ctx.beginPath();
    ctx.arc(center[0], center[1], radius, startRadius, Math.PI * endRadius);
    ctx.fillStyle = color;
    ctx.fill();
}