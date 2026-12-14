import { createCrateEntity } from '../entities/entityFactories.js';
import { syncEntityShapes } from '../entities/physicsSystem.js';
import { decomposeShapeToWorldGeometry } from '../Geometry/shapeDecomposition.js';

/**
 * Initialisiert das Dev-Panel (links, Alt+D) und das Cheat-Panel (rechts, Alt+C).
 */
export const createDebugPanels = (session) => {
  const devPanel = document.getElementById('devPanel');
  const cheatPanel = document.getElementById('cheatPanel');
  const devStats = document.getElementById('devStats');

  const flags = {
    showHitboxes: false,
    slowMotion: false,
    airGravity: false,
    superJump: false,
    zeroGravity: false
  };

  // Tastenkombinationen zum Ein-/Ausblenden der Panels
  window.addEventListener('keydown', (event) => {
    if (event.altKey && event.code === 'KeyD') {
      event.preventDefault();
      devPanel.classList.toggle('open');
    }
    if (event.altKey && event.code === 'KeyC') {
      event.preventDefault();
      cheatPanel.classList.toggle('open');
    }
  });

  // Dev-Tools binden
  document.getElementById('toggleHitboxes').addEventListener('change', (e) => {
    flags.showHitboxes = e.target.checked;
    e.target.blur();
  });

  document.getElementById('toggleSlowMo').addEventListener('change', (e) => {
    flags.slowMotion = e.target.checked;
    e.target.blur();
  });

  document.getElementById('spawnCrateBtn').addEventListener('click', (e) => {
    const state = session.getState();
    if (state.player && state.status === 'PLAYING') {
      const crate = createCrateEntity(
        `dev-crate-${Date.now()}`,
        state.player.x + 55,
        state.player.y - 15,
        42,
        42,
        false
      );
      syncEntityShapes(crate);
      state.entities.push(crate);
    }
    e.target.blur();
  });

  // Cheats binden
  document.getElementById('cheatAirGravity').addEventListener('change', (e) => {
    flags.airGravity = e.target.checked;
    e.target.blur();
  });

  document.getElementById('cheatSuperJump').addEventListener('change', (e) => {
    flags.superJump = e.target.checked;
    e.target.blur();
  });

  document.getElementById('cheatZeroGravity').addEventListener('change', (e) => {
    flags.zeroGravity = e.target.checked;
    e.target.blur();
  });

  document.getElementById('cheatTeleportGoalBtn').addEventListener('click', (e) => {
    const state = session.getState();
    if (state.player && state.currentLevel && state.status === 'PLAYING') {
      state.player.x = state.currentLevel.goalX - 25;
      state.player.velocityX = 0;
      state.player.velocityY = 0;
      syncEntityShapes(state.player);
    }
    e.target.blur();
  });

  document.getElementById('cheatNextLevelBtn').addEventListener('click', (e) => {
    if (session.getState().status === 'PLAYING') {
      session.nextLevel();
    }
    e.target.blur();
  });

  const updateTelemetry = (player, fps) => {
    if (!devPanel.classList.contains('open') || !player) return;

    devStats.innerHTML = `
      FPS: ${Math.round(fps)}<br>
      Pos: ${Math.round(player.x)}, ${Math.round(player.y)}<br>
      Vel: ${player.velocityX.toFixed(1)}, ${player.velocityY.toFixed(1)}<br>
      Grounded: ${player.isGrounded}
    `;
  };

  const renderDebugOverlay = (canvasContext, entities) => {
    if (!flags.showHitboxes) return;

    canvasContext.save();
    entities.forEach((entity) => {
      // Entity-Mittelpunkt markieren
      canvasContext.fillStyle = '#ff0055';
      canvasContext.fillRect(entity.x - 3, entity.y - 3, 6, 6);

      // Alle zerlegten Welt-Eckpunkte grün markieren
      entity.parts.forEach((part) => {
        const geometry = decomposeShapeToWorldGeometry(part.shape);
        const points = geometry.worldVertices || geometry.capCenters || [];
        canvasContext.fillStyle = '#00ff88';
        points.forEach((point) => canvasContext.fillRect(point.x - 2, point.y - 2, 4, 4));
      });
    });
    canvasContext.restore();
  };

  return {
    flags,
    updateTelemetry,
    renderDebugOverlay
  };
};
