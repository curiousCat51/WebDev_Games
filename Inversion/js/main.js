import { updatePhysicsWorld, renderAllEntities, syncEntityShapes } from './Entities/physicsSystem.js';
import { createSideViewController } from './entities/sideViewController.js';
import { createGameSession } from './Game/gameSession.js';
import { createDebugPanels } from './Game/debugPanels.js';

const canvas = document.getElementById('geometryCanvas');
const canvasContext = canvas.getContext('2d');

// UI-Overlays & Buttons
const menuOverlay = document.getElementById('menuOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const completeOverlay = document.getElementById('completeOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const pauseButton = document.getElementById('pauseButton');
const pauseIcon = document.getElementById('pauseIcon');
const playIcon = document.getElementById('playIcon');
const levelButtonsContainer = document.getElementById('levelButtons');

// 1. Spiel-Session & UI-Synchronisation einrichten
const session = createGameSession((state) => {
  const isPaused = state.status === 'PAUSED';
  const isActiveGame = state.status === 'PLAYING' || isPaused;

  menuOverlay.classList.toggle('visible', state.status === 'MENU');
  pauseOverlay.classList.toggle('visible', isPaused);
  completeOverlay.classList.toggle('visible', state.status === 'COMPLETED');
  gameOverOverlay.classList.toggle('visible', state.status === 'GAME_OVER');

  pauseButton.style.display = isActiveGame ? 'flex' : 'none';
  pauseButton.classList.toggle('is-paused', isPaused);
  pauseIcon.style.display = isPaused ? 'none' : 'block';
  playIcon.style.display = isPaused ? 'block' : 'none';
});

const debug = createDebugPanels(session);

// Level-Buttons im Hauptmenü dynamisch aufbauen
session.getLevels().forEach((level, index) => {
  const button = document.createElement('button');
  button.textContent = level.name;
  button.addEventListener('click', () => session.startLevel(index));
  levelButtonsContainer.appendChild(button);
});

// UI-Events verknüpfen
pauseButton.addEventListener('click', () => {
  session.togglePause();
  pauseButton.blur();
});

document.getElementById('resumeBtn').addEventListener('click', session.togglePause);
document.getElementById('restartBtn').addEventListener('click', session.restartLevel);
document.getElementById('quitBtn').addEventListener('click', session.quitToMenu);
document.getElementById('nextLevelBtn').addEventListener('click', session.nextLevel);
document.getElementById('completeMenuBtn').addEventListener('click', session.quitToMenu);
document.getElementById('gameOverRestartBtn')?.addEventListener('click', session.restartLevel);
document.getElementById('gameOverMenuBtn')?.addEventListener('click', session.quitToMenu);

// Globale Tastatur-Shortcuts
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;

  if ((event.code === 'KeyP' || event.code === 'Escape') && !debug.flags.consoleFocus && session.getState().status !== 'MENU') {
    session.togglePause();
  } else if ((event.code === 'KeyG') && !debug.flags.consoleFocus && session.getState().status !== 'MENU') {
    session.toggleGravity(debug.flags.airGravity);
  } else if ((event.code === 'KeyR') && !debug.flags.consoleFocus && session.getState().status !== 'MENU') {
    session.restartLevel();
  }
});

// 2. Steuerung & Kamera
const controller = createSideViewController(0.85, 11.5);
const camera = { x: 0, y: 0 };

const updateCamera = (player, level) => {
  const targetX = player.x - canvas.width * 0.35;
  const targetY = player.y - canvas.height * 0.55;

  camera.x += (targetX - camera.x) * 0.1;
  camera.y += (targetY - camera.y) * 0.1;

  camera.x = Math.max(0, Math.min(level.width - canvas.width, camera.x));
  camera.y = Math.max(0, Math.min(level.height - canvas.height, camera.y));
};

// 3. Haupt-Spielschleife
let previousTimestamp = 0;

const handleEntityCollision = (entityA, entityB) => {
  const isPlayerA = entityA.entityType === 'player';
  const isPlayerB = entityB.entityType === 'player';
  if (!isPlayerA && !isPlayerB) return;

  const otherEntity = isPlayerA ? entityB : entityA;

  // Münze einsammeln
  if (otherEntity.entityType === 'coin' && !otherEntity.metadata?.isCollected)
  {
    otherEntity.metadata.isCollected = true;
    session.addScore(otherEntity.metadata.value || 10);
  }

  // Schadenszone (Lava) berührt
  if (otherEntity.entityType === 'hazardZone')
  {
    const livesBefore = session.getState().playerLives;
    session.damagePlayer(otherEntity.metadata?.damage || 1);

    // Wenn der Spieler noch lebt, an den Level-Startpunkt zurücksetzen
    const currentState = session.getState();
    if (currentState.status === 'PLAYING' && currentState.playerLives < livesBefore)
    {
      currentState.player.x = currentState.currentLevel.spawnPoint.x;
      currentState.player.y = currentState.currentLevel.spawnPoint.y;
      currentState.player.velocityX = 0;
      currentState.player.velocityY = 0;

      currentState.gravityDirection = 1;
      syncEntityShapes(currentState.player);
    }
  }
};

const gameLoop = (timestamp) => {
  const state = session.getState();

  if (state.status !== 'PLAYING') {
    previousTimestamp = 0;
    requestAnimationFrame(gameLoop);
    return;
  }

  const rawDelta = previousTimestamp ? Math.min((timestamp - previousTimestamp) / 16.67, 2) : 1;
  const currentFps = rawDelta > 0 ? 60 / rawDelta : 60;
  const deltaTime = debug.flags.slowMotion ? rawDelta * 0.3 : rawDelta;
  previousTimestamp = timestamp;

  const { player, currentLevel, entities, gravityDirection } = state;

  // Spieler-Eingaben & Physik aktualisieren
  const jumpMultiplier = debug.flags.superJump ? 1.45 : 1;
  const isFlying = debug.flags.zeroGravity;

  controller.updatePlayerFromInput(player, deltaTime, gravityDirection, jumpMultiplier, isFlying, debug.flags.consoleFocus);

  session.updateSessionTimers(deltaTime);

  const effectiveGravity = isFlying ? 0 : currentLevel.gravity * gravityDirection;
  updatePhysicsWorld(entities, deltaTime, effectiveGravity, handleEntityCollision);

  // Eingesammelte Münzen aus dem aktiven Level entfernen
  state.entities = state.entities.filter((entity) => !entity.metadata?.isCollected);

  session.checkLevelCompletion();
  updateCamera(player, currentLevel);

  // Spielfeld & Debug-Overlays zeichnen
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);

  const playerBodyShape = player.parts[0]?.shape;

  if (playerBodyShape)
  {
    const isBlinking = state.invulnerableTimer > 0 && Math.floor(state.invulnerableTimer / 6) % 2 === 0;
    playerBodyShape.fillColor = isBlinking ? '#e74c3c' : '#3498db';
  }

  canvasContext.save();
  canvasContext.translate(-camera.x, -camera.y);
  renderAllEntities(canvasContext, entities);
  debug.renderDebugOverlay(canvasContext, entities);
  canvasContext.restore();

  // HUD-Anzeige oben links
  canvasContext.fillStyle = '#2c3e50';
  canvasContext.font = 'bold 12px sans-serif';
  canvasContext.fillText(
    `${currentLevel.name} | [</>] Laufen | [Space] Springen | [G] Schwerkraft (${gravityDirection === 1 ? 'Unten' : 'Oben'})`,
    12,
    22
  );
  canvasContext.fillText(
    `Lives: ${ session.getState().playerLives }`,
    12,
    34
  );
  canvasContext.fillText(
    `Score: ${ session.getState().score }`,
    12,
    46
  );

  debug.updateTelemetry(player, currentFps);

  requestAnimationFrame(gameLoop);
};

requestAnimationFrame(gameLoop);
