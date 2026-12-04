// Pixel edges: a composition's frame dissolves into the page through a narrow band of small cells
// whose density thins out towards the edge, like a gradient made of pixels.
// Gentle by design: a short band, and even the outermost cells keep about a third of their pixels.
export const EDGE_BAND = 4;
export const EDGE_FLOOR = 0.35;
export const EDGE_CELL = 0.4;

export type EdgeRect = [x: number, y: number, width: number, height: number];

const generator = (seed: number) => {
    let state = (seed >>> 0) || 1;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

/** Opaque mask rectangles (row runs). Cells near the edge survive with a probability that ramps up inwards. */
export function pixelEdgeRects(width: number, height: number, cell: number, seed = 1) {
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const band = Math.max(0, Math.min(EDGE_BAND, Math.floor(Math.min(cols, rows) / 6)));
    if (!band) return { cols, rows, band, rects: [[0, 0, width, height]] as EdgeRect[] };
    const random = generator(seed);
    const rects: EdgeRect[] = [];
    for (let row = 0; row < rows; row++) {
        let start = -1;
        for (let col = 0; col <= cols; col++) {
            let kept = false;
            if (col < cols) {
                const distance = Math.min(col, row, cols - 1 - col, rows - 1 - row);
                // Smoothstep ramp from EDGE_FLOOR at the outer edge to solid by the inner edge of the band.
                const t = Math.min(1, (distance + .5) / band);
                kept = distance >= band || random() < EDGE_FLOOR + (1 - EDGE_FLOOR) * t * t * (3 - 2 * t);
            }
            if (kept && start < 0) start = col;
            if (!kept && start >= 0) {
                const x = start * cell;
                const y = row * cell;
                rects.push([x, y, Math.min((col - start) * cell, width - x), Math.min(cell, height - y)]);
                start = -1;
            }
        }
    }
    return { cols, rows, band, rects };
}

/** A PNG mask drawn on a canvas; small and fast even with many edge cells. */
export function pixelEdgeMask(width: number, height: number, cell: number, seed = 1) {
    const { rects } = pixelEdgeRects(width, height, cell, seed);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const context = canvas.getContext('2d');
    if (!context) return 'none';
    context.fillStyle = '#000';
    for (const [x, y, w, h] of rects) context.fillRect(Math.round(x), Math.round(y), Math.round(x + w) - Math.round(x), Math.round(y + h) - Math.round(y));
    return `url("${canvas.toDataURL('image/png')}")`;
}
