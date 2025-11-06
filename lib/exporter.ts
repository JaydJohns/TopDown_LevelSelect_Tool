/**
 * Layout Exporter
 * Converts level layouts to various formats for different game engines
 */

import { convertCoordinates, CoordinateSystem, NodeCoord, roundCoordinates } from './converter';

export interface LayoutNode {
    id: string;
    name: string;
    type: string;
    x: number;
    y: number;
    act?: number;
}

export interface LayoutConnection {
    from: string;
    to: string;
    fromName?: string;
    toName?: string;
}

export interface LayoutData {
    nodes: LayoutNode[];
    connections: LayoutConnection[];
    metadata?: {
        name?: string;
        description?: string;
        createdAt?: string;
    };
}

/**
 * Export layout to game-ready format (percentages for web games)
 */
export function exportToGameFormat(
    layout: LayoutData,
    canvasWidth: number,
    canvasHeight: number
): LayoutData {
    const pixelSystem: CoordinateSystem = {
        type: 'pixels',
        canvasWidth,
        canvasHeight
    };

    const percentageSystem: CoordinateSystem = {
        type: 'percentages',
        canvasWidth,
        canvasHeight
    };

    const convertedNodes = layout.nodes.map(node => ({
        ...node,
        ...roundCoordinates(
            convertCoordinates(
                { x: node.x, y: node.y },
                pixelSystem,
                percentageSystem
            ),
            2 // 2 decimal places
        )
    }));

    return {
        ...layout,
        nodes: convertedNodes
    };
}

/**
 * Export layout as TypeScript/JavaScript
 */
export function exportAsTypeScript(
    layout: LayoutData,
    exportName: string = 'levelLayout'
): string {
    const nodesCode = JSON.stringify(layout.nodes, null, 2);
    const connectionsCode = JSON.stringify(layout.connections, null, 2);

    return `/**
 * Generated Level Layout
 * ${layout.metadata?.name ? `Project: ${layout.metadata.name}` : 'Auto-generated'}
 * ${layout.metadata?.createdAt ? `Created: ${layout.metadata.createdAt}` : ''}
 */

export const ${exportName} = {
    nodes: ${nodesCode},
    connections: ${connectionsCode},
    metadata: ${JSON.stringify(layout.metadata || {}, null, 2)}
} as const;
`;
}

/**
 * Export layout for Godot engine (GDScript)
 */
export function exportForGodot(
    layout: LayoutData,
    canvasWidth: number,
    canvasHeight: number
): string {
    const gameFormat = exportToGameFormat(layout, canvasWidth, canvasHeight);

    const nodesDict = gameFormat.nodes.map(node => {
        return `{
        "id": "${node.id}",
        "name": "${node.name}",
        "type": "${node.type}",
        "x": ${node.x},
        "y": ${node.y}${node.act ? `,\n        "act": ${node.act}` : ''}
    }`;
    }).join(',\n    ');

    const connectionsDict = gameFormat.connections.map(conn => {
        return `{
        "from": "${conn.from}",
        "to": "${conn.to}"
    }`;
    }).join(',\n    ');

    return `# Generated Level Layout for Godot
# ${gameFormat.metadata?.name || 'Level Data'}

var level_data = {
    "nodes": [
        ${nodesDict}
    ],
    "connections": [
        ${connectionsDict}
    ]
}
`;
}

/**
 * Export layout for Unity (C#)
 */
export function exportForUnity(
    layout: LayoutData,
    canvasWidth: number,
    canvasHeight: number
): string {
    const gameFormat = exportToGameFormat(layout, canvasWidth, canvasHeight);

    const nodesCode = gameFormat.nodes.map(node => {
        return `        new Node {
            Id = "${node.id}",
            Name = "${node.name}",
            Type = "${node.type}",
            X = ${node.x}f,
            Y = ${node.y}f${node.act ? `,\n            Act = ${node.act}` : ''}
        }`;
    }).join(',\n');

    const connectionsCode = gameFormat.connections.map(conn => {
        return `        new Connection {
            From = "${conn.from}",
            To = "${conn.to}"
        }`;
    }).join(',\n');

    return `using System;
using System.Collections.Generic;

namespace LevelData {
    public class Node {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Type { get; set; }
        public float X { get; set; }
        public float Y { get; set; }
        public int? Act { get; set; }
    }

    public class Connection {
        public string From { get; set; }
        public string To { get; set; }
    }

    public class LevelLayout {
        public List<Node> Nodes { get; set; } = new();
        public List<Connection> Connections { get; set; } = new();

        public LevelLayout() {
            Nodes.AddRange(new[] {
${nodesCode}
            });

            Connections.AddRange(new[] {
${connectionsCode}
            });
        }
    }
}
`;
}

/**
 * Export raw layout as formatted JSON
 */
export function exportAsJSON(layout: LayoutData, pretty: boolean = true): string {
    return JSON.stringify(layout, null, pretty ? 2 : undefined);
}

/**
 * Export layout with all coordinate system variants
 */
export function exportWithMultipleFormats(
    layout: LayoutData,
    canvasWidth: number,
    canvasHeight: number
): Record<string, LayoutData> {
    const pixelSystem: CoordinateSystem = {
        type: 'pixels',
        canvasWidth,
        canvasHeight
    };

    const percentageSystem: CoordinateSystem = {
        type: 'percentages',
        canvasWidth,
        canvasHeight
    };

    const normalizedSystem: CoordinateSystem = {
        type: 'normalized',
        canvasWidth,
        canvasHeight
    };

    const toFormat = (system: CoordinateSystem): LayoutData => {
        const nodes = layout.nodes.map(node => {
            const converted = convertCoordinates(
                { x: node.x, y: node.y },
                pixelSystem,
                system
            );
            return {
                ...node,
                x: roundCoordinates(converted).x,
                y: roundCoordinates(converted).y
            };
        });

        return {
            ...layout,
            nodes
        };
    };

    return {
        pixels: toFormat(pixelSystem),
        percentages: toFormat(percentageSystem),
        normalized: toFormat(normalizedSystem)
    };
}

/**
 * Validate layout structure
 */
export function validateLayout(layout: LayoutData): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!layout.nodes || layout.nodes.length === 0) {
        errors.push('Layout must have at least one node');
    }

    if (!layout.connections) {
        errors.push('Layout must have a connections array');
    }

    // Check for required node fields
    layout.nodes?.forEach((node, idx) => {
        if (!node.id) errors.push(`Node ${idx}: missing id`);
        if (!node.type) errors.push(`Node ${idx}: missing type`);
        if (typeof node.x !== 'number') errors.push(`Node ${idx}: missing or invalid x`);
        if (typeof node.y !== 'number') errors.push(`Node ${idx}: missing or invalid y`);
    });

    // Check that all connections reference existing nodes
    const nodeIds = new Set(layout.nodes?.map(n => n.id) || []);
    layout.connections?.forEach((conn, idx) => {
        if (!nodeIds.has(conn.from)) {
            errors.push(`Connection ${idx}: 'from' node '${conn.from}' does not exist`);
        }
        if (!nodeIds.has(conn.to)) {
            errors.push(`Connection ${idx}: 'to' node '${conn.to}' does not exist`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
}
