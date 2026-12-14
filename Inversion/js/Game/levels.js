import {
  createCrateEntity,
  createRampEntity,
  createHexPlatformEntity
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
  goalX: 1360,
  buildEntities: () => [
    ...createLevelBoundaries(1500, 600),
    createCrateEntity('intro-crate', 420, 520, 48, 48, false),
    createRampEntity('intro-ramp', 680, 520, 160, 80, 'bottom-right'),
    createCrateEntity('intro-ledge', 840, 520, 160, 80, true),
    createHexPlatformEntity('intro-hex', 1080, 420, 75, 22),
    createCrateEntity('goal-pedestal', 1380, 530, 80, 60, true)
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
  goalX: 2580,
  buildEntities: () => [
    ...createLevelBoundaries(2800, 650),
    // Abschnitt 1: Bodenmauer zwingt zum Wechsel an die Decke
    createCrateEntity('floor-blocker-1', 560, 430, 50, 360, true),
    createRampEntity('ceiling-ramp-1', 740, 80, 160, 80, 'top-right'),
    createCrateEntity('ceiling-step-1', 880, 95, 120, 110, true),
    // Abschnitt 2: Decken-Säule & Sechseck-Inseln
    createCrateEntity('ceiling-blocker-2', 1120, 210, 50, 340, true),
    createHexPlatformEntity('mid-hex-1', 1290, 360, 80, 24),
    createCrateEntity('lower-wall-2', 1480, 470, 45, 280, true),
    createHexPlatformEntity('mid-hex-2', 1620, 250, 80, 24),
    // Abschnitt 3: Gravitations-Kistenrätsel
    createCrateEntity('gravity-crate', 1840, 560, 48, 48, false),
    createCrateEntity('ceiling-ledge-puzzle', 2140, 115, 70, 150, true),
    createCrateEntity('floor-guard-3', 2050, 480, 45, 260, true),
    // Abschnitt 4: Ziel-Arena
    createRampEntity('final-floor-ramp', 2420, 570, 140, 80, 'bottom-right'),
    createCrateEntity('goal-pedestal', 2600, 560, 180, 60, true),
    createCrateEntity('goal-crate-1', 2580, 500, 40, 40, false),
    createCrateEntity('goal-crate-2', 2625, 500, 40, 40, false),
    createCrateEntity('goal-crate-3', 2602, 455, 40, 40, false)
  ]
});
