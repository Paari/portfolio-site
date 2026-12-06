import { clamp, hash, readPalette, rgba, type Palette, type RGB } from './pixel';

// The opening: one pixel on the page colour, then the name assembling from it, then the page drawing itself.
// blink: the first pixel alone; name: the rest of the name appears; reveal: the page appears around it.
export const OPENING_TIMINGS = {
    first: { blink: 2600, name: 2100, reveal: 1500 },
    repeat: { blink: 1100, name: 1100, reveal: 900 },
} as const;
export type OpeningTiming = typeof OPENING_TIMINGS[keyof typeof OPENING_TIMINGS];

export interface JourneyPalette extends Pick<Palette, 'ink' | 'channels'> {
    paper: RGB;
}

export function readJourneyPalette(): JourneyPalette {
    const values = getComputedStyle(document.documentElement).backgroundColor.match(/[\d.]+/g)?.map(Number);
    const [r, g, b] = values ?? [];
    if (r === undefined || g === undefined || b === undefined) throw new Error('Cannot read the journey page colour.');
    return { ...readPalette(), paper: [r, g, b] };
}

// The hero name's filled squares in viewport pixels, in bitmap order: the first is the first pixel of the name.
export interface NameGeometry {
    size: number;
    cells: { x: number; y: number }[];
}

// The hero portrait's halftone grid in viewport pixels.
export interface PortraitGeometry {
    x: number;
    y: number;
    width: number;
    height: number;
    cols: number;
    rows: number;
}

// The portrait does not arrive in the page's big patches: each of its cells opens from a tiny dot to its full size,
// at its own random moment, so every halftone square appears small first and grows to its tone.
function paintPortraitReveal(
    context: CanvasRenderingContext2D,
    portrait: PortraitGeometry,
    progress: number,
    randomSeed: number,
    snap: (value: number) => number,
) {
    if (progress >= 1) return;
    const { x, y, width, height, cols, rows } = portrait;
    const left = snap(x);
    const top = snap(y);
    context.fillRect(left, top, snap(x + width) - left, snap(y + height) - top);
    const cw = width / cols;
    const ch = height / rows;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const start = hash(row * cols + col + randomSeed * 1.3) * .6;
            const open = clamp((progress - start) / .4);
            if (open <= 0) continue;
            if (open >= 1) {
                const cellLeft = snap(x + col * cw);
                const cellTop = snap(y + row * ch);
                context.clearRect(cellLeft, cellTop, snap(x + (col + 1) * cw) - cellLeft, snap(y + (row + 1) * ch) - cellTop);
                continue;
            }
            const eased = open * open * (3 - 2 * open);
            const w = cw * eased;
            const h = ch * eased;
            context.clearRect(x + (col + .5) * cw - w / 2, y + (row + .5) * ch - h / 2, w, h);
        }
    }
}

// The first pixel stays first; every other pixel arrives in a random order that is new for each run.
export function nameOrder(count: number, seed: number) {
    const rest = Array.from({ length: Math.max(0, count - 1) }, (_, index) => index + 1);
    rest.sort((a, b) => hash(a * 7.31 + seed) - hash(b * 7.31 + seed));
    return [0, ...rest].slice(0, count);
}

// How many name pixels are lit: one alone first, then sparse and slow, accelerating to the whole name.
export function namePixelsShown(elapsed: number, timing: OpeningTiming, total: number) {
    if (total === 0) return 0;
    const progress = clamp((elapsed - timing.blink) / timing.name);
    return 1 + Math.floor((total - 1) * progress ** 2.2);
}

let orderCache: { key: string; order: number[] } | undefined;

export function paintOpening(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    geometry: NameGeometry | null,
    palette: JourneyPalette,
    elapsed: number,
    timing: OpeningTiming,
    randomSeed: number,
    portrait: PortraitGeometry | null = null,
) {
    const dpr = context.getTransform().a;
    const snap = (value: number) => Math.floor(value * dpr) / dpr;
    context.clearRect(0, 0, width, height);
    context.fillStyle = rgba(palette.paper);
    if (geometry === null) {
        context.fillRect(0, 0, width, height);
        return;
    }
    const assembled = timing.blink + timing.name;
    const stride = geometry.size;
    if (elapsed < assembled) context.fillRect(0, 0, width, height);
    else {
        // The page draws itself: random, stationary patches of the name's pixel size, with a top bias.
        const progress = clamp((elapsed - assembled) / timing.reveal);
        const reveal = progress * (.2 + .8 * progress);
        const cols = Math.ceil(width / stride);
        const rows = Math.ceil(height / stride);
        const centreX = Math.floor(cols / 2);
        const centreY = Math.floor(rows / 2);
        const originX = width / 2 - centreX * stride - stride / 2;
        const originY = height / 2 - centreY * stride - stride / 2;
        for (let y = 0; y <= rows; y++) {
            for (let x = 0; x <= cols; x++) {
                const cell = y * (cols + 1) + x;
                const centre = originX + (x + .5) * stride;
                const inward = clamp(1 - Math.abs(centre - width / 2) / (width / 2));
                const fromTop = clamp((originY + (y + .5) * stride) / height);
                const arrival = hash(cell + randomSeed) * .72 + fromTop * .2 + inward * .08;
                if (reveal >= arrival) continue;
                // Randomness dominates the top/side bias, so no straight reveal front forms.
                const left = snap(originX + x * stride);
                const top = snap(originY + y * stride);
                context.fillRect(left, top, snap(originX + (x + 1) * stride) - left, snap(originY + (y + 1) * stride) - top);
            }
        }
        if (portrait) paintPortraitReveal(context, portrait, progress, randomSeed, snap);
    }
    // The name, pixel by pixel, exactly where the hero draws it.
    const total = geometry.cells.length;
    const key = `${total}:${randomSeed}`;
    if (orderCache?.key !== key) orderCache = { key, order: nameOrder(total, randomSeed) };
    const shown = namePixelsShown(elapsed, timing, total);
    // The first pixel blinks while it waits alone, then holds steady.
    if (shown === 1 && elapsed < timing.blink * .6 && Math.floor(elapsed / 360) % 2 === 1) return;
    context.fillStyle = rgba(palette.ink);
    for (let index = 0; index < shown; index++) {
        const cell = geometry.cells[orderCache.order[index]!];
        if (!cell) continue;
        const left = snap(cell.x - geometry.size / 2);
        const top = snap(cell.y - geometry.size / 2);
        context.fillRect(left, top, snap(cell.x + geometry.size / 2) - left, snap(cell.y + geometry.size / 2) - top);
    }
}
