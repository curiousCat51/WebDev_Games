import { decomposeShapeToWorldGeometry } from './shapeDecomposition.js';

const projectHullOntoAxis = (hull, axisX, axisY) => {
  let minProjection = Infinity;
  let maxProjection = -Infinity;

  for (const vertex of hull.vertices) {
    const projection = vertex.x * axisX + vertex.y * axisY;
    if (projection < minProjection) minProjection = projection;
    if (projection > maxProjection) maxProjection = projection;
  }

  return {
    min: minProjection - hull.radius,
    max: maxProjection + hull.radius
  };
};

const getSeparatingAxes = (hullA, hullB) => {
  const axes = [];

  const addEdgeNormals = (hull) => {
    for (const edge of hull.edges) {
      const edgeX = edge.endPoint.x - edge.startPoint.x;
      const edgeY = edge.endPoint.y - edge.startPoint.y;
      const length = Math.hypot(edgeX, edgeY);
      if (length > 1e-8) {
        axes.push({ x: -edgeY / length, y: edgeX / length });
      }
    }
  };

  const addCapsuleToVertexAxes = (capsuleHull, targetHull) => {
    if (capsuleHull.radius <= 0) return;
    for (const capCenter of capsuleHull.vertices) {
      for (const targetVertex of targetHull.vertices) {
        const diffX = targetVertex.x - capCenter.x;
        const diffY = targetVertex.y - capCenter.y;
        const length = Math.hypot(diffX, diffY);
        if (length > 1e-8) {
          axes.push({ x: diffX / length, y: diffY / length });
        }
      }
    }
  };

  addEdgeNormals(hullA);
  addEdgeNormals(hullB);
  addCapsuleToVertexAxes(hullA, hullB);
  addCapsuleToVertexAxes(hullB, hullA);

  return axes;
};

const extractCollisionHull = (shape) => {
  const decomposed = decomposeShapeToWorldGeometry(shape);

  if (shape.type === 'capsule') {
    return {
      radius: shape.radius,
      vertices: decomposed.capCenters,
      edges: [{ startPoint: decomposed.capCenters[0], endPoint: decomposed.capCenters[1] }]
    };
  }

  return {
    radius: 0,
    vertices: decomposed.worldVertices,
    edges: decomposed.segments.map((segment) => ({
      startPoint: segment.startPoint,
      endPoint: segment.endPoint
    }))
  };
};

/**
 * Prüft Kollision zweier Formen via SAT und gibt bei Treffer Normalenvektor & Eindringtiefe zurück.
 */
export const getShapeCollisionManifold = (firstShape, secondShape) => {
  const hullA = extractCollisionHull(firstShape);
  const hullB = extractCollisionHull(secondShape);
  const axes = getSeparatingAxes(hullA, hullB);

  let smallestOverlap = Infinity;
  let collisionNormal = { x: 0, y: 0 };

  for (const axis of axes) {
    const projectionA = projectHullOntoAxis(hullA, axis.x, axis.y);
    const projectionB = projectHullOntoAxis(hullB, axis.x, axis.y);

    const overlap = Math.min(projectionA.max, projectionB.max) - Math.max(projectionA.min, projectionB.min);
    if (overlap <= 0) {
      return null;
    }

    if (overlap < smallestOverlap) {
      smallestOverlap = overlap;
      collisionNormal = { x: axis.x, y: axis.y };
    }
  }

  // Normale immer konsistent von firstShape nach secondShape ausrichten
  const centerDiffX = secondShape.centerX - firstShape.centerX;
  const centerDiffY = secondShape.centerY - firstShape.centerY;
  if (centerDiffX * collisionNormal.x + centerDiffY * collisionNormal.y < 0) {
    collisionNormal.x *= -1;
    collisionNormal.y *= -1;
  }

  return {
    normalX: collisionNormal.x,
    normalY: collisionNormal.y,
    penetrationDepth: smallestOverlap
  };
};
