import { clamp, prefersReducedMotion } from './pixel';

// The spatial canvas is three screens wide and two tall; the stage is the screen, a viewport onto it.
// View state is the viewport centre in canvas fractions and a scale, where 1 shows exactly one screen.
type Mode = 'overview' | 'focus' | 'free';
type Direction = 'left' | 'right' | 'up' | 'down';
const COLUMNS = 3;
const ROWS = 2;
const turns: Record<Direction, string> = { right: '0deg', down: '90deg', left: '180deg', up: '-90deg' };
const percent = (value: number) => `${+(value * 100).toFixed(3)}%`;

export function mountSpatialCanvas() {
    for (const root of document.querySelectorAll<HTMLElement>('[data-spatial-canvas]')) {
        if (root.dataset.ready === undefined) mount(root);
    }
}

function mount(root: HTMLElement) {
    const stage = root.querySelector<HTMLElement>('[data-canvas-stage]');
    const world = root.querySelector<HTMLElement>('[data-canvas-world]');
    const map = root.querySelector<HTMLElement>('[data-canvas-map]');
    const mapView = root.querySelector<HTMLElement>('[data-map-view]');
    const overviewButton = root.querySelector<HTMLButtonElement>('[data-canvas-overview]');
    if (!stage || !world || !map || !mapView || !overviewButton) return;
    const groups = [...root.querySelectorAll<HTMLElement>('.canvas-group')].map(element => {
        const [x, y, w, h] = ['x', 'y', 'w', 'h'].map(key => Number(element.dataset[key]));
        return { element, cx: x! + w! / 2, cy: y! + h! / 2 };
    });
    const edges = [...root.querySelectorAll<HTMLElement>('[data-edge]')];
    const mapGroups = [...root.querySelectorAll<HTMLElement>('[data-map-group]')];
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-canvas-focus]')];

    const fit = Math.min(1 / COLUMNS, 1 / ROWS) * .94;
    const view = { cx: .5, cy: .5, s: fit };
    let mode: Mode = 'overview';
    let active = -1;
    let last = 0;
    let touched = false;

    const bound = () => {
        const halfX = 1 / (2 * COLUMNS * view.s);
        const halfY = 1 / (2 * ROWS * view.s);
        view.cx = halfX >= .5 ? .5 : clamp(view.cx, halfX, 1 - halfX);
        view.cy = halfY >= .5 ? .5 : clamp(view.cy, halfY, 1 - halfY);
    };
    // Distance from the viewport centre to a group, in screens.
    const distance = (group: typeof groups[number]) => Math.hypot(
        (group.cx - view.cx) * COLUMNS * view.s, (group.cy - view.cy) * ROWS * view.s);
    const nearest = () => groups.reduce((best, group, index) => {
        const gap = distance(group);
        return gap < best.gap ? { index, gap } : best;
    }, { index: 0, gap: Infinity });

    const placeEdges = (tx: number, ty: number, width: number, height: number) => {
        const pad = 12;
        const gap = 6;
        type Rect = { left: number; top: number; right: number; bottom: number };
        const hits = (a: Rect, b: Rect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        // Markers stay whole inside the stage, clear of the minimap and of each other.
        const taken: Rect[] = [{
            left: map.offsetLeft - gap, top: map.offsetTop - gap,
            right: map.offsetLeft + map.offsetWidth + gap, bottom: map.offsetTop + map.offsetHeight + gap,
        }];
        groups.forEach((group, index) => {
            const edge = edges[index];
            if (!edge) return;
            const gx = tx + group.cx * COLUMNS * width * view.s;
            const gy = ty + group.cy * ROWS * height * view.s;
            let shown = mode !== 'overview' && (gx < 0 || gx > width || gy < 0 || gy > height);
            if (shown) {
                const over = (value: number, size: number) => (value < 0 ? -value : Math.max(0, value - size)) / size;
                const dir: Direction = over(gx, width) >= over(gy, height) ? (gx < 0 ? 'left' : 'right') : (gy < 0 ? 'up' : 'down');
                const w = edge.offsetWidth;
                const h = edge.offsetHeight;
                const sideways = dir === 'left' || dir === 'right';
                const baseLeft = dir === 'left' ? pad : dir === 'right' ? width - pad - w : gx - w / 2;
                const baseTop = dir === 'up' ? pad : dir === 'down' ? height - pad - h : gy - h / 2;
                // Slide along the edge, nearest first, to the first free slot.
                let slot: Rect | undefined;
                for (let step = 0; step <= Math.max(width, height) / 4 && !slot; step++) {
                    for (const sign of step ? [1, -1] : [1]) {
                        const shift = step * 8 * sign;
                        const left = clamp(baseLeft + (sideways ? 0 : shift), pad, width - pad - w);
                        const top = clamp(baseTop + (sideways ? shift : 0), pad, height - pad - h);
                        const rect = { left, top, right: left + w, bottom: top + h };
                        if (!taken.some(other => hits(rect, other))) { slot = rect; break; }
                    }
                }
                if (slot) {
                    taken.push({ left: slot.left - gap, top: slot.top - gap, right: slot.right + gap, bottom: slot.bottom + gap });
                    edge.dataset.dir = dir;
                    edge.style.left = `${slot.left}px`;
                    edge.style.top = `${slot.top}px`;
                    edge.style.setProperty('--turn', turns[dir]);
                } else {
                    shown = false;
                }
            }
            edge.toggleAttribute('data-shown', shown);
        });
    };

    const render = (animate = true) => {
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const tx = width / 2 - view.cx * COLUMNS * width * view.s;
        const ty = height / 2 - view.cy * ROWS * height * view.s;
        if (!animate) world.style.transition = 'none';
        world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${view.s})`;
        world.style.setProperty('--inv', String(1 / view.s));
        if (!animate) {
            void world.offsetWidth;
            world.style.transition = '';
        }
        root.dataset.mode = mode;
        groups.forEach((group, index) => group.element.toggleAttribute('data-active', index === active));
        mapGroups.forEach((group, index) => group.toggleAttribute('data-active', index === active));
        buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(mode !== 'overview' && index === active)));
        overviewButton.setAttribute('aria-pressed', String(mode === 'overview'));
        const spanX = 1 / (COLUMNS * view.s);
        const spanY = 1 / (ROWS * view.s);
        Object.assign(mapView.style, {
            left: percent(view.cx - spanX / 2), top: percent(view.cy - spanY / 2), width: percent(spanX), height: percent(spanY),
        });
        placeEdges(tx, ty, width, height);
    };

    const focus = (index: number) => {
        const group = groups[index];
        if (!group) return;
        mode = 'focus';
        active = last = index;
        Object.assign(view, { cx: group.cx, cy: group.cy, s: 1 });
        bound();
        render();
    };
    const overview = () => {
        mode = 'overview';
        active = -1;
        Object.assign(view, { cx: .5, cy: .5, s: fit });
        render();
    };
    const interact = () => { touched = true; };

    buttons.forEach((button, index) => button.addEventListener('click', () => { interact(); focus(index); }));
    overviewButton.addEventListener('click', () => { interact(); if (mode === 'overview') focus(last); else overview(); });
    edges.forEach((edge, index) => edge.addEventListener('click', () => { interact(); focus(index); }));
    map.addEventListener('click', event => {
        interact();
        const rect = map.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const closest = groups.reduce((best, group, index) => {
            const gap = Math.hypot((group.cx - x) * COLUMNS, (group.cy - y) * ROWS);
            return gap < best.gap ? { index, gap } : best;
        }, { index: 0, gap: Infinity });
        focus(closest.index);
    });

    // Drag to pan. When released, the viewport settles on the working group nearest its centre.
    let drag: { id: number; x: number; y: number; cx: number; cy: number; moved: boolean } | undefined;
    stage.addEventListener('pointerdown', event => {
        if (event.button !== 0 || (event.target as Element).closest('.canvas-edge, .canvas-map')) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, cx: view.cx, cy: view.cy, moved: false };
    });
    stage.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.moved) {
            if (mode === 'overview' || Math.hypot(dx, dy) < 4) return;
            drag.moved = true;
            interact();
            stage.setPointerCapture(event.pointerId);
            root.dataset.dragging = '';
        }
        view.cx = drag.cx - dx / (COLUMNS * stage.clientWidth * view.s);
        view.cy = drag.cy - dy / (ROWS * stage.clientHeight * view.s);
        bound();
        mode = 'free';
        const near = nearest();
        active = near.gap < .5 ? near.index : -1;
        render();
    });
    const release = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const { moved, x, y } = drag;
        drag = undefined;
        delete root.dataset.dragging;
        if (moved) {
            const near = nearest();
            if (near.gap < .45) focus(near.index);
            return;
        }
        // Only a press without travel is a click on a group.
        if (event.type !== 'pointerup' || Math.hypot(event.clientX - x, event.clientY - y) > 6) return;
        const group = (event.target as Element).closest<HTMLElement>('.canvas-group');
        if (group) { interact(); focus(Number(group.dataset.group)); }
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);

    // Arrow keys pan to the nearest working group in that direction.
    const vectors: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    stage.addEventListener('keydown', event => {
        const vector = vectors[event.key];
        if (!vector) return;
        event.preventDefault();
        interact();
        if (mode === 'overview') { focus(last); return; }
        const [vx, vy] = vector;
        let best = -1;
        let score = Infinity;
        groups.forEach((group, index) => {
            const dx = (group.cx - view.cx) * COLUMNS;
            const dy = (group.cy - view.cy) * ROWS;
            const along = dx * vx + dy * vy;
            if (along < .2) return;
            const value = along + Math.abs(dx * vy - dy * vx) * 2;
            if (value < score) { score = value; best = index; }
        });
        if (best >= 0) focus(best);
    });

    new ResizeObserver(() => render(false)).observe(stage);
    buttons.forEach(button => { button.disabled = false; });
    overviewButton.disabled = false;
    root.dataset.ready = '';
    render(false);

    // Once, as the canvas comes into view, the viewport travels from the whole canvas to the first group.
    if (prefersReducedMotion()) return;
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        window.setTimeout(() => { if (!touched) focus(0); }, 700);
    }, { threshold: .6 });
    observer.observe(stage);
}
