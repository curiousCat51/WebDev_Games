import { createCrateEntity } from '../entities/entityFactories.js';
import { syncEntityShapes } from '../Entities/physicsSystem.js';
import { decomposeShapeToWorldGeometry } from '../Geometry/shapeDecomposition.js';

/**
 * Initialisiert das Dev-Panel (links, Alt+D) und das Cheat-Panel (rechts, Alt+C).
 */
export const createDebugPanels = (session) => {
  const devPanel = document.getElementById('devPanel');
  const cheatPanel = document.getElementById('cheatPanel');
  const devStats = document.getElementById('devStats');

  const flags = {
    consoleFocus: false,
    showHitboxes: false,
    slowMotion: false,
    airGravity: false,
    superJump: false,
    zeroGravity: false,
    invincible: false
  };

  // Tastenkombinationen zum Ein-/Ausblenden der Panels
  window.addEventListener('keydown', (event) => {
    if (event.altKey && event.code === 'KeyD') {
      event.preventDefault();
      devPanel.classList.toggle('open');
    }
  });

  // Debug-Konsole
  const debugConsole = document.getElementById('console');
  let input = debugConsole.value;

  debugConsole.addEventListener('focus', (e) => {
    flags.consoleFocus = true;
  });

  debugConsole.addEventListener('blur', (e) => {
    flags.consoleFocus = false;
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && flags.consoleFocus) {
      input = debugConsole.value;
      debugConsole.value = '';

      var command = input.split(' ', 5);
      const state = session.getState();

      // Konsolen-Befehle
      switch(command[0])
      {
        case '/create':
        {
          switch(command[1])
          {
            case 'crate':
            {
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
            } break;
            // Default
          }
        } break;

        case '/hBox':
        {
          flags.showHitboxes = !flags.showHitboxes;
        } break;

        case '/sMotion':
        {
          flags.slowMotion = !flags.slowMotion;
        } break;

        case '/aGravity':
        {
          flags.airGravity = !flags.airGravity;
        } break;

        case '/sJump':
        {
          flags.superJump = !flags.superJump;
        } break;

        case '/zGravity':
        {
          flags.zeroGravity = !flags.zeroGravity;
        } break;

        case '/tp':
        {
          if (command[1] === 'toGoal')
          {
            const state = session.getState();
            if (state.player && state.currentLevel && state.status === 'PLAYING') {
              state.player.x = state.currentLevel.goalPoint.x - 25;
              state.player.y = state.currentLevel.goalPoint.y;
              state.player.velocityX = 0;
              state.player.velocityY = 0;
              syncEntityShapes(state.player);
            }
          } else if (command[1] === 'toPos')
          {
            const state = session.getState();
            const newPosition = command[2]?.split(':', 2);
            if (state.player && state.currentLevel && state.status === 'PLAYING')
            {
              state.player.x = parseFloat(newPosition[0]);
              state.player.y = parseFloat(newPosition[1]);
              state.player.velocityX = 0;
              state.player.velocityY = 0;
              syncEntityShapes(state.player);
            }
          }
        } break;

        case '/lSkip':
        {
          if (session.getState().status === 'PLAYING') 
          {
            session.nextLevel();
          }
        } break;

        case '/sLives':
        {
          session.setLives(parseInt(command[1]));
        } break;

        case '/sScore':
        {
          session.setScore(parseInt(command[1]));
        } break;

        case '/tDamage':
        {
          session.damagePlayer(parseInt(command[1]));
        } break;

        case '/invincible':
        {
          flags.invincible = !flags.invincible;

          session.getState().invulnerableTimer = flags.invincible ? Infinity : 0;
        } break;

        case '/gOver':
        {
          session.getState().status = 'GAME_OVER';
          session.notifySubscribers();
        } break;

        case '/gComplete':
        {
          session.getState().status = 'COMPLETED';
          session.notifySubscribers();
        } break;

        default:
        {
          console.log(`Ungültiger Befehl: ${command}`);
        }
      }
    }
  });

  const updateTelemetry = (player, fps) => {
    if (!devPanel.classList.contains('open') || !player) return;

    devStats.innerHTML = `
      FPS: ${Math.round(fps)}<br>
      Pos: ${Math.round(player.x)}, ${Math.round(player.y)}<br>
      Vel: ${player.velocityX.toFixed(1)}, ${player.velocityY.toFixed(1)}<br>
      Grounded: ${player.isGrounded},<br>
      Invincible: ${session.getState().invulnerableTimer === Infinity ? true : false}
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
