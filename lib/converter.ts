/**
 * Coordinate Converter
 * Handles conversion between different coordinate systems (pixels, percentages, etc.)
 * Used to export level layouts to different game engines
 */

export interface CoordinateSystem {
    type: 'pixels' | 'percentages' | 'normalized';
    canvasWidth?: number;
    canvasHeight?: number;
    scale?: number;
}

export interface NodeCoord {
    x: number;
    y: number;
}

/**
 * Convert pixel coordinates to percentages
 * @param pixels Coordinates in pixels
 * @param canvasWidth Canvas width in pixels
 * @param canvasHeight Canvas height in pixels
 * @returns Coordinates as percentages (0-100)
 */
export function pixelsToPercentages(
    pixels: NodeCoord,
    canvasWidth: number,
    canvasHeight: number
): NodeCoord {
    return {
        x: (pixels.x / canvasWidth) * 100,
        y: (pixels.y / canvasHeight) * 100
    };
}

/**
 * Convert percentage coordinates to pixels
 * @param percentages Coordinates as percentages (0-100)
 * @param canvasWidth Canvas width in pixels
 * @param canvasHeight Canvas height in pixels
 * @returns Coordinates in pixels
 */
export function percentagesToPixels(
    percentages: NodeCoord,
    canvasWidth: number,
    canvasHeight: number
): NodeCoord {
    return {
        x: (percentages.x / 100) * canvasWidth,
        y: (percentages.y / 100) * canvasHeight
    };
}

/**
 * Convert to normalized coordinates (0.0 - 1.0)
 * @param pixels Coordinates in pixels
 * @param canvasWidth Canvas width in pixels
 * @param canvasHeight Canvas height in pixels
 * @returns Normalized coordinates (0.0-1.0)
 */
export function pixelsToNormalized(
    pixels: NodeCoord,
    canvasWidth: number,
    canvasHeight: number
): NodeCoord {
    return {
        x: pixels.x / canvasWidth,
        y: pixels.y / canvasHeight
    };
}

/**
 * Convert from normalized coordinates back to pixels
 * @param normalized Coordinates in normalized form (0.0-1.0)
 * @param canvasWidth Canvas width in pixels
 * @param canvasHeight Canvas height in pixels
 * @returns Coordinates in pixels
 */
export function normalizedToPixels(
    normalized: NodeCoord,
    canvasWidth: number,
    canvasHeight: number
): NodeCoord {
    return {
        x: normalized.x * canvasWidth,
        y: normalized.y * canvasHeight
    };
}

/**
 * Generic coordinate converter
 * @param coord Coordinates to convert
 * @param from Source coordinate system
 * @param to Target coordinate system
 * @returns Converted coordinates
 */
export function convertCoordinates(
    coord: NodeCoord,
    from: CoordinateSystem,
    to: CoordinateSystem
): NodeCoord {
    if (!from.canvasWidth || !from.canvasHeight) {
        throw new Error('Canvas dimensions required for coordinate conversion');
    }
    if (!to.canvasWidth || !to.canvasHeight) {
        throw new Error('Canvas dimensions required for coordinate conversion');
    }

    // Convert to pixels as intermediate format
    let pixelCoord: NodeCoord;

    switch (from.type) {
        case 'pixels':
            pixelCoord = coord;
            break;
        case 'percentages':
            pixelCoord = percentagesToPixels(coord, from.canvasWidth, from.canvasHeight);
            break;
        case 'normalized':
            pixelCoord = normalizedToPixels(coord, from.canvasWidth, from.canvasHeight);
            break;
        default:
            throw new Error(`Unknown source coordinate system: ${from.type}`);
    }

    // Convert from pixels to target format
    switch (to.type) {
        case 'pixels':
            return pixelCoord;
        case 'percentages':
            return pixelsToPercentages(pixelCoord, to.canvasWidth, to.canvasHeight);
        case 'normalized':
            return pixelsToNormalized(pixelCoord, to.canvasWidth, to.canvasHeight);
        default:
            throw new Error(`Unknown target coordinate system: ${to.type}`);
    }
}

/**
 * Batch convert an array of coordinates
 */
export function convertCoordinatesBatch(
    coords: NodeCoord[],
    from: CoordinateSystem,
    to: CoordinateSystem
): NodeCoord[] {
    return coords.map(coord => convertCoordinates(coord, from, to));
}

/**
 * Scale coordinates relative to a new canvas size
 * Useful when moving layouts between different resolution displays
 */
export function scaleCoordinates(
    coord: NodeCoord,
    fromCanvasWidth: number,
    fromCanvasHeight: number,
    toCanvasWidth: number,
    toCanvasHeight: number
): NodeCoord {
    const scaleX = toCanvasWidth / fromCanvasWidth;
    const scaleY = toCanvasHeight / fromCanvasHeight;

    return {
        x: coord.x * scaleX,
        y: coord.y * scaleY
    };
}

/**
 * Round coordinates to nearest pixel
 */
export function roundCoordinates(coord: NodeCoord, decimals: number = 0): NodeCoord {
    const factor = Math.pow(10, decimals);
    return {
        x: Math.round(coord.x * factor) / factor,
        y: Math.round(coord.y * factor) / factor
    };
}
