import { createPlayerEntity } from '../entities/entityFactories.js';
import { syncEntityShapes } from '../Entities/physicsSystem.js';
import { getRegisteredLevels } from './levels.js';

/**
 * Verwaltet den Spielzustand, aktive Level und Status-Übergänge.
 */
export const createGameSession = (onStateChange) => {
  const state = {
    status: 'MENU', // 'MENU' | 'PLAYING' | 'PAUSED' | 'COMPLETED' | 'GAME_OVER'
    currentLevelIndex: 0,
    currentLevel: null,
    player: null,
    entities: [],
    gravityDirection: 1,
    playerLives: 3,
    score: 0,
    invulnerableTimer: 0
  };

  const notifySubscribers = () => {
    if (onStateChange) {
      onStateChange({ ...state });
    }
  };

  const loadLevel = (levelIndex, playerLives = 3, score = 0, invulnerableTimer = 0) => {
    const levels = getRegisteredLevels();
    const level = levels[levelIndex];
    if (!level) return;

    state.currentLevelIndex = levelIndex;
    state.currentLevel = level;
    state.gravityDirection = 1;
    state.playerLives = playerLives;
    state.score = score;
    state.invulnerableTimer = invulnerableTimer;
    state.player = createPlayerEntity('player', level.spawnPoint.x, level.spawnPoint.y);
    state.entities = [state.player, ...level.buildEntities()];
    state.entities.forEach(syncEntityShapes);
    state.status = 'PLAYING';
    notifySubscribers();
  };

  const startLevel = (levelIndex = 0) => loadLevel(levelIndex, 3, 0, 0);
  const restartLevel = () => loadLevel(state.currentLevelIndex);

  const nextLevel = () => {
    const levels = getRegisteredLevels();
    const nextIndex = (state.currentLevelIndex + 1) % levels.length;
    loadLevel(nextIndex);
  };

  const togglePause = () => {
    if (state.status === 'PLAYING') {
      state.status = 'PAUSED';
      notifySubscribers();
    } else if (state.status === 'PAUSED') {
      state.status = 'PLAYING';
      notifySubscribers();
    }
  };

  const quitToMenu = () => {
    state.status = 'MENU';
    state.entities = [];
    state.player = null;
    notifySubscribers();
  };

  const toggleGravity = (allowMidAir = false) => {
    if (state.status !== 'PLAYING' || !state.player) return;

    if (state.player.isGrounded || allowMidAir) {
      state.gravityDirection *= -1;
      state.player.isGrounded = false;
      notifySubscribers();
    }
  };

  const checkLevelCompletion = () => {
    if (state.status !== 'PLAYING' || !state.player || !state.currentLevel) return;

    if (state.player.x >= state.currentLevel.goalX) {
      state.status = 'COMPLETED';
      notifySubscribers();
    }
  };

  const addScore = (points) => {
    state.score += points;
    notifySubscribers();
  }
  
  const setScore = (points) => {
    state.score = points;
    notifySubscribers();
  }

  const damagePlayer = (damage = 1) => {
    if (state.invulnerableTimer === Infinity) return;
    if (state.invulnerableTimer > 0) return;

    state.playerLives -= damage;
    state.invulnerableTimer = 90;
    console.log(`Es wurde ${damage} Schaden genommen`);
    notifySubscribers();

    if (state.playerLives <= 0) {
      state.status = 'GAME_OVER';
      notifySubscribers();
      return;
    }
  }

  const addLives = (lives) => {
    state.playerLives += lives;
    notifySubscribers();
  }

  const setLives = (lives) => {
    state.playerLives = lives;
    notifySubscribers();
  }

  const updateSessionTimers = (deltaTime) => {
    if (state.invulnerableTimer === Infinity)
    {
      return;
    }
    state.invulnerableTimer = Math.max(0, state.invulnerableTimer - deltaTime);
  }

  return {
    getState: () => state,
    getLevels: getRegisteredLevels,
    getScore: state.score,
    getLives: state.playerLives,
    startLevel,
    restartLevel,
    nextLevel,
    togglePause,
    quitToMenu,
    toggleGravity,
    checkLevelCompletion,
    addScore,
    setScore,
    addLives,
    setLives,
    damagePlayer,
    updateSessionTimers
  };
};
