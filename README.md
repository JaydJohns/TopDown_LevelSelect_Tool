# Level Select Builder

A reusable, project-agnostic dev tool for designing and editing game level layouts. Supports multiple coordinate systems and exports to various game engines.

## Features

✨ **Universal Level Editor**
- Design level layouts with visual node placement
- Drag nodes to reposition them
- Draw connections between nodes with SVG curves
- Edit mode for creating new connections
- Move mode for repositioning nodes

🎲 **Node Type Shuffling**
- Randomize node types while maintaining distribution
- Keep special nodes (start/boss) fixed
- Perfect for roguelike games with procedural variety

📤 **Multi-Format Export**
- **Game Format** - 0-100% coordinates for web games
- **Pixel Format** - Absolute pixel coordinates
- **TypeScript** - Directly usable in web projects
- **Godot** - GDScript format
- **Unity** - C# format
- **JSON** - Raw data export

🔄 **Coordinate Conversion**
- Automatic conversion between pixels, percentages, and normalized coordinates
- Scale layouts for different canvas sizes
- Batch processing for entire layouts

📋 **Project Configuration**
- Define canvas size, padding, and coordinate system
- Customize node types with emojis and colors
- Pre-configure act/level structure
- Easy switching between projects

## Quick Start

### 1. Open the Editor

```bash
open level_Select_tool.html
```

### 2. Design Your Layout

- **View Mode** (default): Pan with scroll, zoom with mouse wheel
- **Edit Mode** (🔧): Click nodes to create connections
- **Move Mode** (📍): Drag nodes to reposition

### 3. Export Your Layout

Click **📋 Copy Layout** to copy the current layout as JSON, or use the export panel to choose a format.

## Project Setup

### For Existing Projects

1. **Copy this folder** to your project:
   ```
   your-game-project/
   └── tools/
       └── level-select-builder/
   ```

2. **Create a config file** in `configs/your-project.json`:
   ```json
   {
     "name": "Your Game",
     "canvas": {
       "width": 2400,
       "height": 800,
       "padding": 40,
       "unitSystem": "pixels"
     },
     "nodeTypes": {
       "combat": { "label": "Combat", "emoji": "⚔️", "color": "#ef4444" },
       "rest": { "label": "Rest", "emoji": "❤️", "color": "#10b981" }
     }
   }
   ```

3. **Update the HTML editor** to load your config:
   ```javascript
   const configName = 'your-project'; // loads configs/your-project.json
   ```

4. **Export and integrate**:
   - Use the export options to get your layout in your game's format
   - Import the layout into your game's map system

### For New Projects

1. Create a new config in `configs/my-game.json` (use `template.json` as a reference)
2. Open the HTML editor and point it to your config
3. Design your level layout
4. Export in your target format

## File Structure

```
level-select-builder/
├── level_Select_tool.html                  # Main editor (Universal)
├── editor/
│   ├── index.html                           # Generic reusable editor
│   ├── styles.css
│   └── editor.js
├── configs/
│   ├── dreamweavers.json                    # Dreamweavers config
│   ├── template.json                        # Template for new projects
│   └── [your-project].json
├── lib/
│   ├── converter.ts                         # Coordinate conversion utilities
│   ├── exporter.ts                          # Export to different formats
│   └── types.ts                             # TypeScript type definitions
├── mapGenerator.ts                          # Original Dreamweavers map generator
└── docs/
    ├── README.md (this file)
    └── SETUP_GUIDE.md
```

## Usage Examples

### TypeScript Project

```typescript
import { initialLayout } from './level-select-builder/mapGenerator';

// Use layout directly in your game
const nodes = initialLayout.nodes;
const connections = initialLayout.connections;
```

### JavaScript Project

Export as JSON from the editor, then:

```javascript
const layout = await fetch('layout.json').then(r => r.json());
initializeMap(layout.nodes, layout.connections);
```

### Godot Project

Export to Godot format, paste into your script:

```gdscript
var level_data = {
    "nodes": [...],
    "connections": [...]
}
```

### Unity Project

Export to C# format, paste into your project:

```csharp
var levelLayout = new LevelLayout();
foreach (var node in levelLayout.Nodes) {
    // Create node in game
}
```

## Coordinate Systems

### Pixels (Absolute)
- Used for: Canvas-relative positioning
- Range: 0 to canvas dimension
- Example: `{x: 100, y: 200}`

### Percentages (Relative)
- Used for: Responsive web games
- Range: 0-100
- Example: `{x: 50, y: 25}`

### Normalized (Float)
- Used for: Graphics engines, shaders
- Range: 0.0 to 1.0
- Example: `{x: 0.5, y: 0.25}`

## API Reference

### Converter Functions

```typescript
// Convert pixels to percentages
pixelsToPercentages({x: 100, y: 200}, 2400, 800)

// Convert percentages to pixels
percentagesToPixels({x: 50, y: 25}, 2400, 800)

// Generic conversion
convertCoordinates(coord, fromSystem, toSystem)

// Batch process
convertCoordinatesBatch(coords, fromSystem, toSystem)

// Scale for different resolutions
scaleCoordinates(coord, 2400, 800, 1920, 1080)
```

### Exporter Functions

```typescript
// Export to game format (percentages)
exportToGameFormat(layout, canvasWidth, canvasHeight)

// Export as TypeScript
exportAsTypeScript(layout, 'myLayout')

// Export for specific engines
exportForGodot(layout, width, height)
exportForUnity(layout, width, height)

// Get all formats at once
exportWithMultipleFormats(layout, width, height)

// Validate layout structure
validateLayout(layout)
```

## Tips & Tricks

### Organizing Complex Layouts

1. **Use act structure** - Organize nodes by game progression phases
2. **Name consistently** - Use descriptive names that indicate node purpose
3. **Color code** - Assign colors to node types for quick identification

### Optimizing Node Distribution

- **Combat Heavy** - More challenging game, higher skill requirement
- **Rest/Shop Heavy** - Player-friendly, strategic depth
- **Mixed** - Balanced difficulty progression

### Exporting for Multiple Engines

```typescript
const formats = exportWithMultipleFormats(layout, 2400, 800);
console.log(formats.pixels);      // Absolute positioning
console.log(formats.percentages); // Responsive web
console.log(formats.normalized);  // Engine-agnostic
```

## Contributing

To add support for new game engines:

1. Create an export function in `lib/exporter.ts`
2. Follow the naming pattern: `exportForEngineName()`
3. Test with sample layouts
4. Add documentation

## Troubleshooting

### Lines not connecting correctly?
- Check that both nodes are in the canvas area
- Ensure Edit Mode is ON (🔧 button)
- Verify node IDs are unique

### Layout not exporting?
- Validate layout structure using `validateLayout()`
- Check canvas dimensions in config
- Ensure all nodes have id, type, x, y

### Positions off in game?
- Verify coordinate system matches (pixels vs percentages)
- Check canvas padding is accounted for
- Ensure canvas dimensions match your game

## License

This tool is provided as-is for game development use.

## Support

For issues or feature requests, check the docs folder or create an issue in your project.
