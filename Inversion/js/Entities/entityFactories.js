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
export const createMovingPlatform = (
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
      axis: 'horizontal',
      minPos,
      maxPos,
      speed,
      direction,
      deltaX,
      deltaY
    }
  });

// Gegner x: 24 y: 14
export const createEnemy = (id, x, y, minX, maxX, speed = 1.5) =>
  createEntity({
    id,
    entityType: 'enemy',
    x,
    y,
    isStatic: false,
    isSensor: true,
    parts: [
      {
        offsetX: 0,
        offsetY: 0,
        offsetRotation: 0,
        shape: createCapsuleShape(x, y, 24, 14, 0, {
          fillColor: '#470179',
          strokeColor: '#ff0000',
          strokeWidth: 2
        })
      }
    ],
    metadata: {
      isDefeated: false,
      damage: 1,
      minX,
      maxX,
      speed,
      direction: 1,
      points: 50
    }
  })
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
