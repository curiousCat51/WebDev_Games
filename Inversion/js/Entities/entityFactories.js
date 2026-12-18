import { registerShapeDecomposer } from '../Geometry/shapeDecomposition.js';
import {
  createRectangleShape,
  createCapsuleShape,
  createTriangleShape,
  createPolygonShape,
  createLineShape
} from '../Geometry/shapeFactories.js';

/**
 * Basis-Factory für jedes physikalische Spielobjekt.
 */
export const createEntity = ({
  id,
  entityType,
  x = 0,
  y = 0,
  rotationRadians = 0,
  mass = 1,
  isStatic = false,
  isSensor = false,
  restitution = 0.2,
  friction = 0.9,
  parts = [],
  metadata = {}
}) => ({
  id,
  entityType,
  x,
  y,
  rotationRadians,
  velocityX: 0,
  velocityY: 0,
  angularVelocity: 0,
  mass: isStatic ? Infinity : mass,
  inverseMass: isStatic || mass === 0 ? 0 : 1 / mass,
  isStatic,
  isSensor,
  isGrounded: false,
  restitution,
  friction,
  parts,
  metadata
});

// Erweiterbare Blueprint-Registry für Spielobjekte
const entityBlueprints = new Map();

export const registerEntityBlueprint = (type, builderFn) => {
  entityBlueprints.set(type, builderFn);
};

export const spawnEntityFromBlueprint = (type, id, x, y, options = {}) => {
  const builder = entityBlueprints.get(type);
  if (!builder) {
    throw new Error(`Unbekannter Entity-Typ "${type}".`);
  }
  return builder(id, x, y, options);
};

// --- Standard-Blueprints registrieren ---

export const createPlayerEntity = (id, x, y) =>
  createEntity({
    id,
    entityType: 'player',
    x,
    y,
    mass: 2,
    restitution: 0.05,
    friction: 0.88,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: Math.PI / 2,
        shape: createCapsuleShape(x, y, 24, 14, Math.PI / 2, {
          fillColor: '#3498db',
          strokeColor: '#1d6fa5',
          strokeWidth: 2
        })
      },
      {
        offsetX: 12,
        offsetY: -10,
        offsetRotation: Math.PI / 2,
        shape: createTriangleShape(
          x + 12,
          y - 10,
          { x: 0, y: -7 },
          { x: 6, y: 5 },
          { x: -6, y: 5 },
          Math.PI / 2,
          { fillColor: '#ecf0f1', strokeColor: '#2c3e50', strokeWidth: 1.5 }
        )
      }
    ]
  });

export const createCrateEntity = (id, x, y, width = 50, height = 50, isStatic = false) =>
  createEntity({
    id,
    entityType: 'crate',
    x,
    y,
    mass: 4,
    isStatic,
    restitution: 0.15,
    friction: 0.9,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, width, height, 0, {
          fillColor: isStatic ? '#7f8c8d' : '#e67e22',
          strokeColor: '#2c3e50',
          strokeWidth: 2
        })
      }
    ]
  });

export const createRampEntity = (id, x, y, width, height, orientation = 'bottom-right') => {
  const halfW = width / 2;
  const halfH = height / 2;

  const vertexPresets = {
    'bottom-right': [{ x: -halfW, y: halfH }, { x: halfW, y: halfH }, { x: halfW, y: -halfH }],
    'bottom-left': [{ x: -halfW, y: halfH }, { x: halfW, y: halfH }, { x: -halfW, y: -halfH }],
    'top-right': [{ x: -halfW, y: -halfH }, { x: halfW, y: -halfH }, { x: halfW, y: halfH }],
    'top-left': [{ x: -halfW, y: -halfH }, { x: halfW, y: -halfH }, { x: -halfW, y: halfH }]
  };

  const vertices = vertexPresets[orientation] || vertexPresets['bottom-right'];

  return createEntity({
    id,
    entityType: 'ramp',
    x,
    y,
    isStatic: true,
    restitution: 0.1,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        shape: createTriangleShape(x, y, vertices[0], vertices[1], vertices[2], 0, {
          fillColor: '#16a085',
          strokeColor: '#0e6655',
          strokeWidth: 2
        })
      }
    ]
  });
};

export const createHexPlatformEntity = (id, x, y, radiusX, radiusY) =>
  createEntity({
    id,
    entityType: 'platform',
    x,
    y,
    isStatic: true,
    restitution: 0.15,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        shape: createPolygonShape(
          x,
          y,
          [
            { x: -radiusX * 0.6, y: -radiusY },
            { x: radiusX * 0.6, y: -radiusY },
            { x: radiusX, y: 0 },
            { x: radiusX * 0.6, y: radiusY },
            { x: -radiusX * 0.6, y: radiusY },
            { x: -radiusX, y: 0 }
          ],
          0,
          { fillColor: '#8e44ad', strokeColor: '#5b2c6f', strokeWidth: 2 }
        )
      }
    ]
  });

export const createCoinEntity = (id, x, y, value = 10) =>
  createEntity({
    id,
    entityType: 'coin',
    x,
    y,
    isSensor: true,
    isStatic: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: Math.PI / 2,
        shape: createCapsuleShape(x, y, 10, 5, 0,
          {
            fillColor: '#d6c50b',
            strokeColor: '#7f7505',
            strokeWidth: 1
          }
        )
      }
    ],
    metadata: { 
      value: value,
      isCollected: false
     }
  });

// Gefahrenzonen, welche dem Spieler Schaden zufügen
export const createHazardZoneEntity = (id, x, y, width, height) =>
  createEntity({
    id,
    entityType: 'hazardZone',
    x,
    y,
    isSensor: true,
    isStatic: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, width, height, 0, {
          fillColor: '#e30c0c',
          strokeColor: '#600202',
          strokeWidth: 2
        })
      }
    ],
    metadata: { 
      damage: 1 
    }
  });

// Bewegliche Plattformen
export const createMovingPlatformEntity = (
  id,
  x,
  y,
  width,
  height,
  axis,
  minPos,
  maxPos,
  speed = 2
) => 
  createEntity({
    id,
    entityType: 'movingPlatform',
    x,
    y,
    isSensor: false,
    isStatic: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, width, height, 0, {
          fillColor: '#000000',
          strokeColor: '#ffffff',
          strokeWidth: 2
        })
      }
    ],
    metadata: {
      axis,
      minPos,
      maxPos,
      speed,
      direction: 1, // 1 = vorwärts (rechts/unten), -1 = rückwärts (links/oben)
      deltaX: 0,
      deltaY: 0
    }
  });

// Gegner
export const createEnemyEntity = (id, x, y, minPos, maxPos, speed = 1.5) =>
  createEntity({
    id,
    entityType: 'enemy',
    x,
    y,
    isStatic: false,
    isSensor: false,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createCapsuleShape(x, y, 24, 14, 0, {
          fillColor: '#ff0000',
          strokeColor: '#470179',
          strokeWidth: 5
        })
      }
    ],
    metadata: {
      axis: 'horizontal',
      minPos,
      maxPos,
      speed,
      direction: 1,
      isDefeated: false,
      damage: 1,
      points: 50
    }
  });

export const createGoalFlagEntity = (id, x, y) =>
  createEntity({
    id,
    entityType: 'goalFlag',
    x,
    y,
    isSensor: true,
    isStatic: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 6, 110, 0, {
          fillColor: '#6c6c6c',
          strokeColor: '#5a5a5a',
          strokeWidth: 1
        })
      },
      {
        offsetX: 20,
        offsetY: -38,
        offsetRotation: 0,
        shape: createTriangleShape(x, y, { x: -17, y: -12 }, { x: 17, y: 0 }, { x: -17, y: 12 }, 0, {
          fillColor: 'rgb(0, 160, 29)',
          strokeColor: 'rgb(5, 62, 2)',
          strokeWidth: 1
        })
      },
      {
        offsetX: 0,
        offsetY: -58,
        offsetRotation: 0,
        shape: createCapsuleShape(x, y, 1, 1.5, 0, {
          fillColor: 'rgb(255, 239, 15)',
          strokeColor: 'rgb(139, 154, 0)',
          strokeWidth: 0.5
        })
      }
    ]
  });

  /*
  Erstellt einen Checkpoint in Form eines Flaggenmasts
  */
export const createCheckpointEntity = (id, x, y) =>
  createEntity({
    id,
    entityType: 'checkpoint',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 5, 60, 0, {
          fillColor: '#6c6c6c',
          strokeColor: '#5a5a5a',
          strokeWidth: 1
        })
      },
      {
        offsetX: 14,
        offsetY: -18,
        offsetRotation: 0,
        shape: createTriangleShape(x, y, { x: -17, y: -12 }, { x: 17, y: 0 }, { x: -17, y: 12}, 0, {
          fillColor: '#e74c3c',
          strokeColor: '#8b342a',
          strokeWidth: 0.5
        })
      }
    ],
    metadata: {
      isActivated: false
    }
  });

/*
  Erstellt einen Schlüssel-Entity
*/
export const createKeyEntity = (id, x, y, keyId, color = '#f1c40f') =>
  createEntity({
    id,
    entityType: 'key',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      {
        offsetX: -8,
        offsetY: 0,
        offsetRotation: Math.Pi / 2,
        shape: createCapsuleShape(x, y, 4, 6, Math.PI / 2, {
          fillColor: color,
          strokeColor: '#2c3e50',
          strokeWidth: 1.5
        })
      },
      {
        offsetX: 3,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 14, 3.5, 0, {
          fillColor: color,
          strokeColor: '#2c3e50',
          strokeWidth: 1.5
        })
      },
      {
        offsetX: 7,
        offsetY: 3.5,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 5, 4, 0, {
          fillColor: color,
          strokeColor: '#2c3e50',
          strokeWidth: 1.5
        })
      }
    ],
    metadata: {
      keyId,
      isCollected: false
    }
  });

/*
  Erstellt eine Tür-Entity
*/
export const createLockedDoorEntity = (id, x, y, width, height, requiredKeyId, color = '#f1c40f') =>
  createEntity({
    id,
    entityType: 'lockedDoor',
    x,
    y,
    isStatic: true,
    isSensor: false,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, width, height, 0, {
          fillColor: color,
          strokeColor: '#2c3e50',
          strokeWidth: 2.5
        })
      },
      {
        offsetX: 0,
        offsetY: -3,
        offsetRotation: 0,
        shape: createCapsuleShape(x, y, 0.5, 4, 0, {
          fillColor: '#1e1e2e',
          strokeColor: '#1e1e2e',
          strokeWidth: 0
        })
      },
      {
        offsetX: 0,
        offsetY: 4,
        offsetRotation: 0,
        shape: createTriangleShape(
          x,
          y,
          { x: 0, y: -5 },
          { x: 4.5, y: 5 },
          { x: -4.5, y: 5 },
          0,
          { fillColor: '#1e1e2e', strokeColor: '#1e1e2e', strokeWidth: 0 }
        )
      }
    ],
    metadata: {
      isOpen: false,
      requiredKeyId
    }
  });

/**
 * Power-Jump Power-Up
 */
export const createPowerJumpPowerUpEntity = (id, x, y, duration = 600) =>
  createEntity({
    id,
    entityType: 'powerUp',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      {
        offsetX: 0,
        offsetY: -9,
        offsetRotation: 0,
        shape: createTriangleShape(
          x,
          y,
          { x: 0, y: -6 },
          { x: 8, y: 4 },
          { x: -8, y: 4 },
          0,
          { fillColor: '#2ecc71', strokeColor: '#1e8449', strokeWidth: 1.5 }
        )
      },
      {
        offsetX: 0,
        offsetY: -3,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 5, 5, 0, {
          fillColor: '#2ecc71',
          strokeColor: '#1e8449',
          strokeWidth: 1.5
        })
      },
      {
        offsetX: 0,
        offsetY: 5,
        offsetRotation: 0,
        shape: createTriangleShape(
          x,
          y,
          { x: 0, y: -6 },
          { x: 8, y: 4 },
          { x: -8, y: 4 },
          0,
          { fillColor: '#27ae60', strokeColor: '#1e8449', strokeWidth: 1.5 }
        )
      },
      {
        offsetX: 0,
        offsetY: 11,
        offsetRotation: 0,
        shape: createRectangleShape(x, y, 5, 5, 0, {
          fillColor: '#27ae60',
          strokeColor: '#1e8449',
          strokeWidth: 1.5
        })
      }
    ],
    metadata: {
      powerUpType: 'superJump',
      duration,
      isCollected: false
    }
  });

/**
 * Schild Power-Up
 */
export const createShieldPowerUpEntity = (id, x, y, duration = 480) =>
  createEntity({
    id,
    entityType: 'powerUp',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createPolygonShape(
          x,
          y,
          [
            { x: -11, y: -12 },
            { x: 11, y: -12 },
            { x: 11, y: 1 },
            { x: 0, y: 14 },
            { x: -11, y: 1 }
          ],
          0,
          { fillColor: '#3498db', strokeColor: '#1b4f72', strokeWidth: 2 }
        )
      },
      {
        offsetX: 0,
        offsetY: -1,
        offsetRotation: 0,
        shape: createTriangleShape(
          x,
          y,
          { x: -5, y: -5 },
          { x: 5, y: -5 },
          { x: 0, y: 6 },
          0,
          { fillColor: '#85c1e9', strokeColor: 'none', strokeWidth: 0 }
        )
      }
    ],
    metadata: {
      powerUpType: 'shield',
      duration,
      isCollected: false
    }
  });

/**
 * Erstellt einen stationären Projektil-Gegner, der in festen Intervallen feuert
 * und durch einen Sprung von oben (Stomp) besiegt werden kann.
 */
export const createShooterEnemyEntity = (
  id,
  x,
  y,
  shootDirectionX = -1,
  fireInterval = 120,
  projectileSpeed = 5.5
) =>
  createEntity({
    id,
    entityType: 'shooterEnemy',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      // Teil 0: Sechseckige Geschütz-Basis
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createPolygonShape(
          x,
          y,
          [
            { x: -10, y: -14 },
            { x: 10, y: -14 },
            { x: 16, y: 0 },
            { x: 10, y: 14 },
            { x: -10, y: 14 },
            { x: -16, y: 0 }
          ],
          0,
          { fillColor: '#470179', strokeColor: '#ff0000', strokeWidth: 2 }
        )
      },
      // Teil 1: Kanonenrohr (zeigt automatisch in Schussrichtung)
      {
        offsetX: 14 * shootDirectionX,
        offsetY: 0,
        offsetRotation: 0,
        shape: createRectangleShape(x + 14 * shootDirectionX, y, 14, 8, 0, {
          fillColor: '#2c3e50',
          strokeColor: '#ff0000',
          strokeWidth: 1.5
        })
      }
    ],
    metadata: {
      isDefeated: false,
      damage: 1,
      points: 75,
      shootDirectionX,
      fireInterval,
      cooldownTimer: 60, // Erster Schuss bereits nach 1 Sekunde
      projectileSpeed
    }
  });


/**
 * Erstellt ein geradlinig fliegendes Geschoss für Projektil-Gegner.
 */
export const createProjectileEntity = (
  id,
  x,
  y,
  velocityX,
  velocityY = 0,
  damage = 1
) =>
  createEntity({
    id,
    entityType: 'projectile',
    x,
    y,
    isStatic: true,
    isSensor: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createCapsuleShape(x, y, 8, 4, 0, {
          fillColor: '#ff3838',
          strokeColor: '#7d0000',
          strokeWidth: 1.5
        })
      }
    ],
    metadata: {
      velocityX,
      velocityY,
      lifeTime: 240, // Verschwindet nach ~4 Sekunden (bei 60 FPS)
      damage,
      isDestroyed: false
    }
  });



registerEntityBlueprint('player', (id, x, y) => createPlayerEntity(id, x, y));
registerEntityBlueprint('crate', (id, x, y, opts) =>
  createCrateEntity(id, x, y, opts.width, opts.height, opts.isStatic)
);
registerEntityBlueprint('ramp', (id, x, y, opts) =>
  createRampEntity(id, x, y, opts.width, opts.height, opts.orientation)
);
registerEntityBlueprint('hexPlatform', (id, x, y, opts) =>
  createHexPlatformEntity(id, x, y, opts.radiusX, opts.radiusY)
);
