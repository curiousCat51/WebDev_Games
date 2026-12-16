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

const resolveEntityPairCollision = (entityA, entityB, gravityDirection, onCollision) => {
  if (entityA.isStatic && entityB.isStatic) return;

  for (const partA of entityA.parts) {
    for (const partB of entityB.parts) {

      const manifold = getShapeCollisionManifold(partA.shape, partB.shape);
      if (!manifold) continue;

      if (onCollision)
      {
        onCollision(entityA, entityB, manifold);
      }

      if (entityA.isSensor || entityB.isSensor) continue;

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
          if (entityB.entityType === 'movingPlatform')
          {
            entityA.x += entityB.metadata.deltaX;
            entityA.y += entityB.metadata.deltaY;
          }
        }
        syncEntityShapes(entityA);
      }

      if (!entityB.isStatic) {
        entityB.x += correctionX * entityB.inverseMass;
        entityB.y += correctionY * entityB.inverseMass;
        if (-normalY * gravityDirection > 0.7) {
          entityB.isGrounded = true;
          if (entityA.entityType === 'movingPlatform')
          {
            entityB.x += entityA.metadata.deltaX;
            entityB.y += entityA.metadata.deltaY;
          }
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
          resolveEntityPairCollision(entities[i], entities[j], gravityDirection, onCollision);
        }
      }
    }
  }
};

// Updated die Pendelbewegungen von Gegnern und beweglichen Plattformen
export const updateEntityBehaviours = (entities, deltaTime) => {
  entities.forEach((entity) => {
    if (entity.entityType === 'enemy' || entity.entityType === 'movingPlatform')
    {
      const prevX = entity.x;
      const prevY = entity.y;

      if (entity.metadata.axis === 'horizontal')
      {
        entity.metadata.deltaY = 0;
        entity.x += entity.metadata.speed * entity.metadata.direction * deltaTime;

        if (entity.x > entity.metadata.maxPos)
        {
          entity.x = entity.metadata.maxPos;
          entity.metadata.direction *= -1;
        } else if (entity.x < entity.metadata.minPos)
        {
          entity.x = entity.metadata.minPos;
          entity.metadata.direction *= -1;
        }

        entity.metadata.deltaX = entity.x - prevX;

      } else
      {
        entity.metadata.delteX = 0;
        entity.y += entity.metadata.speed * entity.metadata.direction * deltaTime;

        if (entity.y > entity.metadata.maxPos)
        {
          entity.y = entity.metadata.maxPos;
          entity.metadata.direction *= -1;
        } else if (entity.y < entity.metadata.minPos)
        {
          entity.y = entity.metadata.minPos;
          entity.metadata.direction *= -1;
        }

        entity.metadata.deltaY = entity.y - prevY;

      }
    }
    
    syncEntityShapes(entity);
  });
}

/**
 * Zeichnet alle Teilformen aller Entities auf den Canvas.
 */
export const renderAllEntities = (canvasContext, entities) => {
  entities.forEach((entity) => {
    entity.parts.forEach((part) => renderShapeOnCanvas(canvasContext, part.shape));
  });
};