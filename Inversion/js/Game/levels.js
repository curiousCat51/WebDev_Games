import {
  createCrateEntity,
  createRampEntity,
  createHexPlatformEntity,
  createCoinEntity,
  createHazardZoneEntity,
  createMovingPlatformEntity,
  createEnemyEntity,
  createGoalFlagEntity
} from '../entities/entityFactories.js';

const createLevelBoundaries = (width, height) => [
  createCrateEntity('ground', width / 2, height - 20, width, 40, true),
  createCrateEntity('ceiling', width / 2, 20, width, 40, true),
  createCrateEntity('wall-left', 20, height / 2, 40, height, true),
  createCrateEntity('wall-right', width - 20, height / 2, 40, height, true)
];

const registeredLevels = [];

export const registerLevel = (levelDefinition) => {
  registeredLevels.push(levelDefinition);
};

export const getRegisteredLevels = () => [...registeredLevels];

// Level 1: Einstieg in Bewegung & Kistenschieben
registerLevel({
  id: 'level-1',
  name: '1. Grundlagen',
  width: 1500,
  height: 600,
  gravity: 0.55,
  spawnPoint: { x: 130, y: 480 },
  goalPoint: { x: 1320, y: 470 }, // Vor der Zielflagge bei (1380, 445)
  buildEntities: () => [
    ...createLevelBoundaries(1500, 600),
    createCrateEntity('intro-crate', 420, 520, 48, 48, false),
    createRampEntity('intro-ramp', 680, 520, 160, 80, 'bottom-right'),
    createCrateEntity('intro-ledge', 840, 520, 160, 80, true),
    createHexPlatformEntity('intro-hex', 1080, 420, 75, 22),
    createCrateEntity('goal-pedestal', 1380, 530, 80, 60, true),
    createGoalFlagEntity('goal-flag-1', 1380, 445)
  ]
});

// Level 2: Schwerkraft-Parcours mit Deckenlauf & Gravitations-Kistenrätsel
registerLevel({
  id: 'level-2',
  name: '2. Inversion',
  width: 2800,
  height: 650,
  gravity: 0.55,
  spawnPoint: { x: 140, y: 500 },
  goalPoint: { x: 2540, y: 500 }, // Vor der Zielflagge bei (2660, 475)
  buildEntities: () => [
    ...createLevelBoundaries(2800, 650),
    createCrateEntity('floor-blocker-1', 560, 430, 50, 360, true),
    createRampEntity('ceiling-ramp-1', 740, 80, 160, 80, 'top-right'),
    createCrateEntity('ceiling-step-1', 880, 95, 120, 110, true),
    createCrateEntity('ceiling-blocker-2', 1120, 210, 50, 340, true),
    createHexPlatformEntity('mid-hex-1', 1290, 360, 80, 24),
    createCrateEntity('lower-wall-2', 1480, 470, 45, 280, true),
    createHexPlatformEntity('mid-hex-2', 1620, 250, 80, 24),
    createCrateEntity('gravity-crate', 1840, 560, 48, 48, false),
    createCrateEntity('ceiling-ledge-puzzle', 2140, 115, 70, 150, true),
    createCrateEntity('floor-guard-3', 2050, 480, 45, 260, true),
    createRampEntity('final-floor-ramp', 2420, 570, 140, 80, 'bottom-right'),
    createCrateEntity('goal-pedestal', 2600, 560, 180, 60, true),
    createCrateEntity('goal-crate-1', 2570, 500, 40, 40, false),
    createCrateEntity('goal-crate-2', 2615, 500, 40, 40, false),
    createCrateEntity('goal-crate-3', 2592, 455, 40, 40, false),
    createGoalFlagEntity('goal-flag-2', 2660, 475)
  ]
});

// Level 3: Lücken und Plattformen in der Luft
registerLevel({
  id: 'level-3',
  name: '3. Traveler',
  width: 5000,
  height: 1200,
  gravity: 0.65,
  spawnPoint: { x: 200, y: 650 },
  goalPoint: { x: 2360, y: 470 }, // Vor der Zielflagge bei (2430, 445)
  buildEntities: () => [
    createCrateEntity('l3-ceiling', 2500, 20, 5000, 40, true),
    createCrateEntity('l3-wall-left', 20, 600, 40, 1200, true),
    createCrateEntity('l3-wall-right', 4980, 600, 40, 1200, true),

    createCrateEntity('l3-start-island', 275, 960, 550, 480, true),
    createCoinEntity('l3-coin-1', 420, 670, 10),
    createCoinEntity('l3-coin-2', 480, 670, 10),

    createHazardZoneEntity('l3-lava-pit-1', 950, 1160, 800, 80),
    createHexPlatformEntity('l3-air-hex-1', 730, 660, 75, 22),
    createCoinEntity('l3-coin-3', 730, 600, 15),
    createHexPlatformEntity('l3-air-hex-2', 960, 580, 75, 22),
    createCoinEntity('l3-coin-4', 960, 520, 15),
    createHexPlatformEntity('l3-air-hex-3', 1190, 500, 75, 22),
    createCoinEntity('l3-coin-5', 1190, 440, 15),

    createCrateEntity('l3-mid-island', 1600, 850, 500, 700, true),
    createCrateEntity('l3-mid-blocker', 1650, 360, 50, 280, true),
    createCoinEntity('l3-coin-6', 1550, 80, 20),
    createCoinEntity('l3-coin-7', 1650, 80, 20),
    createCoinEntity('l3-coin-8', 1750, 80, 20),

    createHazardZoneEntity('l3-lava-pit-2', 2200, 1160, 700, 80),
    createCrateEntity('l3-float-step-1', 1980, 420, 130, 24, true),
    createCoinEntity('l3-coin-9', 1980, 360, 15),
    createRampEntity('l3-float-ramp', 2180, 500, 140, 70, 'bottom-right'),
    createCoinEntity('l3-coin-10', 2210, 420, 25),

    createCrateEntity('l3-goal-island', 2430, 850, 220, 700, true),
    createGoalFlagEntity('goal-flag-3', 2430, 445)
  ]
});

// Level 4: Testlevel für horizontale & vertikale bewegliche Plattformen
registerLevel({
  id: 'level-4',
  name: '4. Aufzüge',
  width: 3200,
  height: 900,
  gravity: 0.55,
  spawnPoint: { x: 140, y: 740 },
  goalPoint: { x: 2920, y: 430 }, // Vor der Zielflagge bei (3000, 405)
  buildEntities: () => [
    createCrateEntity('l4-ceiling', 1600, 20, 3200, 40, true),
    createCrateEntity('l4-wall-left', 20, 450, 40, 900, true),
    createCrateEntity('l4-wall-right', 3180, 450, 40, 900, true),

    createCrateEntity('l4-start-island', 225, 850, 450, 100, true),

    createHazardZoneEntity('l4-lava-1', 800, 875, 700, 50),
    createMovingPlatformEntity('l4-h-plat-1', 550, 780, 130, 22, 'horizontal', 530, 1020, 2.2),
    createCoinEntity('l4-coin-1', 780, 720, 10),
    createCoinEntity('l4-coin-2', 840, 720, 10),

    createCrateEntity('l4-mid-tower', 1300, 680, 300, 440, true),
    createMovingPlatformEntity('l4-v-elevator-1', 1530, 450, 110, 22, 'vertical', 180, 460, 2.0),
    createCoinEntity('l4-coin-3', 1530, 320, 15),
    createCoinEntity('l4-coin-4', 1530, 240, 15),

    createCrateEntity('l4-high-ledge', 1760, 200, 220, 24, true),
    createCrateEntity('l4-sky-wall', 2050, 480, 50, 620, true),
    createMovingPlatformEntity('l4-ceiling-ferry', 2000, 110, 140, 22, 'horizontal', 1940, 2320, 2.5),
    createCoinEntity('l4-coin-5', 2130, 60, 20),

    createHazardZoneEntity('l4-lava-2', 2350, 875, 1100, 50),
    createMovingPlatformEntity('l4-sync-plat-1', 2450, 480, 115, 22, 'vertical', 350, 650, 2.4),
    createMovingPlatformEntity('l4-sync-plat-2', 2680, 650, 115, 22, 'vertical', 350, 650, 2.4),
    createCoinEntity('l4-coin-6', 2565, 450, 25),

    createCrateEntity('l4-goal-island', 2980, 680, 280, 440, true),
    createGoalFlagEntity('goal-flag-4', 3000, 405)
  ]
});

// Level 5: Testlevel für Gegner-Kollisionen
registerLevel({
  id: 'level-5',
  name: '5. Gegner-Test',
  width: 2400,
  height: 650,
  gravity: 0.55,
  spawnPoint: { x: 140, y: 520 },
  goalPoint: { x: 2180, y: 580 }, // Vor der Zielflagge bei (2250, 555)
  buildEntities: () => [
    ...createLevelBoundaries(2400, 650),

    createEnemyEntity('l5-enemy-ground-1', 500, 595, 360, 640, 1.2),
    createCoinEntity('l5-coin-1', 500, 520, 10),

    createCrateEntity('l5-step-platform', 820, 530, 110, 24, true),
    createCrateEntity('l5-enemy-ledge', 1050, 480, 280, 24, true),
    createEnemyEntity('l5-enemy-ledge-1', 1050, 454, 930, 1170, 1.8),
    createCoinEntity('l5-coin-2', 1050, 390, 20),

    createCrateEntity('l5-floor-wall', 1550, 490, 50, 240, true),
    createEnemyEntity('l5-enemy-ceiling-1', 1550, 54, 1380, 1720, 1.5),
    createCoinEntity('l5-coin-3', 1550, 120, 25),

    createEnemyEntity('l5-enemy-combo-1', 1920, 595, 1840, 2000, 1.4),
    createEnemyEntity('l5-enemy-combo-2', 2060, 595, 1980, 2140, 1.4),

    createGoalFlagEntity('goal-flag-5', 2250, 555)
  ]
});
