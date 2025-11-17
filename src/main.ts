import './style.css';
import { GraphEditor } from './GraphEditor';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const addNodeBtn = document.getElementById('add-node-btn') as HTMLButtonElement;

if (!canvas) throw new Error('Canvas not found');

const editor = new GraphEditor(canvas);

// Add some initial nodes
editor.addNode('Node 1', { x: 100, y: 100 });
editor.addNode('Node 2', { x: 400, y: 150 });
editor.addNode('Node 3', { x: 250, y: 300 });

// Add node button handler
let nodeCounter = 4;
addNodeBtn?.addEventListener('click', () => {
  editor.addNode(`Node ${nodeCounter++}`);
});

// Expose editor to window for debugging
(window as any).editor = editor;
