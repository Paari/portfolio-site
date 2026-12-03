import { clamp, hash, readPalette, rgba, type Palette, type RGB } from './pixel';

export const OPENING_TIMINGS = {
    first: { blink: 1800, reveal: 2200 },
    repeat: { blink: 1000, reveal: 1400 },
} as const;
export type OpeningTiming = typeof OPENING_TIMINGS[keyof typeof OPENING_TIMINGS];
export const TRAVEL_DURATION = 1250;

export interface JourneyPalette extends Pick<Palette, 'ink' | 'channels'> {
    paper: RGB;
}

export function readJourneyPalette(): JourneyPalette {
    const values = getComputedStyle(document.documentElement).backgroundColor.match(/[\d.]+/g)?.map(Number);
    const [r, g, b] = values ?? [];
    if (r === undefined || g === undefined || b === undefined) throw new Error('Cannot read the journey page colour.');
    return { ...readPalette(), paper: [r, g, b] };
}

export function paintOpening(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    pixel: number | null,
    palette: JourneyPalette,
    elapsed: number,
    timing: OpeningTiming,
    randomSeed: number,
) {
    const progress = clamp((elapsed - timing.blink) / timing.reveal);
    const reveal = progress * (.2 + .8 * progress);
    const dark = palette.ink[0] < palette.paper[0] ? palette.ink : palette.paper;
    const light = palette.ink[0] < palette.paper[0] ? palette.paper : palette.ink;
    context.clearRect(0, 0, width, height);
    if (elapsed < timing.blink || pixel === null) {
        context.fillStyle = rgba(dark);
        context.fillRect(0, 0, width, height);
        if (pixel !== null && Math.floor(elapsed / 360) % 2 === 0) {
            context.fillStyle = rgba(light);
            context.fillRect(width / 2 - pixel / 2, height / 2 - pixel / 2, pixel, pixel);
        }
        return;
    }
    const stride = pixel;
    const cols = Math.ceil(width / stride);
    const rows = Math.ceil(height / stride);
    const centreX = Math.floor(cols / 2);
    const centreY = Math.floor(rows / 2);
    const originX = width / 2 - centreX * stride - stride / 2;
    const originY = height / 2 - centreY * stride - stride / 2;
    const dpr = context.getTransform().a;
    context.fillStyle = rgba(dark);
    for (let y = 0; y <= rows; y++) {
        for (let x = 0; x <= cols; x++) {
            const cell = y * (cols + 1) + x;
            const centre = originX + (x + .5) * stride;
            const inward = clamp(1 - Math.abs(centre - width / 2) / (width / 2));
            const fromTop = clamp((originY + (y + .5) * stride) / height);
            const arrival = hash(cell + randomSeed) * .72 + fromTop * .2 + inward * .08;
            if (reveal >= arrival) continue;
            // Randomness dominates the top/side bias, so no straight reveal front forms.
            const left = Math.floor((originX + x * stride) * dpr) / dpr;
            const top = Math.floor((originY + y * stride) * dpr) / dpr;
            const right = Math.floor((originX + (x + 1) * stride) * dpr) / dpr;
            const bottom = Math.floor((originY + (y + 1) * stride) * dpr) / dpr;
            context.fillRect(left, top, right - left, bottom - top);
        }
    }
}

export function paintTravel(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    pixel: number,
    palette: JourneyPalette,
    elapsed: number,
) {
    const progress = clamp(elapsed / TRAVEL_DURATION);
    context.clearRect(0, 0, width, height);
    context.fillStyle = rgba(palette.paper);
    context.fillRect(0, 0, width, height);
    const radius = Math.hypot(width, height) * .55;
    for (let i = 0; i < 150; i++) {
        const angle = hash(i + 7) * Math.PI * 2;
        const depth = (hash(i + 211) + progress * (1 + hash(i + 41))) % 1;
        const distance = depth ** 2 * radius;
        const tail = pixel + progress ** 2 * distance * .25;
        const x = width / 2 + Math.cos(angle) * distance;
        const y = height / 2 + Math.sin(angle) * distance;
        const color = i % 19 === 0 ? palette.channels[i % 3]! : palette.ink;
        context.strokeStyle = rgba(color, .12 + depth * .45);
        context.lineWidth = Math.max(1, pixel / 10);
        context.beginPath();
        context.moveTo(x - Math.cos(angle) * tail, y - Math.sin(angle) * tail);
        context.lineTo(x, y);
        context.stroke();
        context.fillStyle = rgba(color, .35 + depth * .65);
        const size = pixel / 4;
        context.fillRect(Math.round(x), Math.round(y), size, size);
    }
}
