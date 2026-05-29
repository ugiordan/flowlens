# flowlens

Interactive Canvas-based flow visualization engine. Renders animated architecture flow diagrams from declarative JSON with step-by-step playback.

## What it does

Takes a JSON diagram describing nodes (services, databases, webhooks) and flows (step-by-step request paths), renders them on an HTML Canvas with animated pentagon packets traveling along edges. Built for architecture walkthroughs, incident postmortems, and documentation.

## Quick start

```bash
npm install
npm run build
node dist/cli.js serve examples/kserve/diagram.json
```

Opens a browser at `http://127.0.0.1:9000` with an animated KServe inference flow diagram.

### Development

```bash
npm run dev
# Open http://localhost:9000/?load=./examples/kserve/diagram.json
```

## Features

- **Play mode**: Step-by-step animated playback with pentagon packet animations
- **6 node types**: box, icon, hexagon, barrel, container, boundary
- **Edge routing**: Automatic edge-node intersection with directional overrides and waypoints
- **Numbered badges**: Step numbers displayed at edge midpoints
- **Glow effects**: Active nodes glow during playback
- **Click-to-inspect**: Tooltip cards with title, description, details table, and links
- **Zoom/pan**: Mouse wheel zoom (0.2x-4x), drag to pan
- **Keyboard shortcuts**: Space (play/pause), R (reset), T (theme), 1/2/3 (speed)
- **Dark/light theme**: Toggle with T key
- **Canvas-based legend**: Color-coded entries from diagram JSON
- **Snapshot system**: Click any completed step to jump back to that state

## Diagram JSON schema

```json
{
  "meta": { "title": "My Flow", "subtitle": "optional" },
  "nodes": {
    "svc": { "x": 100, "y": 200, "type": "box", "label": "Service", "color": "#58a6ff" },
    "db": { "x": 300, "y": 200, "type": "barrel", "label": "Database", "color": "#8957e5" }
  },
  "flows": {
    "main": {
      "label": "Main Flow",
      "steps": [
        { "mode": "arrow", "from": "svc", "to": "db", "num": 1, "label": "Query" }
      ]
    }
  }
}
```

### Node types

| Type | Shape | Use case |
|------|-------|----------|
| `box` | Rounded rectangle | Services, deployments |
| `icon` | Circle with label | Users, clients |
| `hexagon` | Hexagon | Webhooks, interceptors |
| `barrel` | Cylinder | Databases, storage |
| `container` | Dashed border | Grouping (namespaces) |
| `boundary` | Large dashed border | Infrastructure boundaries |

### Step types

**Arrow**: Animates a pentagon packet from source to target node.
```json
{ "mode": "arrow", "from": "a", "to": "b", "num": 1, "label": "HTTPS" }
```

**Lightup**: Highlights a node without animation.
```json
{ "mode": "lightup", "target": "a", "badge": 1 }
```

## Security

- All DOM content rendered via `textContent` (no innerHTML from user data)
- URL scheme allowlist: only `https:` and `http:` accepted in tooltip links
- JSON embedding escapes `</` and `<!--` for HTML context safety
- CLI binds to `127.0.0.1` by default
- CORS restricted to specific origin (not wildcard)
- Resource limits: max 500 nodes, 50 flows, 100 steps per flow

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| Space | Play/pause |
| R | Reset |
| T | Toggle dark/light theme |
| 1 | Speed 0.5x |
| 2 | Speed 1x |
| 3 | Speed 2x |

## Tech stack

TypeScript (strict), Vite, Canvas 2D, Vitest. Zero runtime dependencies.

## License

Apache-2.0
