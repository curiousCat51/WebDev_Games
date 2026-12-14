import { decomposeShapeToWorldGeometry } from './shapeDecomposition.js';

/**
 * Zeichnet eine einzelne Form anhand ihrer zerlegten Linien- und Bogensegmente auf den Canvas.
 */
export const renderShapeOnCanvas = (canvasContext, shape) => {
  const { segments } = decomposeShapeToWorldGeometry(shape);
  if (!segments || segments.length === 0) return;

  canvasContext.save();
  canvasContext.beginPath();

  segments.forEach((segment, index) => {
    if (segment.segmentType === 'line') {
      if (index === 0) {
        canvasContext.moveTo(segment.startPoint.x, segment.startPoint.y);
      }
      canvasContext.lineTo(segment.endPoint.x, segment.endPoint.y);
    } else if (segment.segmentType === 'arc') {
      canvasContext.arc(
        segment.centerPoint.x,
        segment.centerPoint.y,
        segment.radius,
        segment.startAngleRadians,
        segment.endAngleRadians,
        Boolean(segment.counterclockwise)
      );
    }
  });

  if (shape.type !== 'line') {
    canvasContext.closePath();
    if (shape.fillColor && shape.fillColor !== 'transparent') {
      canvasContext.fillStyle = shape.fillColor;
      canvasContext.fill();
    }
  }

  if (shape.strokeColor && shape.strokeColor !== 'none') {
    canvasContext.strokeStyle = shape.strokeColor;
    canvasContext.lineWidth = shape.strokeWidth || 1;
    canvasContext.stroke();
  }

  canvasContext.restore();
};
