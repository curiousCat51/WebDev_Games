import { createPlayerEntity } from '../entities/entityFactories.js';
import { syncEntityShapes } from '../Entities/physicsSystem.js';
import { getRegisteredLevels } from './levels.js';

/**
 * Verwaltet den Spielzustand, aktive Level und Status-Übergänge.
 */
export const createGameSession = (onStateChange) => {
  const state = {
    SAVE_KEY: 'inversion_savegame',
    status: 'TITLE', // 'TITLE' | 'MENU' | 'LEVEL_SELECT' | 'SETTINGS | 'PLAYING' | 'PAUSED' | 'COMPLETED' | 'GAME_OVER'
    currentLevelIndex: 0,
    currentLevel: null,
    unlockedLevelCount: 1,
    currentGoal: { x: 0, y: 0 },
    player: null,
    entities: [],
    gravityDirection: 1,
    playerLives: 3,
    score: 0,
    invulnerableTimer: 0,
    activeSpawnPoint: null,
    collectedKeys: [],
    nextLifeScoreTreshold: 100,
    hiddenScore: 0,
    activePowerUps: {
      superJump: 0,
      shield: 0
    }
  };

  const notifySubscribers = () => {
    if (onStateChange) {
      onStateChange({ ...state });
    }
  };

  const startNewGame = () => {
    state.score = 0;
    state.playerLives = 3;
    state.unlockedLevelCount = 1;
    saveProgress();
    loadLevel(0);
  }

  const continueGame = () => {
    hasSaveGame();
    state.unlockedLevelCount = localStorage.getItem("unlockedLevelCount");
    state.score = localStorage.getItem("score");
    state.playerLives = localStorage.getItem("playerLives");
    state.status = 'MENU';
  }

  const loadLevel = (levelIndex, playerLives = 3, score = 0, invulnerableTimer = 0) => {
    const levels = getRegisteredLevels();
    const level = levels[levelIndex];
    if (!level) return;

    state.currentLevelIndex = levelIndex;
    state.currentLevel = level;
    state.currentGoal.x = level.goalPoint.x;
    state.currentGoal.y = level.goalPoint.y;
    state.gravityDirection = 1;
    state.playerLives = playerLives;
    state.score = score;
    state.invulnerableTimer = invulnerableTimer;
    state.activeSpawnPoint = { ...level.spawnPoint };
    state.collectedKeys = [];
    state.player = createPlayerEntity('player', level.spawnPoint.x, level.spawnPoint.y);
    state.entities = [state.player, ...level.buildEntities()];
    // console.table(state.entities);
    state.entities.forEach(syncEntityShapes);
    state.status = 'PLAYING';
    notifySubscribers();
  };

  const startLevel = (levelIndex = 0) => loadLevel(levelIndex, 3, 0, 0);
  const restartLevel = () => loadLevel(state.currentLevelIndex);

  const nextLevel = () => {
    const levels = getRegisteredLevels();
    const nextIndex = (state.currentLevelIndex + 1) % levels.length;
    loadLevel(nextIndex, state.playerLives, state.score);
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
    const maxLives = 5;

    state.score += points;
    state.hiddenScore += points;

    while (state.hiddenScore >= state.nextLifeScoreTreshold && state.playerLives < maxLives)
    {
      state.nextLifeScoreTreshold += 100;
      addLives(1);
      state.hiddenScore -= 100;
    }

    notifySubscribers();
  }
  
  const setScore = (points) => {
    const maxLives = 5;
    state.score = points;
    state.hiddenScore = points;

    while (state.hiddenScore >= state.nextLifeScoreTreshold && state.playerLives < maxLives)
    {
      state.nextLifeScoreTreshold += 100;
      addLives(1);
      state.hiddenScore -= 100;
    }

    notifySubscribers();
  }

  const setCheckpoint = (position) => {
    state.activeSpawnPoint = { ...position };
    notifySubscribers();
  }

  const completeLevel = () => {
    state.status = 'COMPLETED';
    state.unlockedLevels = Math.max(state.unlockedLevels, state.currentLevelIndex + 2);
    saveProgress();
    notifySubscribers();
  }

  const damagePlayer = (damage = 1) => {

    if (state.invulnerableTimer === Infinity) return;
    if (state.invulnerableTimer > 0 || hasPowerUp('shield')) return;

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

  const hasPowerUp = (powerUpType) => (state.activePowerUps[powerUpType] || 0) > 0;

  const updateSessionTimers = (deltaTime) => {
    state.invulnerableTimer = Math.max(0, state.invulnerableTimer - deltaTime);

    Object.keys(state.activePowerUps).forEach((type) => {
      if (state.activePowerUps[type] > 0) {
        state.activePowerUps[type] = Math.max(0, state.activePowerUps[type] - deltaTime);
      }
    });
  }

  const collectKey = (keyId) => {
    state.collectedKeys.push(keyId);
    notifySubscribers();
  }

  const hasKey = (keyId) => {
    if (state.collectedKeys.includes(keyId)) return true;
  }

  const activatePowerUp = (powerUpType, durationFrames = 600) => {
    const currentRemaining = state.activePowerUps[powerUpType] || 0;
    state.activePowerUps[powerUpType] = Math.max(currentRemaining, durationFrames);
    notifySubscribers();
  }

  /**
   * Speichert die Session Daten in den localStorage
   */
  const saveProgress = () => {
    const SAVE_DATA = {
      unlockedLevelCount: state.unlockedLevelCount,
      score: state.score,
      playerLives: state.playerLives
    }

    Object.entries(SAVE_DATA).forEach(([key, value]) => {
      localStorage.setItem(key, String(value));
    })
  }

  /**
   * Prüft, ob ein Speicherstand existiert
   */
  const hasSaveGame = () => {
    return !localStorage.getItem("unlockedLevelCount") === null && !localStorage.getItem("score") === null && !localStorage.getItem("playerLives") === null;
  }

  const openSreen = (screenName) => {
    state.status = screenName;
    notifySubscribers();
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
    setCheckpoint,
    completeLevel,
    addLives,
    setLives,
    damagePlayer,
    hasPowerUp,
    updateSessionTimers,
    collectKey,
    hasKey,
    activatePowerUp,
    notifySubscribers,
    hasSaveGame,
    saveProgress,
    openSreen,
    startNewGame,
    continueGame
  };
};
