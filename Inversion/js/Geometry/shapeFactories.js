/**
 * Erstellt eine einfache Linie zwischen zwei Welt-Koordinaten.
 */
export const createLineShape = (startPoint, endPoint, style = {}) => ({
  type: 'line',
  centerX: (startPoint.x + endPoint.x) / 2,
  centerY: (startPoint.y + endPoint.y) / 2,
  startPoint: { ...startPoint },
  endPoint: { ...endPoint },
  rotationRadians: 0,
  ...style
});

/**
 * Erstellt ein Rechteck mit Mittelpunkt als Anker.
 */
export const createRectangleShape = (centerX, centerY, width, height, rotationRadians = 0, style = {}) => ({
  type: 'rectangle',
  centerX,
  centerY,
  width,
  height,
  rotationRadians,
  ...style
});

/**
 * Erstellt ein beliebiges geschlossenes Polygon über lokale Eckpunkte relativ zum Mittelpunkt.
 */
export const createPolygonShape = (centerX, centerY, localVertices, rotationRadians = 0, style = {}) => ({
  type: 'polygon',
  centerX,
  centerY,
  localVertices: localVertices.map((vertex) => ({ ...vertex })),
  rotationRadians,
  ...style
});

/**
 * Erstellt ein Dreieck (spezialisiertes Polygon aus drei lokalen Eckpunkten).
 */
export const createTriangleShape = (
  centerX,
  centerY,
  firstVertex,
  secondVertex,
  thirdVertex,
  rotationRadians = 0,
  style = {}
) => ({
  type: 'triangle',
  centerX,
  centerY,
  localVertices: [{ ...firstVertex }, { ...secondVertex }, { ...thirdVertex }],
  rotationRadians,
  ...style
});

/**
 * Erstellt eine Kapsel aus einer Mittelachse (spineLength) und zwei Halbkreis-Enden (radius).
 */
export const createCapsuleShape = (centerX, centerY, spineLength, radius, rotationRadians = 0, style = {}) => ({
  type: 'capsule',
  centerX,
  centerY,
  spineLength,
  radius,
  rotationRadians,
  ...style
});
