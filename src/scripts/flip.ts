import { clamp, hash, rgba, smooth, textBitmap, type RGB } from './pixel';

// Pixel flips: the filled squares of one phrase travel, flipping over, to become another phrase.
// Layouts are square centres in canvas pixels; every square of both phrases takes part, so none appear or vanish.
export interface PixelLayout {
    size: number;
    cells: { x: number; y: number }[];
}
export interface FlipPair {
    from: { x: number; y: number };
    to: { x: number; y: number };
    delay: number;
    channel: number;
}
// Each square flips over this share of the whole flip, starting at its own delay.
const SPAN = .42;
export const PIXEL_FILL = .88;

// Phrase lines on the name's staggered grid: odd lines right-aligned to the widest line.
export function phraseBitmap(lines: string[]) {
    const widths = lines.map(line => textBitmap([line]).cols);
    const widest = Math.max(...widths);
    return textBitmap(lines, 2, widths.map((width, index) => index % 2 ? widest - width : 0));
}

// Place a phrase's squares on a grid of the given cell size, from a top-left corner.
export function placePhrase(lines: string[], left: number, top: number, cell: number): PixelLayout {
    const bitmap = phraseBitmap(lines);
    return {
        size: cell * PIXEL_FILL,
        cells: bitmap.cells.map(c => ({ x: left + c.x * cell + cell / 2, y: top + c.y * cell + cell / 2 })),
    };
}

export function layoutPhrase(lines: string[], box: { left: number; top: number; width: number; height: number }, maxCell: number,
    align: 'start' | 'centre' = 'start'): PixelLayout {
    const bitmap = phraseBitmap(lines);
    const cell = Math.max(2, Math.min(maxCell, Math.floor(box.width / bitmap.cols), Math.floor(box.height / bitmap.rows)));
    const left = box.left + (align === 'centre' ? Math.floor((box.width - bitmap.cols * cell) / 2) : 0);
    const top = box.top + Math.floor((box.height - bitmap.rows * cell) / 2);
    return {
        size: cell * PIXEL_FILL,
        cells: bitmap.cells.map(c => ({ x: left + c.x * cell + cell / 2, y: top + c.y * cell + cell / 2 })),
    };
}

// Pair squares in reading order across both phrases, so each travels a short way; extra squares split or merge.
export function pairCells(from: PixelLayout, to: PixelLayout, seed: number): FlipPair[] {
    const order = (layout: PixelLayout) => {
        const xs = layout.cells.map(cell => cell.x);
        const minX = Math.min(...xs);
        const span = Math.max(1, Math.max(...xs) - minX);
        return [...layout.cells].sort((a, b) => (a.x - minX) / span - (b.x - minX) / span || a.y - b.y)
            .map(cell => ({ cell, along: (cell.x - minX) / span }));
    };
    const a = order(from);
    const b = order(to);
    const count = Math.max(a.length, b.length);
    if (!a.length || !b.length) return [];
    return Array.from({ length: count }, (_, index) => {
        const source = a[Math.floor(index * a.length / count)]!;
        const target = b[Math.floor(index * b.length / count)]!;
        // Mostly random, with a gentle sweep from left to right.
        const delay = hash(index * 3.17 + seed) * .42 + target.along * .16;
        return { from: source.cell, to: target.cell, delay, channel: index % 3 };
    });
}

export function flipProgress(progress: number, delay: number) {
    return clamp((progress - delay) / SPAN);
}

// Paint the flip at a progress from 0 (the first phrase) to 1 (the second). A square shows its RGB back while turned.
export function paintFlip(context: CanvasRenderingContext2D, pairs: FlipPair[], fromSize: number, toSize: number,
    progress: number, ink: RGB, channels: RGB[]) {
    const dpr = context.getTransform().a;
    const snap = (value: number) => Math.round(value * dpr) / dpr;
    for (const pair of pairs) {
        const t = flipProgress(progress, pair.delay);
        const travel = smooth(0, 1, t);
        const size = fromSize + (toSize - fromSize) * travel;
        const x = pair.from.x + (pair.to.x - pair.from.x) * travel;
        // A small hop, so travelling squares lift off the line they leave.
        const y = pair.from.y + (pair.to.y - pair.from.y) * travel - Math.sin(Math.PI * t) * size * .8;
        // One full turn: the face, the coloured back mid-flight, then the face again as it lands.
        const turn = Math.cos(2 * Math.PI * t);
        const width = size * Math.max(.08, Math.abs(turn));
        context.fillStyle = turn < 0 ? rgba(channels[pair.channel] ?? ink) : rgba(ink);
        const left = snap(x - width / 2);
        const top = snap(y - size / 2);
        context.fillRect(left, top, Math.max(1 / dpr, snap(x + width / 2) - left), snap(y + size / 2) - top);
    }
}
