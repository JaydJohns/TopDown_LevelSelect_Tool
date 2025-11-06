# Level Select Builder - Integration Setup Guide

Step-by-step guide to integrate the Level Select Builder into your game project.

## Prerequisites

- A game project with some kind of level/map system
- Basic understanding of JSON configuration
- Text editor or IDE

## Step 1: Copy the Tool

Copy the `Level Select Builder` folder to your project:

```
your-game/
├── src/
├── assets/
└── tools/
    └── level-select-builder/  ← Copy here
```

## Step 2: Create Your Project Config

1. Open `configs/template.json` as a reference
2. Create a new file: `configs/your-project.json`

Example for a 2D platformer:

```json
{
  "name": "Platformer Game",
  "description": "Level editor for our platformer",
  "canvas": {
    "width": 3200,
    "height": 1600,
    "padding": 40,
    "unitSystem": "pixels"
  },
  "acts": [
    {
      "id": 1,
      "name": "🌍 Forest",
      "nodeCount": 12,
      "xPosition": 200
    },
    {
      "id": 2,
      "name": "⛰️ Mountains",
      "nodeCount": 10,
      "xPosition": 1400
    },
    {
      "id": 3,
      "name": "🏰 Castle",
      "nodeCount": 8,
      "xPosition": 2600
    }
  ],
  "nodeTypes": {
    "spawn": {
      "label": "Spawn Point",
      "emoji": "🚀",
      "color": "#10b981"
    },
    "level": {
      "label": "Level",
      "emoji": "📍",
      "color": "#3b82f6"
    },
    "boss": {
      "label": "Boss Battle",
      "emoji": "👹",
      "color": "#dc2626"
    },
    "secret": {
      "label": "Secret Area",
      "emoji": "🔒",
      "color": "#f59e0b"
    }
  },
  "exportFormats": [
    {
      "name": "Game Format (Percentages)",
      "type": "gameFormat"
    },
    {
      "name": "Pixel Format",
      "type": "pixels"
    },
    {
      "name": "JSON",
      "type": "json"
    }
  ]
}
```

### Configuration Options

#### Canvas
- `width` - Canvas width in pixels
- `height` - Canvas height in pixels
- `padding` - Padding around canvas content
- `unitSystem` - Default coordinate system ("pixels", "percentages", "normalized")

#### Acts (Optional)
Define your game's progression phases/acts:
- `id` - Unique act identifier
- `name` - Display name with emoji
- `nodeCount` - Expected number of nodes in this act
- `xPosition` - Horizontal position for this act

#### Node Types
Define available node types:
- `label` - Display name
- `emoji` - Visual indicator
- `color` - For UI highlighting

## Step 3: Update HTML Editor

Edit `level_Select_tool.html` to load your config:

Find this section (around line 30):
```javascript
// At the top of the script, add:
const PROJECT_CONFIG_FILE = 'configs/your-project.json';
```

Or create a generic version:

```html
<script>
  // Allow query parameter or default config
  const urlParams = new URLSearchParams(window.location.search);
  const configName = urlParams.get('config') || 'your-project';
  const CONFIG_FILE = `configs/${configName}.json`;
</script>
```

Usage: `index.html?config=your-project`

## Step 4: Design Your Layout

1. Open `level_Select_tool.html` in a browser
2. Design your level layout by dragging nodes
3. Enable Edit Mode (🔧) to add connections
4. Arrange nodes to match your game's progression

## Step 5: Export Layout

### Option A: Quick Export (JSON)

1. Click **📋 Copy Layout** button
2. Paste into a file: `data/layouts/your-level.json`

### Option B: Export to Your Game Format

If your game uses TypeScript:

```javascript
// Click export, choose "TypeScript"
// Paste output into src/data/levels.ts
```

If your game uses Godot:

```gdscript
# Click export, choose "Godot"
# Paste output into your level script
```

## Step 6: Integrate with Your Game

### For Web Games (JavaScript/TypeScript)

```typescript
import levelData from './data/layouts/your-level.json';

interface GameNode {
  id: string;
  name: string;
  type: string;
  x: number; // 0-100%
  y: number; // 0-100%
}

interface GameLevel {
  nodes: GameNode[];
  connections: Array<{ from: string; to: string }>;
}

async function initializeLevel(layoutFile: string): Promise<GameLevel> {
  const response = await fetch(layoutFile);
  return response.json();
}

// In your game loop:
const level = await initializeLevel('data/layouts/your-level.json');
level.nodes.forEach(node => {
  // Create node in game world
  spawnNode(node.id, node.type, node.x, node.y);
});

level.connections.forEach(conn => {
  // Connect nodes
  connectNodes(conn.from, conn.to);
});
```

### For Godot Games

```gdscript
extends Node2D

var level_data = {
    "nodes": [],
    "connections": []
}

func _ready():
    level_data = {
        # Paste exported data here
    }

    for node_data in level_data["nodes"]:
        create_node(node_data)

    for connection in level_data["connections"]:
        connect_nodes(connection["from"], connection["to"])

func create_node(node_data):
    var node = preload("res://scenes/LevelNode.tscn").instantiate()
    node.position = Vector2(node_data["x"] * 1920 / 100.0,
                             node_data["y"] * 1080 / 100.0)
    add_child(node)
```

### For Unity Games

```csharp
using UnityEngine;
using LevelData;

public class LevelManager : MonoBehaviour {
    public void LoadLevel() {
        var layout = new LevelLayout();

        foreach (var node in layout.Nodes) {
            var worldPos = new Vector2(
                (node.X / 100f) * screenWidth,
                (node.Y / 100f) * screenHeight
            );

            SpawnNode(node.Id, node.Type, worldPos);
        }

        foreach (var connection in layout.Connections) {
            ConnectNodes(connection.From, connection.To);
        }
    }
}
```

## Step 7: Coordinate System Conversion

The editor exports in multiple formats. Convert as needed:

```typescript
import {
  pixelsToPercentages,
  convertCoordinates,
  CoordinateSystem
} from './lib/converter';

// If you exported in pixels but need percentages:
const pixelCoord = { x: 500, y: 300 };
const percentCoord = pixelsToPercentages(pixelCoord, 2400, 800);

// Or use generic converter:
const from: CoordinateSystem = { type: 'pixels', canvasWidth: 2400, canvasHeight: 800 };
const to: CoordinateSystem = { type: 'percentages', canvasWidth: 2400, canvasHeight: 800 };
const converted = convertCoordinates(pixelCoord, from, to);
```

## Step 8: Validate & Test

Use the validation function:

```typescript
import { validateLayout } from './lib/exporter';

const layout = await fetch('data/layouts/your-level.json').then(r => r.json());
const validation = validateLayout(layout);

if (!validation.valid) {
    console.error('Layout validation errors:', validation.errors);
} else {
    console.log('✓ Layout is valid');
}
```

## Advanced: Custom Canvas Sizes

If your game uses different resolutions:

```typescript
import { scaleCoordinates } from './lib/converter';

// Scale from editor size (2400x800) to game size (1920x1080)
const gameCoord = scaleCoordinates(
    { x: 100, y: 200 },
    2400, 800,
    1920, 1080
);
```

## Advanced: Multiple Layouts

Organize complex games with multiple level layouts:

```
data/
├── layouts/
│   ├── act1-level1.json
│   ├── act1-level2.json
│   ├── act2-level1.json
│   └── act2-level2.json
└── levelIndex.json
```

`levelIndex.json`:
```json
{
  "act1": {
    "levels": [
      { "id": "act1-level1", "name": "Forest Entry" },
      { "id": "act1-level2", "name": "Deep Forest" }
    ]
  },
  "act2": {
    "levels": [
      { "id": "act2-level1", "name": "Mountain Base" }
    ]
  }
}
```

Then load dynamically:

```typescript
async function loadLevel(levelId: string) {
  const layout = await fetch(`data/layouts/${levelId}.json`).then(r => r.json());
  return layout;
}
```

## Troubleshooting

### Config not loading?
- Check that `configs/your-project.json` exists and is valid JSON
- Verify file path in HTML editor
- Check browser console for errors

### Coordinates seem wrong?
- Verify your canvas dimensions match config
- Check that you're using the correct coordinate system
- Use `validateLayout()` to check for issues

### How do I use with my existing game?
- Export layout in a format compatible with your game
- Manually convert coordinates if needed using converter functions
- Create adapters/loaders for your specific engine

### Can I edit the layout in my game directly?
Yes! Import the converter and exporter libraries, and you can:
1. Load a layout
2. Let players edit it
3. Export the modified layout
4. Save back to JSON

## Next Steps

1. ✅ Created config for your project
2. ✅ Designed your level layout
3. ✅ Exported in your game's format
4. ✅ Integrated with your game code
5. ✅ Tested and validated

### Tips for Success
- **Keep it simple** - Start with basic layouts, add complexity gradually
- **Test early** - Verify exports work with your game immediately
- **Document node types** - Create a reference for your team
- **Version control** - Commit layout JSON files to git
- **Automate if needed** - Create scripts to convert layouts on build

## Support

For issues:
1. Check the README.md for feature documentation
2. Validate your layout using `validateLayout()`
3. Check browser console for errors
4. Review example configs in `configs/`

Happy level designing! 🎮
