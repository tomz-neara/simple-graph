# Simple Graph Editor

A canvas-based node graph editor built with Vite and TypeScript, similar to LiteGraph/ComfyUI.

## Features

- **Node Management**: Create and position nodes on an infinite canvas
- **Field System**: Each node can have customizable fields with different types (string, number, boolean)
- **Node Connections**: Connect nodes together by dragging from one node's connection point (center dot) to another
- **Pan & Zoom**: Navigate the canvas with mouse controls
- **Visual Feedback**: Selected nodes are highlighted, temporary connections shown while dragging

## Getting Started

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## Controls

- **Left Click + Drag on node**: Move the node
- **Left Click on connection point (blue dot)**: Start creating a connection
- **Drag to another node's connection point**: Complete the connection
- **Shift + Left Click + Drag**: Pan the canvas
- **Middle Mouse + Drag**: Pan the canvas
- **Mouse Wheel**: Zoom in/out
- **Add Node button**: Create a new node at the center of the viewport

## Architecture

- `src/types.ts` - TypeScript type definitions
- `src/Node.ts` - Node rendering and hit detection logic
- `src/GraphEditor.ts` - Main graph editor with canvas management and interactions
- `src/main.ts` - Application entry point
- `src/style.css` - Styling

## Customization

You can easily extend the application by:

- Adding new field types in `types.ts`
- Customizing node appearance in `Node.ts`
- Adding more interaction modes in `GraphEditor.ts`
- Implementing save/load functionality using the `getState()` method
