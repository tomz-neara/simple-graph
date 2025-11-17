export interface Point {
  x: number;
  y: number;
}

export interface NodeField {
  name: string;
  type: 'string' | 'number' | 'boolean';
  value: string | number | boolean;
}

export interface Node {
  id: string;
  title: string;
  position: Point;
  fields: NodeField[];
  width: number;
  height: number;
}

export interface Connection {
  id: string;
  fromNode: string;
  toNode: string;
}

export interface GraphState {
  nodes: Node[];
  connections: Connection[];
  offset: Point;
  scale: number;
}
