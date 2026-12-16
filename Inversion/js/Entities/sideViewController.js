/**
 * Erstellt die Seitenansicht-Steuerung für das Spieler-Entity.
 */
export const createSideViewController = (moveAcceleration = 0.85, jumpStrength = 11.5) => {
  const pressedKeys = new Set();

  window.addEventListener('keydown', (event) => pressedKeys.add(event.code));
  window.addEventListener('keyup', (event) => pressedKeys.delete(event.code));

  const setPlayerFacingDirection = (playerEntity, direction) => {
    const visorPart = playerEntity.parts[1];
    if (!visorPart) return;

    visorPart.offsetX = 12 * direction;
    visorPart.offsetRotation = direction === 1 ? Math.PI / 2 : -Math.PI / 2;
  };

  const updatePlayerFromInput = (
    playerEntity,
    deltaTime = 1,
    gravityDirection = 1,
    jumpMultiplier = 1,
    isFlying = false,
    focus
  ) => {
    const safeDelta = Number.isFinite(deltaTime) ? deltaTime : 1;

    // Horizontale Bewegung
    if (pressedKeys.has('ArrowLeft')) {
      playerEntity.velocityX = (playerEntity.velocityX || 0) - moveAcceleration * safeDelta;
      setPlayerFacingDirection(playerEntity, -1);
    } else if (pressedKeys.has('ArrowRight')) {
      playerEntity.velocityX = (playerEntity.velocityX || 0) + moveAcceleration * safeDelta;
      setPlayerFacingDirection(playerEntity, 1);
    }

    // Visier vertikal an Boden- oder Deckenlauf anpassen
    const visorPart = playerEntity.parts[1];
    if (visorPart) {
      visorPart.offsetY = isFlying ? -10 : -10 * gravityDirection;
    }

    // Modus A: Schwerelos / Fly-Modus (4-Wege-Bewegung in der Luft)
    if (isFlying) {
      if (pressedKeys.has('ArrowUp') || (pressedKeys.has('Space') && !focus)) {
        playerEntity.velocityY = (playerEntity.velocityY || 0) - moveAcceleration * safeDelta;
      }
      if (pressedKeys.has('ArrowDown')) {
        playerEntity.velocityY = (playerEntity.velocityY || 0) + moveAcceleration * safeDelta;
      }
      return;
    }

    // Modus B: Regulärer Sprung entgegen der Schwerkraftrichtung
    const jumpPressed = pressedKeys.has('ArrowUp') || (pressedKeys.has('Space') && !focus);
    if (jumpPressed && playerEntity.isGrounded) {
      playerEntity.velocityY = -jumpStrength * jumpMultiplier * gravityDirection;
      playerEntity.isGrounded = false;
    }
  };

  return { updatePlayerFromInput };
};
