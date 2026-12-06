import { clamp, fitCanvas, hash, prefersReducedMotion, readPalette, rgba, type RGB } from './pixel';

// Same-page jumps to the top (#present) and to the conversation (#contact) don't cut straight to the destination or
// scroll through the whole story: the page covers itself in pixels from the side you are heading to, jumps while
// covered, and uncovers from the same side. The squares share the decorative --pixel-size and take the destination's
// colour (the footer's opposite theme for #contact). A rare square at the moving front lights up red, green, or blue.
const TARGETS = new Set(['#present', '#contact']);
const COVER = 320;
const HOLD = 60;
const REVEAL = 460;

const parse = (value: string): RGB | null => {
    const match = value.match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const [r, g, b, a = '1'] = match[1]!.split(/[\s,/]+/).filter(Boolean);
    return Number(a) === 0 ? null : [Number(r), Number(g), Number(b)];
};

// The colour the destination sits on: its own background, or the nearest painted ancestor's, or the page.
const surface = (target: HTMLElement): RGB => {
    for (let node: HTMLElement | null = target; node; node = node.parentElement) {
        const colour = parse(getComputedStyle(node).backgroundColor);
        if (colour) return colour;
    }
    return parse(getComputedStyle(document.body).backgroundColor) ?? parse(getComputedStyle(document.documentElement).backgroundColor) ?? [242, 242, 240];
};

// The decorative square in CSS pixels. The token is a length that may be in rem (pages without the cursor scene), so
// resolve it through layout rather than parsing the number.
const pixelSize = () => {
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--pixel-size)';
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return Math.max(8, width || 12);
};

export function mountPixelJump() {
    let running = false;
    document.addEventListener('click', event => {
        if (running || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
        const hashValue = link?.getAttribute('href') ?? '';
        if (!link || !TARGETS.has(hashValue) || prefersReducedMotion()) return;
        const target = document.getElementById(hashValue.slice(1));
        if (!target) return;
        event.preventDefault();
        running = true;
        void jump(target, hashValue).finally(() => { running = false; });
    });
}

async function jump(target: HTMLElement, hashValue: string) {
    const width = innerWidth;
    const height = innerHeight;
    const canvas = document.createElement('canvas');
    canvas.className = 'pixel-jump';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const context = fitCanvas(canvas, width, height);
    const dpr = context.getTransform().a;
    const snap = (value: number) => Math.round(value * dpr) / dpr;
    const size = pixelSize();
    const cols = Math.ceil(width / size);
    const rows = Math.ceil(height / size);
    const top = target.id === 'present' ? 0 : target.getBoundingClientRect().top + scrollY;
    const down = top > scrollY;
    const colour = surface(target);
    const { channels } = readPalette();
    const fill = rgba(colour);
    const accents = channels.map(channel => rgba(channel));
    const seed = Math.random() * 1000;
    // Randomness leads; the travel direction only biases it, so no straight wipe forms.
    const arrival = (col: number, row: number, salt: number) => {
        const along = down ? 1 - (row + .5) / rows : (row + .5) / rows;
        return hash(row * cols + col + seed + salt) * .7 + along * .3;
    };
    const paint = (progress: number, covering: boolean) => {
        context.clearRect(0, 0, width, height);
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const at = arrival(col, row, covering ? 0 : 517);
                const shown = covering ? progress >= at : progress < at;
                if (!shown) continue;
                const front = covering && progress - at < .05;
                context.fillStyle = front && hash(col * 13.7 + row + seed) < .12 ? accents[(col + row) % 3]! : fill;
                // Whole device pixels, so neighbouring squares meet without hairline seams.
                const left = snap(col * size);
                const top = snap(row * size);
                context.fillRect(left, top, snap((col + 1) * size) - left, snap((row + 1) * size) - top);
            }
        }
    };
    const run = (duration: number, covering: boolean) => new Promise<void>(resolve => {
        const start = performance.now();
        const step = (now: number) => {
            const progress = clamp((now - start) / duration);
            paint(progress, covering);
            if (progress < 1) requestAnimationFrame(step);
            else resolve();
        };
        requestAnimationFrame(step);
    });
    try {
        await run(COVER, true);
        if (target.id === 'present') scrollTo({ top: 0, behavior: 'instant' });
        else target.scrollIntoView({ block: 'start', behavior: 'instant' });
        if (location.hash !== hashValue) history.pushState(null, '', hashValue);
        // Keyboard and screen-reader users continue from the destination, as with a native jump.
        if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
            target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
        }
        target.focus({ preventScroll: true });
        await new Promise(resolve => setTimeout(resolve, HOLD));
        await run(REVEAL, false);
    } finally {
        canvas.remove();
    }
}
