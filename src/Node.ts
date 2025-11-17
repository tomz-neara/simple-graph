import type { Node as NodeType, NodeField, Point } from './types';

export class NodeRenderer {
  private readonly TITLE_HEIGHT = 30;
  private readonly FIELD_HEIGHT = 25;
  private readonly PADDING = 10;
  private readonly CONNECTION_RADIUS = 6;

  constructor() {}

  render(ctx: CanvasRenderingContext2D, node: NodeType, isSelected: boolean = false): void {
    const { position, width, height, title, fields } = node;

    // Draw node background
    ctx.fillStyle = isSelected ? '#2a4a6a' : '#2a2a2a';
    ctx.strokeStyle = isSelected ? '#4a8aea' : '#444';
    ctx.lineWidth = 2;
    this.roundRect(ctx, position.x, position.y, width, height, 5);
    ctx.fill();
    ctx.stroke();

    // Draw title bar
    ctx.fillStyle = isSelected ? '#1a3a5a' : '#1a1a1a';
    this.roundRect(ctx, position.x, position.y, width, this.TITLE_HEIGHT, 5, true, false);
    ctx.fill();

    // Draw title text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, position.x + this.PADDING, position.y + this.TITLE_HEIGHT / 2);

    // Draw fields
    ctx.font = '12px sans-serif';
    fields.forEach((field, index) => {
      const fieldY = position.y + this.TITLE_HEIGHT + index * this.FIELD_HEIGHT + this.FIELD_HEIGHT / 2;

      ctx.fillStyle = '#aaa';
      ctx.fillText(field.name + ':', position.x + this.PADDING, fieldY);

      ctx.fillStyle = '#fff';
      const valueText = String(field.value);
      ctx.fillText(valueText, position.x + this.PADDING + 80, fieldY);
    });

    // Draw connection point (right side of title bar)
    const connectionX = position.x + width - this.PADDING - this.CONNECTION_RADIUS;
    const connectionY = position.y + this.TITLE_HEIGHT / 2;

    ctx.fillStyle = '#4a8aea';
    ctx.beginPath();
    ctx.arc(connectionX, connectionY, this.CONNECTION_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
    topOnly: boolean = false,
    bottomOnly: boolean = false
  ): void {
    ctx.beginPath();

    if (topOnly) {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x, y + height);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
    } else if (bottomOnly) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
    }

    ctx.closePath();
  }

  getConnectionPoint(node: NodeType): Point {
    return {
      x: node.position.x + node.width - this.PADDING - this.CONNECTION_RADIUS,
      y: node.position.y + this.TITLE_HEIGHT / 2
    };
  }

  getTargetConnectionPoint(node: NodeType): Point {
    // Target connections end at the left edge of the node, vertically centered
    return {
      x: node.position.x,
      y: node.position.y + node.height / 2
    };
  }

  isPointInside(point: Point, node: NodeType): boolean {
    return (
      point.x >= node.position.x &&
      point.x <= node.position.x + node.width &&
      point.y >= node.position.y &&
      point.y <= node.position.y + node.height
    );
  }

  isPointOnConnection(point: Point, node: NodeType): boolean {
    const connectionPoint = this.getConnectionPoint(node);
    const dx = point.x - connectionPoint.x;
    const dy = point.y - connectionPoint.y;
    return Math.sqrt(dx * dx + dy * dy) <= this.CONNECTION_RADIUS + 3;
  }

  calculateNodeHeight(fieldCount: number): number {
    return this.TITLE_HEIGHT + fieldCount * this.FIELD_HEIGHT + this.PADDING;
  }
}
