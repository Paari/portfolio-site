// Pixel edges: a composition's frame dissolves into the page in whole cells instead of a gradient.
// A single ring of cells, about half of them kept, so the edge reads as one broken pixel row.
export const EDGE_KEEP = [0.5] as const;

export type EdgeRect = [x: number, y: number, width: number, height: number];

/** Opaque mask rectangles: one solid interior plus a seeded scatter of cells in the edge rings. */
export function pixelEdgeRects(width: number, height: number, cell: number, seed = 1) {
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const depth = Math.max(0, Math.min(EDGE_KEEP.length, Math.floor(Math.min(cols, rows) / 6)));
    let state = (seed >>> 0) || 1;
    const random = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    if (!depth) return { cols, rows, depth, rects: [[0, 0, width, height]] as EdgeRect[] };
    const rects: EdgeRect[] = [[depth * cell, depth * cell, (cols - 2 * depth) * cell, (rows - 2 * depth) * cell]];
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const ring = Math.min(col, row, cols - 1 - col, rows - 1 - row);
            if (ring >= depth || random() >= EDGE_KEEP[ring]!) continue;
            const x = col * cell;
            const y = row * cell;
            rects.push([x, y, Math.min(cell, width - x), Math.min(cell, height - y)]);
        }
    }
    return { cols, rows, depth, rects };
}

export function pixelEdgeMask(width: number, height: number, cell: number, seed = 1) {
    const { rects } = pixelEdgeRects(width, height, cell, seed);
    const round = (value: number) => +value.toFixed(2);
    const shapes = rects.map(([x, y, w, h]) => `<rect x='${round(x)}' y='${round(y)}' width='${round(w)}' height='${round(h)}'/>`).join('');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${round(width)}' height='${round(height)}' shape-rendering='crispEdges'>${shapes}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
