import { getShapeCollisionManifold } from '../Geometry/shapeCollision.js';
import { renderShapeOnCanvas } from '../Geometry/shapeRenderer.js';
import { createProjectileEntity } from '../entities/entityFactories.js';

/**
 * Aktualisiert die Welt-Position und Rotation aller Teilformen eines Entities.
 */
export const syncEntityShapes = (entity) => 
{
  const cosAngle = Math.cos(entity.rotationRadians);
  const sinAngle = Math.sin(entity.rotationRadians);

  entity.parts.forEach((part) => 
  {
    const rotatedOffsetX = part.offsetX * cosAngle - part.offsetY * sinAngle;
    const rotatedOffsetY = part.offsetX * sinAngle + part.offsetY * cosAngle;

    part.shape.centerX = entity.x + rotatedOffsetX;
    part.shape.centerY = entity.y + rotatedOffsetY;
    part.shape.rotationRadians = entity.rotationRadians + (part.offsetRotation || 0);
  });
};

/**
 * Löst die Kollision zweier Formen auf
 */
const resolveEntityPairCollision = (entityA, entityB, gravityDirection, onCollision) => 
{
  // 1. Inaktive / bereits verarbeitete Objekte komplett ignorieren
  const isInactive = (entity) => entity.metadata?.isCollected || entity.metadata?.isDefeated || entity.metadata?.isOpen || entity.metadata?.isDestroyed;

  if (isInactive(entityA) || isInactive(entityB)) return;

  // 2. Sonderfall: Projektil (isStatic: true) trifft auf feste Wand/Tür (isStatic: true)
  const isProjectileA = entityA.entityType === 'projectile';
  const isProjectileB = entityB.entityType === 'projectile';

  if (isProjectileA || isProjectileB) 
  {
    const projectile = isProjectileA ? entityA : entityB;
    const other = isProjectileA ? entityB : entityA;

    // Nur feste Hindernisse zerstören das Projektil (nicht Münzen, Lava oder andere Schüsse)
    if (!other.isSensor && other.entityType !== 'player' && other.entityType !== 'shooterEnemy') 
    {
      for (const partProj of projectile.parts) 
      {
        for (const partOther of other.parts) 
        {
          if (getShapeCollisionManifold(partProj.shape, partOther.shape)) 
          {
            projectile.metadata.isDestroyed = true;
            return;
          }
        }
      }
    }
  }

  // 3. Zwei rein statische Objekte (z. B. Wand & Boden) müssen nicht gegeneinander geprüft werden
  if (entityA.isStatic && entityB.isStatic) return;

  for (const partA of entityA.parts) 
  {
    for (const partB of entityB.parts) 
    {
      const manifold = getShapeCollisionManifold(partA.shape, partB.shape);
      if (!manifold) continue;

      // 4. Spiel-Logik über Treffer informieren
      if (onCollision) 
      {
        onCollision(entityA, entityB, manifold);
      }

      // Sensoren (Münzen, Lava, Checkpoints, Flagge, Schlüssel, Power-Ups, Projektile) stoßen nicht ab
      if (entityA.isSensor || entityB.isSensor) continue;

      const { normalX, normalY, penetrationDepth } = manifold;
      const totalInverseMass = entityA.inverseMass + entityB.inverseMass;
      if (totalInverseMass === 0) continue;

      // 5. Positions-Korrektur (drückt überlappende Objekte exakt auseinander)
      const correctionFactor = 0.8;
      const correctionX = (penetrationDepth / totalInverseMass) * correctionFactor * normalX;
      const correctionY = (penetrationDepth / totalInverseMass) * correctionFactor * normalY;

      if (!entityA.isStatic) 
      {
        entityA.x -= correctionX * entityA.inverseMass;
        entityA.y -= correctionY * entityA.inverseMass;
        if (normalY * gravityDirection > 0.7) 
        {
          entityA.isGrounded = true;
          if (entityB.entityType === 'movingPlatform') 
          {
            entityB.metadata.rider = entityA;
          }
        }
        syncEntityShapes(entityA);
      }

      if (!entityB.isStatic) 
      {
        entityB.x += correctionX * entityB.inverseMass;
        entityB.y += correctionY * entityB.inverseMass;
        if (-normalY * gravityDirection > 0.7) 
        {
          entityB.isGrounded = true;
          if (entityA.entityType === 'movingPlatform') 
          {
            entityA.metadata.rider = entityB;
          }
        }
        syncEntityShapes(entityB);
      }

      // 6. Geschwindigkeits-Impuls entlang der Kollisionsnormalen
      const relativeVelX = entityB.velocityX - entityA.velocityX;
      const relativeVelY = entityB.velocityY - entityA.velocityY;
      const velocityAlongNormal = relativeVelX * normalX + relativeVelY * normalY;

      if (velocityAlongNormal > 0) continue;

      const restitution = Math.min(entityA.restitution, entityB.restitution);
      const impulse = (-(1 + restitution) * velocityAlongNormal) / totalInverseMass;

      if (!entityA.isStatic) 
      {
        entityA.velocityX -= impulse * entityA.inverseMass * normalX;
        entityA.velocityY -= impulse * entityA.inverseMass * normalY;
      }

      if (!entityB.isStatic) 
      {
        entityB.velocityX += impulse * entityB.inverseMass * normalX;
        entityB.velocityY += impulse * entityB.inverseMass * normalY;
      }
    }
  }
};


/**
 * Führt einen Physik-Frame mit Sub-Stepping und Geschwindigkeitsbegrenzung aus.
 */
export const updatePhysicsWorld = (entities, deltaTime, gravityY = 0.55, onCollision) => 
{
  const gravityDirection = gravityY >= 0 ? 1 : -1;
  const subSteps = 3;
  const stepDelta = deltaTime / subSteps;
  const maxSpeed = 18;

  entities.forEach((entity) => 
  {
    entity.isGrounded = false;
  });

  for (let step = 0; step !== subSteps; step += 1) 
  {
    // 1. Schwerkraft & Bewegung pro Unterschritt anwenden
    entities.forEach((entity) => 
    {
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

    // 2. Kollisionen auflösen
    const solverIterations = 2;
    for (let iter = 0; iter !== solverIterations; iter += 1) 
    {
      for (let i = 0; i !== entities.length; i += 1) 
      {
        for (let j = i + 1; j !== entities.length; j += 1) 
        {
          resolveEntityPairCollision(entities[i], entities[j], gravityDirection, onCollision);
        }
      }
    }
  }
};


/**
 * Aktualisiert autonome Verhaltensweisen (Plattform-Pendeln, Gegner, Schützen & Projektile).
 */
export const updateEntityBehaviours = (entities, deltaTime, onSpawnProjectile) => 
{
  const newlySpawnedEntities = [];

  entities.forEach((entity) => 
  {
    // 1. Pendelbewegung für Plattformen & laufende Gegner
    if (entity.entityType === 'movingPlatform' || entity.entityType === 'enemy') 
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
        }
        if (entity.metadata.minPos > entity.x) 
        {
          entity.x = entity.metadata.minPos;
          entity.metadata.direction *= -1;
        }

        entity.metadata.deltaX = entity.x - prevX;
      } else if (entity.metadata.axis === 'vertical') 
      {
        entity.metadata.deltaX = 0;
        entity.y += entity.metadata.speed * entity.metadata.direction * deltaTime;

        if (entity.y > entity.metadata.maxPos) 
        {
          entity.y = entity.metadata.maxPos;
          entity.metadata.direction *= -1;
        }
        if (entity.metadata.minPos > entity.y) 
        {
          entity.y = entity.metadata.minPos;
          entity.metadata.direction *= -1;
        }

        entity.metadata.deltaY = entity.y - prevY;
      }

      // Mitfahrer ruckelfrei mit der Plattform verschieben
      if (entity.entityType === 'movingPlatform' && entity.metadata.rider) 
      {
        const rider = entity.metadata.rider;
        rider.x += entity.metadata.deltaX;
        rider.y += entity.metadata.deltaY;
        syncEntityShapes(rider);
        entity.metadata.rider = null;
      }

      syncEntityShapes(entity);
    }

        // 2. Projektil-Gegner (zählt Cooldown herunter und feuert über Callback)
    if (entity.entityType === 'shooterEnemy' && !entity.metadata.isDefeated) {
      entity.metadata.cooldownTimer -= deltaTime;

      if (0 >= entity.metadata.cooldownTimer) {
        entity.metadata.cooldownTimer = entity.metadata.fireInterval;

        if (onSpawnProjectile) {
          const muzzleOffsetX = (entity.metadata.shootDirectionX || -1) * 24;
          const projectile = onSpawnProjectile(
            entity.x + muzzleOffsetX,
            entity.y,
            (entity.metadata.shootDirectionX || -1) * (entity.metadata.projectileSpeed || 5.5),
            0
          );
          if (projectile) {
            syncEntityShapes(projectile);
            newlySpawnedEntities.push(projectile);
          }
        }
      }
    }

    // 3. Projektile bewegen und nach Ablauf ihrer Lebensdauer zerstören
    if (entity.entityType === 'projectile' && !entity.metadata.isDestroyed) {
      entity.x += entity.metadata.velocityX * deltaTime;
      entity.y += (entity.metadata.velocityY || 0) * deltaTime;
      entity.metadata.lifeTime -= deltaTime;

      if (0 >= entity.metadata.lifeTime) {
        entity.metadata.isDestroyed = true;
      }

      syncEntityShapes(entity);
    }
  });

  if (newlySpawnedEntities.length > 0) {
    entities.push(...newlySpawnedEntities);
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