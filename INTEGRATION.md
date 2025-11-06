# Level Select Builder - Integration Overview

This is a **universal dev tool** for designing game level layouts. Use it across multiple game projects.

## Quick Summary

| Feature | Details |
|---------|---------|
| **Purpose** | Design and edit game level layouts with visual node placement |
| **Output Formats** | JSON, TypeScript, Godot, Unity, and more |
| **Coordinate Systems** | Pixels, Percentages, Normalized (0.0-1.0) |
| **Sharing** | One tool, many projects via config files |

## Architecture

```
Level Select Builder
├── Editor (HTML + JS)
├── Configs (JSON)
├── Libraries (TypeScript)
└── Utilities (Conversion, Export)

Projects using it:
├── Dreamweaver V2 (configs/dreamweavers.json)
├── My Platformer (configs/platformer.json)
├── Top-Down Dungeon (configs/dungeon.json)
└── [Any other game project]
```

## How It Works

### 1. Configuration
Each project has a config file that defines:
- Canvas size (2400x800, 1920x1080, etc.)
- Node types (Combat, Rest, Boss, etc.)
- Act/level structure
- Export formats

### 2. Design
- Drag nodes to position them
- Draw connections between nodes
- Enable Edit Mode to add/remove connections
- Enable Move Mode to reposition nodes

### 3. Export
- Choose your target format (percentages for web, pixels for canvas, etc.)
- Get the layout ready for your game
- Copy directly or save as file

### 4. Integration
- Use exported data in your game code
- Convert coordinates if needed
- Validate layout with included utilities

## Project Integration Checklist

For each new game project:

- [ ] Create `configs/my-game.json` with your settings
- [ ] Update HTML editor to load your config (or use query parameter)
- [ ] Design your level layout in the editor
- [ ] Test export in your target format
- [ ] Integrate layout loader in your game code
- [ ] Verify coordinates match your game's coordinate system
- [ ] Add layout JSON files to version control

## Examples

### Example 1: Web-Based Puzzle Game

**Config**: `configs/puzzle-game.json`
```json
{
  "name": "Puzzle Master",
  "canvas": { "width": 1920, "height": 1080 },
  "nodeTypes": {
    "puzzle": { "label": "Puzzle", "emoji": "🧩" },
    "hint": { "label": "Hint", "emoji": "💡" },
    "boss": { "label": Final Puzzle", "emoji": "👑" }
  }
}
```

**Export**: Choose "Game Format (Percentages)"
```javascript
const layout = {
  nodes: [
    { id: "p1", type: "puzzle", x: 25, y: 30 },
    { id: "p2", type: "puzzle", x: 50, y: 45 }
  ],
  connections: [
    { from: "p1", to: "p2" }
  ]
};
```

**Game Integration**:
```javascript
// Load layout
const puzzles = await loadLayout('puzzle-game');

// Position in game
puzzles.nodes.forEach(node => {
  const screenX = (node.x / 100) * gameWidth;
  const screenY = (node.y / 100) * gameHeight;
  createPuzzle(node.id, screenX, screenY);
});
```

### Example 2: Godot Roguelike

**Export**: Choose "Godot"

```gdscript
# Paste directly into your level script
extends Node2D

var level_data = {
    "nodes": [
        {"id": "start", "type": "rest", "x": 25, "y": 50},
        {"id": "combat1", "type": "combat", "x": 50, "y": 40}
    ],
    "connections": [...]
}

func _ready():
    for node in level_data["nodes"]:
        var spawn_pos = Vector2(
            node.x * get_viewport_rect().size.x / 100,
            node.y * get_viewport_rect().size.y / 100
        )
        spawn_node(node, spawn_pos)
```

### Example 3: Unity Top-Down Adventure

**Export**: Choose "Unity"

```csharp
// C# code ready to paste into Unity
public class LevelManager : MonoBehaviour {
    private LevelLayout layout = new LevelLayout();

    void Start() {
        foreach (var node in layout.Nodes) {
            var worldPos = new Vector3(
                node.X, 0, node.Y
            );
            SpawnNode(node.Id, node.Type, worldPos);
        }
    }
}
```

## Workflow Examples

### Workflow A: Single Tool, Multiple Projects

```
Developer creates levels:
  1. Open Level Select Builder
  2. Load project config (dreamweavers.json)
  3. Design level
  4. Export as JSON
  5. Save to project/data/layouts/level-1.json
  6. Commit to git

Game developer integrates:
  7. Load from project/data/layouts/level-1.json
  8. Parse and create game world
```

### Workflow B: Collaborative Design

```
Level Designer (with editor):
  1. Designs level in tool
  2. Exports as JSON
  3. Commits to shared git repo

Game Programmer:
  4. Pulls latest layout
  5. Integrates into game automatically
  6. Tests and iterates
  7. Feedback to designer
```

### Workflow C: Multi-Format Support

```
Same layout, multiple engines:
  1. Designer creates one layout
  2. Export as TypeScript
  3. Export as Godot
  4. Export as Unity
  5. All teams use same design, different formats
```

## File Organization Patterns

### Pattern 1: Tool in Project Root

```
my-game-project/
├── tools/
│   └── level-select-builder/
│       ├── level_Select_tool.html
│       ├── configs/
│       │   ├── my-game.json
│       │   └── levels/
│       └── lib/
├── src/
│   └── data/
│       └── layouts/
│           ├── act1-level1.json
│           └── act1-level2.json
└── README.md
```

### Pattern 2: Shared Tool, Multiple Projects

```
game-development/
├── level-select-builder/  (shared)
│   ├── level_Select_tool.html
│   ├── configs/
│   │   ├── game-a.json
│   │   ├── game-b.json
│   │   └── game-c.json
│   └── lib/
├── game-a/
│   └── assets/layouts/
├── game-b/
│   └── data/levels/
└── game-c/
    └── content/maps/
```

## Best Practices

### 1. Configuration Management

✅ **Do**:
- Keep configs version controlled
- Use descriptive names for node types
- Document canvas dimensions

❌ **Don't**:
- Hardcode coordinates
- Use overly generic node names
- Mix different coordinate systems

### 2. Export Strategy

✅ **Do**:
- Export in your game's native format
- Validate exports before using
- Keep multiple format exports for flexibility

❌ **Don't**:
- Edit exported JSON manually
- Mix formats in one project
- Forget to update after redesigns

### 3. Integration

✅ **Do**:
- Create adapters for your game engine
- Validate layouts on load
- Document your coordinate mapping

❌ **Don't**:
- Parse JSON directly in game code
- Assume coordinate conversions
- Skip validation

## Advanced Usage

### Custom Coordinate Conversion

```typescript
import { convertCoordinates } from './lib/converter';

// Your game uses world coordinates (-1000 to 1000)
const editorSystem = { type: 'percentages', canvasWidth: 2400, canvasHeight: 800 };
const gameSystem = { type: 'custom', min: -1000, max: 1000 };

// Convert editor percentages to game world coords
const gameCoord = convertCoordinates(editorCoord, editorSystem, gameSystem);
```

### Batch Export All Formats

```typescript
import { exportWithMultipleFormats } from './lib/exporter';

const formats = exportWithMultipleFormats(layout, 2400, 800);

// Use whichever format your game needs
console.log(formats.percentages); // For web games
console.log(formats.pixels);      // For canvas
console.log(formats.normalized);  // For engines
```

### Automatic Layout Loading

```typescript
class LevelManager {
  async loadLevel(projectName: string, levelId: string) {
    const response = await fetch(
      `./tools/level-select-builder/data/${projectName}/${levelId}.json`
    );
    return response.json();
  }
}
```

## Troubleshooting Integration

| Issue | Solution |
|-------|----------|
| Coordinates off by 2x | Check canvas dimensions in config |
| Nodes not visible | Verify coordinate system conversion |
| Layout won't load | Run `validateLayout()` to check structure |
| Export fails | Check config exists and is valid JSON |

## Questions?

- **How do I add a new node type?** → Edit `configs/your-project.json`
- **Can I use in production?** → Yes, export and load at runtime
- **Multiple layout versions?** → Export each as separate JSON file
- **Procedural generation?** → Use exported layout as base template
- **Branching paths?** → Use connections to define branches

## Next Steps

1. Read the **README.md** for detailed feature documentation
2. Follow **SETUP_GUIDE.md** for step-by-step integration
3. Check `configs/template.json` for configuration reference
4. Review example projects in other game folders

---

**The Level Select Builder is your visual level design tool** - design once, export for any engine! 🎮✨
