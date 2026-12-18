import { updatePhysicsWorld, renderAllEntities, syncEntityShapes, updateEntityBehaviours } from './Entities/physicsSystem.js';
import { createSideViewController } from './entities/sideViewController.js';
import { createGameSession } from './Game/gameSession.js';
import { createDebugPanels } from './Game/debugPanels.js';
import { createProjectileEntity } from './entities/entityFactories.js';

const canvas = document.getElementById('geometryCanvas');
const canvasContext = canvas.getContext('2d');

/**
 * ToDo:
 * - Geometrie-System:
 *    > Einheitliche Formen | fertig
 *    > Rotation | fertig
 *    > Kollisionsabfrage | fertig
 *    > Canvas Rederer | fertig
 * 
 * - Physik-System:
 *    > Sub-Stepping | fertig
 *    > Physikalische Eigenschaften | fertig
 *    > Schwerkraft Invertierung | fertig
 *    > Boden-/ Deckenerkennung | fertig
 * 
 * - Session & UI:
 *    > Spielzustände | fertig
 *    > Kamera-Verfolgung | fertig
 *    > Pause-Button | fertig
 *    > Einklappbare Seitenleiste Dev-Tools (Statistiken, Cheat-Konsole) | fertig
 * 
 * - Punkte & Leben:
 *    > Punktezähler | fertig
 *    > Lebensanzeige | fertig
 *    > Unverwundbarkeits-Timer + visuelles Feedback | fertig
 *    > Game-Over-Screen | fertig
 * 
 * - Münzen & Schadenszonen:
 *    > Einsammelbare Münzen | fertig
 *    > Lavabecken + Respawn | fertig
 * 
 * - Bewegliche Weltobjekte:
 *    > Horizontale/ Vertikale Aufzüge | fertig
 *    > Gegner mit Patroullieren & Stomp-Mechanik | fertig
 * 
 * - Checkpoints & Zielflagge:
 *    > Aktivierbare Checkpoints (Farbwechsel + Aktualisierung des Respawn-Punkts) | fertig
 *    > Visuelle Zielflagge am Level-Ende | fertig
 * 
 * - Schlüssel & verschlossene Türen:
 *    > Einsammelbare Schlüssel mit ID-Zuordnung | fertig
 *    > Türen (lassen sich mit passendem Schlüssel aufschließen) | fertig
 * 
 * - Power-Ups & 1-Up-System:
 *    > Seperate Power-Up-Timer | fertig
 *    > Automatische Lebensrückgewinnung bei genügend Punkten | fertig
 * 
 * - Shooter-Enemy & Projektile:
 *    > Stationärer Shooter | fertig
 *    > Projektil-Spawn/ Kollision | fertig
 * 
 * - Level-Überarbeitung & Kampagnen-Fortschritt:
 *    > Neues Overlay Design | in Bearbeitung !!!
 *    > Test-Level -> 3 große Level
 *    > Freischaltsystem
 *    > Persistent über Level hinweg
 * 
 * - Bilder/ Sprites ansttat Formen:
 *    > Formen dienen weiterhin als Hitboxen
 *    > Bilder/ Sprites pro Körperteil
 * 
 * - Animation & Blickverfolgung:
 *    > Blickverfolgung (Gegener/ Spieler schauen einander an, Spieler schaut in Richtung Ziel)
 *    > Bewegungsanimation (Laufen, Springen, Schweben, etc.)
 */

// UI-Overlays & Buttons
const titleOverlay = document.getElementById('titleOverlay');
const menuOverlay = document.getElementById('menuOverlay');
const levelSelectOverlay = document.getElementById('levelSelectOverlay');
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
  
  titleOverlay.classList.toggle('visible', state.status === 'TITLE');
  menuOverlay.classList.toggle('visible', state.status === 'MENU');
  levelSelectOverlay.classList.toggle('visible', state.status === 'LEVEL_SELECT');
  
  pauseOverlay.classList.toggle('visible', isPaused);
  completeOverlay.classList.toggle('visible', state.status === 'COMPLETED');
  gameOverOverlay.classList.toggle('visible', state.status === 'GAME_OVER');
  
  pauseButton.style.display = isActiveGame ? 'flex' : 'none';
  pauseButton.classList.toggle('is-paused', isPaused);
  pauseIcon.style.display = isPaused ? 'none' : 'block';
  playIcon.style.display = isPaused ? 'block' : 'none';
});

const debug = createDebugPanels(session);

const unlockedLevels = session.getState().unlockedLevels;

// Level-Buttons im Hauptmenü dynamisch aufbauen
session.getLevels().forEach((level, index) => {
  const button = document.createElement('button');
  button.textContent = level.name;
  button.disabled = index >= unlockedLevels;
  button.addEventListener('click', () => session.startLevel(index));
  levelButtonsContainer.appendChild(button);
});

// UI-Events verknüpfen
pauseButton.addEventListener('click', () => {
  session.togglePause();
  pauseButton.blur();
});

document.getElementById('backToMenuBtn').addEventListener('click', () => {
  session.openSreen('MENU');
});

document.getElementById('backToTitleBtn').addEventListener('click', () => {
  session.openSreen('TITLE');
});

document.getElementById('newGameBtn').addEventListener('click', () => {
  session.startLevel(0);
});

document.getElementById('continueGameBtn').addEventListener('click', () => {
  session.openSreen('MENU');
});

document.getElementById('levelSelect').addEventListener('click', () => {
  session.openSreen('LEVEL_SELECT');
})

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

const handleEntityCollision = (entityA, entityB, manifold) => {
  const isPlayerA = entityA.entityType === 'player';
  const isPlayerB = entityB.entityType === 'player';
  if (!isPlayerA && !isPlayerB) return;

  const player = isPlayerA ? entityA : entityB;
  const otherEntity = isPlayerA ? entityB : entityA;
  const state = session.getState();
  const { gravityDirection } = state;

  // 1. Münze einsammeln
  if (otherEntity.entityType === 'coin' && !otherEntity.metadata?.isCollected) {
    otherEntity.metadata.isCollected = true;
    session.addScore(otherEntity.metadata.value || 10);
  }

  // 2. Power-Up einsammeln (SuperJump, Schild, etc.)
  if (otherEntity.entityType === 'powerUp' && !otherEntity.metadata?.isCollected) {
    otherEntity.metadata.isCollected = true;
    session.activatePowerUp(
      otherEntity.metadata.powerUpType,
      otherEntity.metadata.duration || 600
    );
  }

  // 3. Schlüssel einsammeln
  if (otherEntity.entityType === 'key' && !otherEntity.metadata?.isCollected) {
    otherEntity.metadata.isCollected = true;
    session.collectKey(otherEntity.metadata.keyId);
  }

  // 4. Verschlossene Tür öffnen (falls passender Schlüssel vorhanden)
  if (otherEntity.entityType === 'lockedDoor' && !otherEntity.metadata?.isOpen) {
    if (session.hasKey(otherEntity.metadata.requiredKeyId)) {
      otherEntity.metadata.isOpen = true;
      session.addScore(25);
    }
  }

  // 5. Checkpoint aktivieren
  if (otherEntity.entityType === 'checkpoint' && !otherEntity.metadata?.isActivated) {
    otherEntity.metadata.isActivated = true;
    session.setCheckpoint({ x: otherEntity.x, y: otherEntity.y });

    // Fahnen-Dreieck (part 1) grün färben
    const flagShape = otherEntity.parts[1]?.shape;
    if (flagShape) {
      flagShape.fillColor = '#2ecc71';
      flagShape.strokeColor = '#1c7541';
    }
  }

  // 6. Zielflagge berührt -> Level geschafft
  if (otherEntity.entityType === 'goalFlag') {
    session.completeLevel();
  }

  // 7. Schadenszone (Lava) berührt -> Schaden + Respawn am aktiven Checkpoint
  if (otherEntity.entityType === 'hazardZone') {
    const livesBefore = state.playerLives;
    session.damagePlayer(otherEntity.metadata?.damage || 1);

    const updatedState = session.getState();
    if (updatedState.status === 'PLAYING' && updatedState.playerLives !== livesBefore) {
      const respawn = updatedState.activeSpawnPoint || updatedState.currentLevel.spawnPoint;
      player.x = respawn.x;
      player.y = respawn.y;
      player.velocityX = 0;
      player.velocityY = 0;
      updatedState.gravityDirection = 1;
      syncEntityShapes(player);
    }
  }

  // 8. Gegner & Schützen (Stomp von oben vs. Schaden von der Seite)
  if (
    (otherEntity.entityType === 'enemy' || otherEntity.entityType === 'shooterEnemy') &&
    !otherEntity.metadata?.isDefeated
  ) {
    const normalToEnemyY = isPlayerA ? manifold.normalY : -manifold.normalY;
    const isStompFromAbove = normalToEnemyY * gravityDirection > 0.55;

    if (isStompFromAbove) {
      otherEntity.metadata.isDefeated = true;
      session.addScore(otherEntity.metadata.points || 50);
      player.velocityY = -8.5 * gravityDirection;
    } else {
      session.damagePlayer(otherEntity.metadata.damage || 1);
    }
  }

  // 9. Feindliches Projektil trifft Spieler
  if (otherEntity.entityType === 'projectile' && !otherEntity.metadata?.isDestroyed) {
    otherEntity.metadata.isDestroyed = true;
    session.damagePlayer(otherEntity.metadata.damage || 1);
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
  const jumpMultiplier = debug.flags.superJump || session.hasPowerUp('superJump') ? 1.45 : 1;
  const isFlying = debug.flags.zeroGravity;

  controller.updatePlayerFromInput(player, deltaTime, gravityDirection, jumpMultiplier, isFlying, debug.flags.consoleFocus);

  session.updateSessionTimers(deltaTime);

  updateEntityBehaviours(entities, deltaTime, (x, y, velX, velY) => 
    createProjectileEntity(`proj-${Date.now()}-${Math.random()}}`, x, y, velX, velY)
  );

  const effectiveGravity = isFlying ? 0 : currentLevel.gravity * gravityDirection;
  updatePhysicsWorld(entities, deltaTime, effectiveGravity, handleEntityCollision);

  // Eingesammelte Münzen, Schlüssel, offene Türen & besiegte Gegner aus dem aktiven Level entfernen
  state.entities = state.entities.filter((entity) => !entity.metadata?.isCollected && !entity.metadata.isDefeated && !entity.metadata?.isOpen && !entity.metadata?.isDestroyed);

  session.checkLevelCompletion();
  updateCamera(player, currentLevel);

  // Spielfeld & Debug-Overlays zeichnen
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);

  const playerBodyShape = player.parts[0]?.shape;

  if (playerBodyShape)
  {
    const isBlinking = state.invulnerableTimer > 0 && Math.floor(state.invulnerableTimer / 6) % 2 === 0;
    playerBodyShape.fillColor = isBlinking ? '#e74c3c' : '#3498db';
    const hasShield = session.hasPowerUp('shield');
    playerBodyShape.strokeColor = hasShield ? '#00e5ff' : '#1d6fa5';
  }

  const playerVisorShape = player.parts[1]?.shape;

  if (playerVisorShape)
  {
    const hasSuperJump = session.hasPowerUp('superJump');

    playerVisorShape.fillColor = hasSuperJump ? '#2ecc71' : '#ecf0f1';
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
  canvasContext.fillText(
    `Keys: ${ session.getState().collectedKeys.length}`,
    12,
    58
  );

  debug.updateTelemetry(player, currentFps);

  requestAnimationFrame(gameLoop);
};

requestAnimationFrame(gameLoop);
