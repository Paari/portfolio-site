import { clamp } from './pixel';
import { pixelCell } from './kinetic';
import { EDGE_CELL, pixelEdgeMask } from './pixel-edge';

export function mountCaseStudy() {
    const root = document.querySelector<HTMLElement>('[data-case-study]');
    if (!root) return;
    const cell = pixelCell;

    // Scroll: stepped reading progress and the story rail.
    const bar = root.querySelector<HTMLElement>('.case-progress span');
    const story = root.querySelector<HTMLElement>('[data-story]');
    const rail = story?.querySelector<HTMLElement>('ol');
    const moments = [...root.querySelectorAll<HTMLElement>('.story-moment')];
    if (story) story.dataset.storyEnhanced = '';
    root.dataset.progressReady = '';
    let frame = 0;
    const update = () => {
        frame = 0;
        const size = cell();
        const view = innerHeight;
        if (bar) {
            const rect = root.getBoundingClientRect();
            const progress = clamp(rect.height > view ? -rect.top / (rect.height - view) : 1);
            bar.style.width = `${Math.floor(progress * (root.clientWidth - size) / size) * size}px`;
        }
        if (rail) {
            const line = view * .45;
            const rect = rail.getBoundingClientRect();
            rail.style.setProperty('--story-fill', `${Math.floor(clamp(line - rect.top, 0, rect.height) / size) * size}px`);
            for (const moment of moments) {
                const box = moment.getBoundingClientRect();
                moment.dataset.state = box.top > line ? 'ahead' : box.bottom > line ? 'active' : 'past';
            }
        }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    update();

    // Composition edges dissolve into small pixel cells, re-cut whenever a frame resizes.
    // Only groups of several images get the dissolve; a single image keeps its clean edge.
    const frames = [...root.querySelectorAll<HTMLElement>('.composition-frame[data-pixel-edge]')];
    const sizes = new WeakMap<HTMLElement, string>();
    const cut = (target: HTMLElement, index: number) => {
        const { width, height } = target.getBoundingClientRect();
        const cell = Math.max(3, pixelCell() * EDGE_CELL);
        const key = `${Math.round(width)}x${Math.round(height)}@${cell}`;
        if (!width || !height || sizes.get(target) === key) return;
        sizes.set(target, key);
        const mask = pixelEdgeMask(width, height, cell, index + 7);
        target.style.setProperty('-webkit-mask-image', mask);
        target.style.setProperty('mask-image', mask);
    };
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(entries => {
            for (const entry of entries) cut(entry.target as HTMLElement, frames.indexOf(entry.target as HTMLElement));
        });
        frames.forEach(target => observer.observe(target));
    } else frames.forEach(cut);
}
