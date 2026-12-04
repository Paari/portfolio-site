import { clamp, fitCanvas, readPalette, type Palette } from './pixel';
import { layoutPhrase, paintFlip, pairCells, type FlipPair, type PixelLayout } from './flip';

// Scroll scenes where pixel phrases flip into each other. A scene is a tall section with a sticky stage; the
// distance scrolled through it drives the flip. Reduced motion, or a stage that does not fit, keeps normal flow.
interface Scene {
    root: HTMLElement;
    stage: HTMLElement;
    canvas: HTMLCanvasElement;
    // Layouts in stage pixels, measured after the stage is pinned.
    layouts: () => { from: PixelLayout; to: PixelLayout } | undefined;
    // Scroll progress through the scene (0 to 1) mapped to the flip, and anything else the scene shows.
    progress: (raw: number) => number;
    apply?: (raw: number, flip: number) => void;
}

function mountScene(scene: Scene) {
    const { root, stage, canvas } = scene;
    const header = document.querySelector<HTMLElement>('.time-header');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const seed = Math.floor(Math.random() * 100_000);
    let enabled = false;
    let context: CanvasRenderingContext2D | undefined;
    let pairs: FlipPair[] = [];
    let sizes = { from: 0, to: 0 };
    let palette: Palette = readPalette();
    let start = 0;
    let span = 1;
    let frame = 0;

    const update = () => {
        frame = 0;
        if (!enabled || !context) return;
        const raw = clamp((scrollY - start) / span);
        const flip = scene.progress(raw);
        scene.apply?.(raw, flip);
        context.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
        root.toggleAttribute('data-flipping', flip > 0);
        if (flip > 0) paintFlip(context, pairs, sizes.from, sizes.to, flip, palette.ink, palette.channels);
    };
    const configure = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        enabled = !motion.matches;
        // Pin the stage first, then keep the scene only if the stage fits the screen.
        root.toggleAttribute('data-flip-enhanced', enabled);
        if (enabled && stage.scrollHeight > stage.clientHeight + 2) enabled = false;
        const layouts = enabled ? scene.layouts() : undefined;
        if (!enabled || !layouts) {
            enabled = false;
            root.removeAttribute('data-flip-enhanced');
            root.removeAttribute('data-flipping');
            scene.apply?.(0, 0);
            return;
        }
        context = fitCanvas(canvas, stage.clientWidth, stage.clientHeight);
        palette = readPalette();
        pairs = pairCells(layouts.from, layouts.to, seed);
        sizes = { from: layouts.from.size, to: layouts.to.size };
        const top = header?.getBoundingClientRect().height ?? 0;
        start = Math.max(0, root.getBoundingClientRect().top + scrollY - top);
        span = Math.max(1, root.offsetHeight - stage.offsetHeight);
        update();
    };
    const schedule = () => { if (enabled && !frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', configure);
    motion.addEventListener('change', configure);
    document.addEventListener('themechange', () => { palette = readPalette(); update(); });
    void document.fonts.ready.then(configure);
    return configure;
}

const relative = (layout: PixelLayout, origin: DOMRect): PixelLayout => ({
    size: layout.size,
    cells: layout.cells.map(cell => ({ x: cell.x - origin.left, y: cell.y - origin.top })),
});

// The hero: the name's own pixels flip into the about heading while the rest of the hero steps back.
export function mountHeroFlip(root: HTMLElement) {
    const stage = root.querySelector<HTMLElement>('.present-hero');
    const canvas = root.querySelector<HTMLCanvasElement>('.hero-flip-canvas');
    const hero = root.querySelector<HTMLElement & { pixelGeometry?: () => PixelLayout }>('[data-pixel-hero]');
    const lines = JSON.parse(root.dataset.flip ?? '[]') as string[];
    if (!stage || !canvas || !hero) throw new Error('The hero flip is missing a required element.');
    const configure = mountScene({
        root, stage, canvas,
        layouts: () => {
            if (!hero.hasAttribute('data-enhanced') || !hero.pixelGeometry) return undefined;
            const box = stage.getBoundingClientRect();
            const from = relative(hero.pixelGeometry(), box);
            const left = Math.min(...from.cells.map(cell => cell.x)) - from.size / 2;
            const pad = Math.max(24, stage.clientHeight * .12);
            const to = layoutPhrase(lines, { left, top: pad, width: stage.clientWidth - left * 2, height: stage.clientHeight - pad * 2 },
                from.size / .88);
            return { from, to };
        },
        progress: raw => clamp((raw - .06) / .74),
        apply: (raw, flip) => {
            root.style.setProperty('--hero-fade', String(clamp(raw / .22)));
            hero.toggleAttribute('data-flipping', flip > 0);
        },
    });
    hero.addEventListener('pixelheromeasure', configure);
    if (hero.hasAttribute('data-enhanced')) configure();
    else hero.addEventListener('pixelheroready', configure, { once: true });
}
