import type { GraphState, Node, Connection, Point } from './types';
import { NodeRenderer } from './Node';

export class GraphEditor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GraphState;
  private nodeRenderer: NodeRenderer;

  private draggedNode: Node | null = null;
  private selectedNode: Node | null = null;
  private connectingFrom: Node | null = null;
  private isPanning: boolean = false;
  private lastMousePos: Point = { x: 0, y: 0 };
  private tempConnectionEnd: Point | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2D context');
    this.ctx = ctx;

    this.state = {
      nodes: [],
      connections: [],
      offset: { x: 0, y: 0 },
      scale: 1
    };

    this.nodeRenderer = new NodeRenderer();
    this.setupCanvas();
    this.setupEventListeners();
    this.render();
  }

  private setupCanvas(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.render();
    });
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.canvas.addEventListener('wheel', this.handleWheel.bind(this));
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private screenToWorld(point: Point): Point {
    return {
      x: (point.x - this.state.offset.x) / this.state.scale,
      y: (point.y - this.state.offset.y) / this.state.scale
    };
  }

  private worldToScreen(point: Point): Point {
    return {
      x: point.x * this.state.scale + this.state.offset.x,
      y: point.y * this.state.scale + this.state.offset.y
    };
  }

  private getMousePos(e: MouseEvent): Point {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  private handleMouseDown(e: MouseEvent): void {
    const mousePos = this.getMousePos(e);
    const worldPos = this.screenToWorld(mousePos);

    // Middle mouse or space+left for panning
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      this.isPanning = true;
      this.lastMousePos = mousePos;
      return;
    }

    // Check if clicking on a connection point
    for (const node of this.state.nodes) {
      if (this.nodeRenderer.isPointOnConnection(worldPos, node)) {
        this.connectingFrom = node;
        this.tempConnectionEnd = mousePos;
        return;
      }
    }

    // Check if clicking on a node
    for (let i = this.state.nodes.length - 1; i >= 0; i--) {
      const node = this.state.nodes[i];
      if (this.nodeRenderer.isPointInside(worldPos, node)) {
        this.draggedNode = node;
        this.selectedNode = node;
        this.lastMousePos = worldPos;
        // Move to front
        this.state.nodes.splice(i, 1);
        this.state.nodes.push(node);
        this.render();
        return;
      }
    }

    // Clicked on empty space
    this.selectedNode = null;
    this.render();
  }

  private handleMouseMove(e: MouseEvent): void {
    const mousePos = this.getMousePos(e);

    if (this.isPanning) {
      const dx = mousePos.x - this.lastMousePos.x;
      const dy = mousePos.y - this.lastMousePos.y;
      this.state.offset.x += dx;
      this.state.offset.y += dy;
      this.lastMousePos = mousePos;
      this.render();
      return;
    }

    if (this.connectingFrom) {
      this.tempConnectionEnd = mousePos;
      this.render();
      return;
    }

    if (this.draggedNode) {
      const worldPos = this.screenToWorld(mousePos);
      const dx = worldPos.x - this.lastMousePos.x;
      const dy = worldPos.y - this.lastMousePos.y;
      this.draggedNode.position.x += dx;
      this.draggedNode.position.y += dy;
      this.lastMousePos = worldPos;
      this.render();
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    const mousePos = this.getMousePos(e);
    const worldPos = this.screenToWorld(mousePos);

    if (this.connectingFrom) {
      // Check if released on another node (anywhere on the node)
      for (const node of this.state.nodes) {
        if (node.id !== this.connectingFrom.id && this.nodeRenderer.isPointInside(worldPos, node)) {
          this.addConnection(this.connectingFrom.id, node.id);
          break;
        }
      }
      this.connectingFrom = null;
      this.tempConnectionEnd = null;
      this.render();
      return;
    }

    this.draggedNode = null;
    this.isPanning = false;
  }

  private handleWheel(e: WheelEvent): void {
    e.preventDefault();
    const mousePos = this.getMousePos(e);
    const worldPosBefore = this.screenToWorld(mousePos);

    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    this.state.scale = Math.max(0.1, Math.min(3, this.state.scale * zoomFactor));

    const worldPosAfter = this.screenToWorld(mousePos);
    this.state.offset.x += (worldPosAfter.x - worldPosBefore.x) * this.state.scale;
    this.state.offset.y += (worldPosAfter.y - worldPosBefore.y) * this.state.scale;

    this.render();
  }

  private addConnection(fromNodeId: string, toNodeId: string): void {
    // Check if connection already exists
    const exists = this.state.connections.some(
      conn => (conn.fromNode === fromNodeId && conn.toNode === toNodeId) ||
              (conn.fromNode === toNodeId && conn.toNode === fromNodeId)
    );

    if (!exists) {
      this.state.connections.push({
        id: `conn_${Date.now()}_${Math.random()}`,
        fromNode: fromNodeId,
        toNode: toNodeId
      });
    }
  }

  public addNode(title: string, position?: Point): void {
    const node: Node = {
      id: `node_${Date.now()}_${Math.random()}`,
      title,
      position: position || {
        x: (window.innerWidth / 2 - this.state.offset.x) / this.state.scale - 100,
        y: (window.innerHeight / 2 - this.state.offset.y) / this.state.scale - 50
      },
      fields: [
        { name: 'Field 1', type: 'string', value: 'value' },
        { name: 'Field 2', type: 'number', value: 42 }
      ],
      width: 200,
      height: 0
    };

    node.height = this.nodeRenderer.calculateNodeHeight(node.fields.length);
    this.state.nodes.push(node);
    this.render();
  }

  private drawConnection(from: Point, to: Point, isTemp: boolean = false): void {
    const ctx = this.ctx;

    ctx.strokeStyle = isTemp ? '#888' : '#4a8aea';
    ctx.lineWidth = 3;
    ctx.setLineDash(isTemp ? [5, 5] : []);

    // Draw bezier curve
    const dx = to.x - from.x;
    const controlPointOffset = Math.abs(dx) * 0.5;

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.bezierCurveTo(
      from.x + controlPointOffset, from.y,
      to.x - controlPointOffset, to.y,
      to.x, to.y
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private render(): void {
    const ctx = this.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid
    this.drawGrid();

    // Save context for transformations
    ctx.save();
    ctx.translate(this.state.offset.x, this.state.offset.y);
    ctx.scale(this.state.scale, this.state.scale);

    // Draw connections
    for (const connection of this.state.connections) {
      const fromNode = this.state.nodes.find(n => n.id === connection.fromNode);
      const toNode = this.state.nodes.find(n => n.id === connection.toNode);

      if (fromNode && toNode) {
        const fromPoint = this.nodeRenderer.getConnectionPoint(fromNode);
        const toPoint = this.nodeRenderer.getTargetConnectionPoint(toNode);

        ctx.restore();
        const fromScreen = this.worldToScreen(fromPoint);
        const toScreen = this.worldToScreen(toPoint);
        this.drawConnection(fromScreen, toScreen);
        ctx.save();
        ctx.translate(this.state.offset.x, this.state.offset.y);
        ctx.scale(this.state.scale, this.state.scale);
      }
    }

    // Draw temporary connection
    if (this.connectingFrom && this.tempConnectionEnd) {
      const fromPoint = this.nodeRenderer.getConnectionPoint(this.connectingFrom);
      ctx.restore();
      const fromScreen = this.worldToScreen(fromPoint);
      this.drawConnection(fromScreen, this.tempConnectionEnd, true);
      ctx.save();
      ctx.translate(this.state.offset.x, this.state.offset.y);
      ctx.scale(this.state.scale, this.state.scale);
    }

    // Draw nodes
    for (const node of this.state.nodes) {
      this.nodeRenderer.render(ctx, node, node === this.selectedNode);
    }

    ctx.restore();

    // Draw info
    this.drawInfo();
  }

  private drawGrid(): void {
    const ctx = this.ctx;
    const gridSize = 50 * this.state.scale;
    const offsetX = this.state.offset.x % gridSize;
    const offsetY = this.state.offset.y % gridSize;

    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = offsetX; x < this.canvas.width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.canvas.height);
    }
    for (let y = offsetY; y < this.canvas.height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.canvas.width, y);
    }
    ctx.stroke();
  }

  private drawInfo(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Nodes: ${this.state.nodes.length} | Connections: ${this.state.connections.length} | Zoom: ${(this.state.scale * 100).toFixed(0)}%`, 10, this.canvas.height - 10);
  }

  public getState(): GraphState {
    return this.state;
  }
}
