# Level Select Builder - Project Structure

Complete overview of the reusable level design tool and how it's organized.

## Directory Structure

```
Level Select Builder/
│
├── 📄 level_Select_tool.html
│   └── Main editor (Universal - works with any project)
│       Features: Node placement, connection drawing, live preview
│
├── 📁 configs/
│   ├── dreamweavers.json          ← Dreamweavers project config
│   ├── template.json              ← Template for new projects
│   └── [your-project].json        ← Add your project configs here
│
├── 📁 lib/
│   ├── converter.ts               ← Coordinate system conversion
│   ├── exporter.ts                ← Export to different formats
│   └── types.ts                   ← Shared TypeScript types (future)
│
├── 📁 docs/
│   ├── README.md                  ← Feature documentation
│   ├── SETUP_GUIDE.md             ← Integration guide
│   ├── INTEGRATION.md             ← Multi-project overview
│   └── PROJECT_STRUCTURE.md       ← This file
│
└── 📄 mapGenerator.ts
    └── Generated map system for Dreamweavers V2
        (Auto-generated from editor exports)
```

## Core Components

### 1. Editor (`level_Select_tool.html`)

**What it does:**
- Visual level design with drag-and-drop nodes
- Connection drawing with Bezier curves
- Real-time preview of node placements
- Multiple edit modes (Edit/Move/View)
- Node type assignment with emoji/color coding

**Who uses it:**
- Level designers
- Game designers
- Anyone designing level layouts

**Key features:**
- 🎨 Visual node placement
- 🔗 Connection drawing with SVG
- 🎲 Node type shuffling for roguelikes
- 📋 Multi-format export
- 💾 Local save/load with localStorage

### 2. Configuration System (`configs/`)

**Dreamweavers Config** (`configs/dreamweavers.json`)
```json
{
  "name": "Dreamweavers V2",
  "canvas": { "width": 2400, "height": 800, "padding": 40 },
  "acts": 3,
  "nodeTypes": { "combat", "rest", "elite", "shop", "event", "boss", "start" }
}
```

**Template** (`configs/template.json`)
- Base config for new projects
- All available options documented
- Copy and customize for your game

**Project Configs**
- One per game project
- Defines canvas size, node types, acts
- Tailored to your game's needs

### 3. Conversion Library (`lib/converter.ts`)

**Purpose:** Convert coordinates between different systems

**Functions:**
```typescript
pixelsToPercentages()      // Pixel → Percentage
percentagesToPixels()      // Percentage → Pixel
pixelsToNormalized()       // Pixel → Normalized (0.0-1.0)
normalizedToPixels()       // Normalized → Pixel
convertCoordinates()       // Generic converter
convertCoordinatesBatch()  // Batch convert array
scaleCoordinates()         // Scale for different resolutions
roundCoordinates()         // Round to precision
```

**Use when:**
- Your game uses different coordinate system than editor
- Converting between pixels and percentages
- Scaling layouts for different screen sizes
- Porting to multiple game engines

### 4. Export Library (`lib/exporter.ts`)

**Purpose:** Export layouts in various game engine formats

**Export Functions:**
```typescript
exportToGameFormat()       // Web game format (percentages)
exportAsTypeScript()       // TypeScript module
exportAsJSON()             // Raw JSON
exportForGodot()           // GDScript
exportForUnity()           // C#
exportWithMultipleFormats() // All formats at once
validateLayout()           // Validate structure
```

**Supported Formats:**
- 📱 **Web Games** - JavaScript/TypeScript with percentages
- 🎮 **Godot** - GDScript format
- 🎯 **Unity** - C# classes
- 📊 **JSON** - Raw data
- 📄 **Pixels** - Absolute coordinates

### 5. Documentation

| File | Purpose | Audience |
|------|---------|----------|
| **README.md** | Feature docs, API reference | Everyone |
| **SETUP_GUIDE.md** | Step-by-step integration | Developers |
| **INTEGRATION.md** | Architecture, examples | Tech leads |
| **PROJECT_STRUCTURE.md** | This file - overview | Everyone |

## Data Flow

```
1. DESIGN
   └─→ Level Designer uses HTML editor
       - Drag nodes to position
       - Draw connections
       - Assign node types

2. EXPORT
   └─→ Choose export format
       - Game Format (percentages)
       - TypeScript module
       - Godot GDScript
       - Unity C#
       - Raw JSON

3. CONVERT (if needed)
   └─→ Use converter.ts to transform coordinates
       - Pixels ↔ Percentages ↔ Normalized
       - Scale for different resolutions

4. INTEGRATE
   └─→ Load in game code
       - JSON loader
       - TypeScript import
       - Engine-specific parser

5. VALIDATE
   └─→ Use exporter.validateLayout()
       - Check structure
       - Verify connections
       - Report errors
```

## Configuration Reference

### Canvas Settings
```json
{
  "canvas": {
    "width": 2400,      // Canvas width in pixels
    "height": 800,      // Canvas height in pixels
    "padding": 40,      // Padding around content
    "unitSystem": "pixels"
  }
}
```

### Act Structure
```json
{
  "acts": [
    {
      "id": 1,
      "name": "Act One",
      "nodeCount": 8,
      "xPosition": 100
    }
  ]
}
```

### Node Types
```json
{
  "nodeTypes": {
    "combat": {
      "label": "Combat",
      "emoji": "⚔️",
      "color": "#ef4444"
    }
  }
}
```

## Usage Patterns

### Pattern 1: Single Project
```
Project A
├── tools/level-select-builder/
│   ├── configs/project-a.json
│   └── level_Select_tool.html
└── src/data/layouts/
    └── level-1.json
```

### Pattern 2: Multi-Project
```
Shared Tools
├── level-select-builder/
│   ├── configs/game-a.json
│   ├── configs/game-b.json
│   └── configs/game-c.json

Project A → tools/data/layouts/
Project B → tools/data/layouts/
Project C → tools/data/layouts/
```

### Pattern 3: Multiple Levels
```
Project
├── tools/level-select-builder/
└── data/layouts/
    ├── act1/
    │   ├── level-1.json
    │   ├── level-2.json
    │   └── level-3.json
    ├── act2/
    │   ├── level-1.json
    │   └── level-2.json
    └── manifest.json
```

## Integration Checklist

For each new project:

- [ ] Copy `Level Select Builder` to your project
- [ ] Create `configs/my-game.json` from template
- [ ] Update HTML editor to load your config
- [ ] Design levels in the editor
- [ ] Test export in your target format
- [ ] Create layout loader in your game
- [ ] Test coordinate system matches
- [ ] Add layout JSON to version control
- [ ] Document node type conventions for your team
- [ ] Set up automated layout validation (optional)

## File Sizes

| File | Size | Purpose |
|------|------|---------|
| level_Select_tool.html | ~50KB | Editor UI + functionality |
| converter.ts | ~6KB | Coordinate utilities |
| exporter.ts | ~10KB | Export formatters |
| mapGenerator.ts | ~13KB | Dreamweavers map gen |
| configs/*.json | ~2-5KB | Project settings |
| documentation | ~30KB | Setup & integration guides |

**Total:** ~120KB - Lightweight, easy to include in projects

## Key Concepts

### Coordinate Systems

1. **Pixels** - Absolute positioning
   - Used by: Canvas, SVG coordinates
   - Range: 0 to canvas dimension
   - Example: x=100, y=200

2. **Percentages** - Relative to canvas
   - Used by: Responsive web games
   - Range: 0 to 100
   - Example: x=50, y=25

3. **Normalized** - Float 0.0 to 1.0
   - Used by: Graphics engines, shaders
   - Range: 0.0 to 1.0
   - Example: x=0.5, y=0.25

### Node Types

Define different encounter types:
- **Combat** - Battle encounters
- **Rest** - Safe zones
- **Elite** - Challenging encounters
- **Boss** - Final encounters
- **Shop** - Merchant areas
- **Event** - Story/choice points
- **Start** - Player spawn point

### Connections

Define the level graph:
- Directed edges (from → to)
- Can create branches and loops
- Unlocked as player progresses
- Validated automatically

## Export Workflow

```
Design in Editor
     ↓
Click "Export"
     ↓
Choose Format:
  - Game Format (percentages)
  - TypeScript
  - Godot
  - Unity
  - JSON
     ↓
Copy or Download
     ↓
Integrate into Game
     ↓
Test & Validate
     ↓
Commit to Version Control
```

## Performance Notes

- **Editor**: Lightweight HTML/JS, runs in any browser
- **Conversion**: O(n) complexity, instant for typical layouts
- **Export**: Milliseconds for 100+ node layouts
- **Validation**: Fast, comprehensive error checking

## Future Enhancements

Potential improvements (not included):
- Visual flow diagrams
- Difficulty curve analysis
- Multiplayer level sharing
- Real-time collaboration
- Git integration
- Automated testing
- Analytics tracking
- Level templates

## Support & Resources

- **README.md** - Feature documentation
- **SETUP_GUIDE.md** - Integration tutorial
- **INTEGRATION.md** - Multi-project guide
- **Template.json** - Configuration reference
- **Converter.ts** - API documentation
- **Exporter.ts** - Export format specs

## Getting Started

1. **For Level Designers**: Open `level_Select_tool.html` and start designing
2. **For Programmers**: Read `SETUP_GUIDE.md` for integration
3. **For Game Leads**: Read `INTEGRATION.md` for project architecture
4. **For New Projects**: Copy `configs/template.json` and customize

---

**Level Select Builder: Design once, ship everywhere! 🎮**
