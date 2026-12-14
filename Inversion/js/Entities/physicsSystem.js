import { getShapeCollisionManifold } from '../Geometry/shapeCollision.js';
import { renderShapeOnCanvas } from '../Geometry/shapeRenderer.js';

/**
 * Aktualisiert die Welt-Position und Rotation aller Teilformen eines Entities.
 */
export const syncEntityShapes = (entity) => {
  const cosAngle = Math.cos(entity.rotationRadians);
  const sinAngle = Math.sin(entity.rotationRadians);

  entity.parts.forEach((part) => {
    const rotatedOffsetX = part.offsetX * cosAngle - part.offsetY * sinAngle;
    const rotatedOffsetY = part.offsetX * sinAngle + part.offsetY * cosAngle;

    part.shape.centerX = entity.x + rotatedOffsetX;
    part.shape.centerY = entity.y + rotatedOffsetY;
    part.shape.rotationRadians = entity.rotationRadians + (part.offsetRotation || 0);
  });
};

const resolveEntityPairCollision = (entityA, entityB, gravityDirection) => {
  if (entityA.isStatic && entityB.isStatic) return;

  for (const partA of entityA.parts) {
    for (const partB of entityB.parts) {
      const manifold = getShapeCollisionManifold(partA.shape, partB.shape);
      if (!manifold) continue;

      onCollision(entityA, entityB);

      const { normalX, normalY, penetrationDepth } = manifold;
      const totalInverseMass = entityA.inverseMass + entityB.inverseMass;
      if (totalInverseMass === 0) continue;

      // 1. Positions-Korrektur (drückt überlappende Objekte exakt auseinander)
      const correctionFactor = 0.8;
      const correctionX = (penetrationDepth / totalInverseMass) * correctionFactor * normalX;
      const correctionY = (penetrationDepth / totalInverseMass) * correctionFactor * normalY;

      if (!entityA.isStatic) {
        entityA.x -= correctionX * entityA.inverseMass;
        entityA.y -= correctionY * entityA.inverseMass;
        if (normalY * gravityDirection > 0.7) {
          entityA.isGrounded = true;
        }
        syncEntityShapes(entityA);
      }

      if (!entityB.isStatic) {
        entityB.x += correctionX * entityB.inverseMass;
        entityB.y += correctionY * entityB.inverseMass;
        if (-normalY * gravityDirection > 0.7) {
          entityB.isGrounded = true;
        }
        syncEntityShapes(entityB);
      }

      // 2. Geschwindigkeits-Impuls entlang der Kollisionsnormalen
      const relativeVelX = entityB.velocityX - entityA.velocityX;
      const relativeVelY = entityB.velocityY - entityA.velocityY;
      const velocityAlongNormal = relativeVelX * normalX + relativeVelY * normalY;

      if (velocityAlongNormal > 0) continue;

      const restitution = Math.min(entityA.restitution, entityB.restitution);
      const impulse = (-(1 + restitution) * velocityAlongNormal) / totalInverseMass;

      if (!entityA.isStatic) {
        entityA.velocityX -= impulse * entityA.inverseMass * normalX;
        entityA.velocityY -= impulse * entityA.inverseMass * normalY;
      }

      if (!entityB.isStatic) {
        entityB.velocityX += impulse * entityB.inverseMass * normalX;
        entityB.velocityY += impulse * entityB.inverseMass * normalY;
      }
    }
  }
};

/**
 * Führt einen Physik-Frame mit Sub-Stepping und Geschwindigkeitsbegrenzung aus.
 */
export const updatePhysicsWorld = (entities, deltaTime, gravityY = 0.55, onCollision) => {
  const gravityDirection = gravityY >= 0 ? 1 : -1;
  const subSteps = 3;
  const stepDelta = deltaTime / subSteps;
  const maxSpeed = 18;

  entities.forEach((entity) => {
    entity.isGrounded = false;
  });

  for (let step = 0; step !== subSteps; step += 1) {
    entities.forEach((entity) => {
      if (entity.isStatic) return;

      entity.velocityY += gravityY * stepDelta;
      entity.velocityX *= Math.pow(entity.friction, stepDelta);

      const verticalFriction = gravityY === 0 ? entity.friction : 0.99;
      entity.velocityY *= Math.pow(verticalFriction, stepDelta);

      // Geschwindigkeits-Deckel verhindert Tunneling durch dünne Wände
      entity.velocityX = Math.max(-maxSpeed, Math.min(maxSpeed, entity.velocityX));
      entity.velocityY = Math.max(-maxSpeed, Math.min(maxSpeed, entity.velocityY));

      entity.x += entity.velocityX * stepDelta;
      entity.y += entity.velocityY * stepDelta;
      entity.rotationRadians += entity.angularVelocity * stepDelta;

      syncEntityShapes(entity);
    });

    const solverIterations = 2;
    for (let iter = 0; iter !== solverIterations; iter += 1) {
      for (let i = 0; i !== entities.length; i += 1) {
        for (let j = i + 1; j !== entities.length; j += 1) {
          resolveEntityPairCollision(entities[i], entities[j], gravityDirection);
        }
      }
    }
  }
};

/**
 * Zeichnet alle Teilformen aller Entities auf den Canvas.
 */
export const renderAllEntities = (canvasContext, entities) => {
  entities.forEach((entity) => {
    entity.parts.forEach((part) => renderShapeOnCanvas(canvasContext, part.shape));
  });
};

const onCollision = (entityA, entityB)  => {
  if (entityA.isSensor || entityB.isSensor) return true;
}