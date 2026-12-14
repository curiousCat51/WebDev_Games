/**
 * Rotiert einen lokalen Punkt um (0, 0) und verschiebt ihn an die Weltposition (originX, originY).
 */
export const transformLocalPointToWorld = (localPoint, originX, originY, rotationRadians) => {
  const cosAngle = Math.cos(rotationRadians);
  const sinAngle = Math.sin(rotationRadians);

  return {
    x: originX + (localPoint.x * cosAngle - localPoint.y * sinAngle),
    y: originY + (localPoint.x * sinAngle + localPoint.y * cosAngle)
  };
};

/**
 * Hilfsfunktion: Wandelt lokale Polygon-Eckpunkte in Welt-Koordinaten und geschlossene Linien-Segmente um.
 */
const buildPolygonDecomposition = (localVertices, centerX, centerY, rotationRadians) => {
  const worldVertices = localVertices.map((localVertex) =>
    transformLocalPointToWorld(localVertex, centerX, centerY, rotationRadians)
  );

  const segments = worldVertices.map((startPoint, index) => {
    const nextIndex = (index + 1) % worldVertices.length;
    return {
      segmentType: 'line',
      startPoint,
      endPoint: worldVertices[nextIndex]
    };
  });

  return { worldVertices, segments };
};

// Erweiterbare Registry für Form-Zerlegungen
const shapeDecomposers = new Map();

export const registerShapeDecomposer = (shapeType, decomposerFn) => {
  shapeDecomposers.set(shapeType, decomposerFn);
};

// Standard-Formen registrieren
registerShapeDecomposer('line', (shape) => ({
  worldVertices: [shape.startPoint, shape.endPoint],
  segments: [
    {
      segmentType: 'line',
      startPoint: shape.startPoint,
      endPoint: shape.endPoint
    }
  ]
}));

registerShapeDecomposer('rectangle', (shape) => {
  const halfWidth = shape.width / 2;
  const halfHeight = shape.height / 2;
  const localCorners = [
    { x: -halfWidth, y: -halfHeight },
    { x: halfWidth, y: -halfHeight },
    { x: halfWidth, y: halfHeight },
    { x: -halfWidth, y: halfHeight }
  ];

  return buildPolygonDecomposition(localCorners, shape.centerX, shape.centerY, shape.rotationRadians);
});

const polygonDecomposer = (shape) =>
  buildPolygonDecomposition(shape.localVertices, shape.centerX, shape.centerY, shape.rotationRadians);

registerShapeDecomposer('triangle', polygonDecomposer);
registerShapeDecomposer('polygon', polygonDecomposer);

registerShapeDecomposer('capsule', (shape) => {
  const halfSpineLength = shape.spineLength / 2;
  const { radius, centerX, centerY, rotationRadians } = shape;

  const firstCapCenter = transformLocalPointToWorld({ x: -halfSpineLength, y: 0 }, centerX, centerY, rotationRadians);
  const secondCapCenter = transformLocalPointToWorld({ x: halfSpineLength, y: 0 }, centerX, centerY, rotationRadians);

  const perpendicularAngle = rotationRadians + Math.PI / 2;
  const normalOffsetX = Math.cos(perpendicularAngle) * radius;
  const normalOffsetY = Math.sin(perpendicularAngle) * radius;

  return {
    capCenters: [firstCapCenter, secondCapCenter],
    segments: [
      {
        segmentType: 'line',
        startPoint: { x: firstCapCenter.x + normalOffsetX, y: firstCapCenter.y + normalOffsetY },
        endPoint: { x: secondCapCenter.x + normalOffsetX, y: secondCapCenter.y + normalOffsetY }
      },
      {
        segmentType: 'arc',
        centerPoint: secondCapCenter,
        radius,
        startAngleRadians: perpendicularAngle,
        endAngleRadians: perpendicularAngle - Math.PI,
        counterclockwise: true
      },
      {
        segmentType: 'line',
        startPoint: { x: secondCapCenter.x - normalOffsetX, y: secondCapCenter.y - normalOffsetY },
        endPoint: { x: firstCapCenter.x - normalOffsetX, y: firstCapCenter.y - normalOffsetY }
      },
      {
        segmentType: 'arc',
        centerPoint: firstCapCenter,
        radius,
        startAngleRadians: perpendicularAngle - Math.PI,
        endAngleRadians: perpendicularAngle,
        counterclockwise: true
      }
    ]
  };
});

/**
 * Zerlegt jede registrierte Form einheitlich in Welt-Koordinaten und Zeichen-Segmente.
 */
export const decomposeShapeToWorldGeometry = (shape) => {
  const decomposer = shapeDecomposers.get(shape.type);
  if (!decomposer) {
    throw new Error(`Kein Decomposer für Form-Typ "${shape.type}" registriert.`);
  }
  return decomposer(shape);
};
