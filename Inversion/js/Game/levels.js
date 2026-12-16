import {
  createCrateEntity,
  createRampEntity,
  createHexPlatformEntity,
  createCoinEntity,
  createHazardZoneEntity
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

// Level 3: Lücken und Plattformen in der Luft
registerLevel({
  id: 'level-3',
  name: '3. Traveler',
  width: 5000,
  height: 1200,
  gravity: 0.65,
  spawnPoint: { x: 200, y: 650 },
  goalX: 2398,
  buildEntities: () => [
    // 1. Äußere Begrenzungen (Decke & Seitenwände – Boden bleibt offen für Abgründe!)
    createCrateEntity('l3-ceiling', 2500, 20, 5000, 40, true),
    createCrateEntity('l3-wall-left', 20, 600, 40, 1200, true),
    createCrateEntity('l3-wall-right', 4980, 600, 40, 1200, true),

    // 2. Start-Insel (x: 0 bis 550, Oberfläche bei y = 720)
    createCrateEntity('l3-start-island', 275, 960, 550, 480, true),
    createCoinEntity('l3-coin-1', 420, 670, 10),
    createCoinEntity('l3-coin-2', 480, 670, 10),

    // 3. Erste Schlucht (x: 550 bis 1350) mit Lavabecken unten & Luft-Plattformen
    createHazardZoneEntity('l3-lava-pit-1', 950, 1160, 800, 80),
    createHexPlatformEntity('l3-air-hex-1', 730, 660, 75, 22),
    createCoinEntity('l3-coin-3', 730, 600, 15),

    createHexPlatformEntity('l3-air-hex-2', 960, 580, 75, 22),
    createCoinEntity('l3-coin-4', 960, 520, 15),

    createHexPlatformEntity('l3-air-hex-3', 1190, 500, 75, 22),
    createCoinEntity('l3-coin-5', 1190, 440, 15),

    // 4. Mittel-Insel & Decken-Passage (x: 1350 bis 1850)
    // Hohe Wand blockiert den Weg unten -> per Gravitationsumkehr an die Decke!
    createCrateEntity('l3-mid-island', 1600, 850, 500, 700, true),
    createCrateEntity('l3-mid-blocker', 1650, 360, 50, 280, true),
    createCoinEntity('l3-coin-6', 1550, 80, 20),
    createCoinEntity('l3-coin-7', 1650, 80, 20),
    createCoinEntity('l3-coin-8', 1750, 80, 20),

    // 5. Zweite Schlucht mit schwebenden Stufen bis zum Ziel (x: 1850 bis 2550)
    createHazardZoneEntity('l3-lava-pit-2', 2200, 1160, 700, 80),
    createCrateEntity('l3-float-step-1', 1980, 420, 130, 24, true),
    createCoinEntity('l3-coin-9', 1980, 360, 15),

    createRampEntity('l3-float-ramp', 2180, 500, 140, 70, 'bottom-right'),
    createCoinEntity('l3-coin-10', 2210, 420, 25),

    // 6. Ziel-Plattform bei goalX: 2398
    createCrateEntity('l3-goal-island', 2430, 850, 220, 700, true),
    createCrateEntity('l3-goal-marker', 2420, 460, 40, 80, true)
  ]
});
