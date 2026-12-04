import { clamp, fitCanvas } from './pixel';

// Shared, progressive motion vocabulary. Markup stays complete without JavaScript.
const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const precise = () => matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/+';
const easeIn = (t: number) => t * t * t;

let probe: HTMLElement | undefined;
/** The shared --pixel-size in CSS pixels; the token may be authored in rem or published in px. */
export const pixelCell = () => {
    if (!probe?.isConnected) {
        probe = document.createElement('span');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:var(--pixel-size, 8px);height:0';
        document.body.append(probe);
    }
    return probe.getBoundingClientRect().width || 8;
};

/** Decode text left to right, like a split-flap display. */
export function scrambleTo(target: HTMLElement, final: string, digitsOnly = false) {
    const run = String(Number(target.dataset.scrambleRun ?? 0) + 1);
    target.dataset.scrambleRun = run;
    if (motion()) {
        target.textContent = final;
        return;
    }
    const chars = [...final];
    const start = performance.now();
    const duration = 480 + chars.length * 30;
    const changes = (char: string) => digitsOnly ? /\d/.test(char) : /[\p{L}\p{N}]/u.test(char);
    const random = (char: string) => {
        if (digitsOnly) return String(Math.floor(Math.random() * 10));
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
        return char === char.toLowerCase() ? glyph.toLowerCase() : glyph;
    };
    const step = (now: number) => {
        if (target.dataset.scrambleRun !== run) return;
        const t = clamp((now - start) / duration);
        const settled = Math.floor(t * chars.length);
        target.textContent = chars.map((char, index) => index < settled || !changes(char) ? char : random(char)).join('');
        if (t < 1) requestAnimationFrame(step);
        else target.textContent = final;
    };
    requestAnimationFrame(step);
}

/** Keep the real text for assistive technology while an aria-hidden copy animates. */
const visualCopy = (element: HTMLElement) => {
    const existing = element.querySelector<HTMLElement>(':scope > [aria-hidden="true"]');
    if (existing) return existing;
    if (element.closest('[aria-hidden="true"]')) return element;
    const label = element.textContent ?? '';
    const hidden = document.createElement('span');
    hidden.className = 'visually-hidden';
    hidden.textContent = label;
    const copy = document.createElement('span');
    copy.setAttribute('aria-hidden', 'true');
    copy.textContent = label;
    element.replaceChildren(hidden, copy);
    return copy;
};

const veils = new Map<HTMLElement, () => void>();

/** Cover a frame in paper-coloured cells, then clear them in random, accelerating steps. */
function veil(frame: HTMLElement) {
    const canvas = document.createElement('canvas');
    canvas.className = 'reveal-veil';
    canvas.setAttribute('aria-hidden', 'true');
    frame.append(canvas);
    let context: CanvasRenderingContext2D;
    let order: number[] = [];
    let cols = 0;
    let size = 0;
    const cover = () => {
        size = pixelCell();
        const { width, height } = frame.getBoundingClientRect();
        context = fitCanvas(canvas, Math.max(1, width), Math.max(1, height));
        context.fillStyle = getComputedStyle(frame).getPropertyValue('--paper').trim() || '#f2f2f0';
        context.fillRect(0, 0, width, height);
        cols = Math.ceil(width / size);
        const rows = Math.ceil(height / size);
        order = Array.from({ length: cols * rows }, (_, index) => index)
            .map(index => ({ index, key: Math.random() * .8 + Math.floor(index / cols) / Math.max(1, rows) * .2 }))
            .sort((a, b) => a.key - b.key).map(item => item.index);
    };
    const finish = () => {
        canvas.remove();
        veils.delete(frame);
    };
    cover();
    veils.set(frame, finish);
    const reveal = () => {
        cover();
        const start = performance.now();
        let cleared = 0;
        const step = (now: number) => {
            if (!canvas.isConnected) return;
            const t = clamp((now - start) / 900);
            const target = Math.floor(easeIn(t) * order.length);
            for (; cleared < target; cleared++) {
                const index = order[cleared]!;
                context.clearRect((index % cols) * size, Math.floor(index / cols) * size, size, size);
            }
            if (t < 1) requestAnimationFrame(step);
            else finish();
        };
        requestAnimationFrame(step);
    };
    return reveal;
}

let mounted = false;

export function mountKinetics() {
    if (mounted) return;
    mounted = true;
    const animated = !motion() && 'IntersectionObserver' in window;

    // Scroll: labels and figures decode once as they arrive.
    if (animated) {
        const decode = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                decode.unobserve(entry.target);
                const element = entry.target as HTMLElement;
                const copy = visualCopy(element);
                scrambleTo(copy, element.dataset.scrambleText ?? copy.textContent ?? '', element.hasAttribute('data-count-up'));
            }
        }, { threshold: .6 });
        document.querySelectorAll<HTMLElement>('[data-scramble], [data-count-up]').forEach(element => {
            element.dataset.scrambleText = visualCopy(element).textContent ?? '';
            decode.observe(element);
        });
    }

    // Scroll: statements light up word by word as they are read.
    const readers = [...document.querySelectorAll<HTMLElement>('[data-read-along]')]
        .map(element => ({ element, words: [...element.querySelectorAll<HTMLElement>('span')] }));
    if (!motion()) readers.forEach(({ element }) => { element.dataset.enhanced = ''; });
    let frame = 0;
    const read = () => {
        frame = 0;
        const view = innerHeight;
        for (const { element, words } of readers) {
            if (element.dataset.enhanced === undefined) continue;
            const box = element.getBoundingClientRect();
            const lit = Math.round(clamp((view * .88 - box.top) / (view * .45)) * words.length);
            words.forEach((word, index) => word.toggleAttribute('data-lit', index < lit));
        }
    };
    if (readers.length) {
        addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(read); }, { passive: true });
        addEventListener('resize', read);
        read();
    }

    // Pointer: three RGB cells trace the hovered line's baseline in whole steps; the text stays untouched.
    document.querySelectorAll<HTMLElement>('[data-pixel-trace]').forEach(type => {
        const host = type.closest<HTMLElement>('a, [data-pixel-host]') ?? type;
        const trace = document.createElement('span');
        trace.className = 'pixel-trace';
        trace.setAttribute('aria-hidden', 'true');
        trace.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
        type.append(trace);
        const range = document.createRange();
        const measure = document.createElement('canvas').getContext('2d');
        let frame = 0;
        let pointer = { x: 0, y: 0 };
        // Text rects include the font's descent; the trace sits just under the baseline instead.
        const descent = () => {
            const style = getComputedStyle(type);
            if (!measure) return parseFloat(style.fontSize) * .2;
            measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            return measure.measureText('x').fontBoundingBoxDescent || parseFloat(style.fontSize) * .2;
        };
        const lines = () => {
            const found: { left: number; right: number; top: number; bottom: number }[] = [];
            const walker = document.createTreeWalker(type, NodeFilter.SHOW_TEXT,
                { acceptNode: node => node.parentElement?.closest('.pixel-trace, .visually-hidden') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (!node.textContent?.trim()) continue;
                range.selectNodeContents(node);
                for (const rect of range.getClientRects()) {
                    if (!rect.width) continue;
                    const line = found.find(item => Math.abs(item.bottom - rect.bottom) < 4);
                    if (line) {
                        line.left = Math.min(line.left, rect.left);
                        line.right = Math.max(line.right, rect.right);
                        line.top = Math.min(line.top, rect.top);
                    } else found.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
                }
            }
            return found;
        };
        const hide = () => { delete type.dataset.traceActive; };
        const place = () => {
            frame = 0;
            const box = type.getBoundingClientRect();
            const rows = lines();
            if (!rows.length) return hide();
            const line = rows.reduce((best, row) => {
                const distance = (row: { top: number; bottom: number }) =>
                    pointer.y < row.top ? row.top - pointer.y : pointer.y > row.bottom ? pointer.y - row.bottom : 0;
                return distance(row) < distance(best) ? row : best;
            });
            const size = parseFloat(getComputedStyle(type).fontSize);
            const step = pixelCell() * (size >= 56 ? 1 : .5);
            const x = clamp(pointer.x, line.left, Math.max(line.left, line.right - step * 3)) - box.left;
            trace.style.setProperty('--trace-x', `${Math.round(x / step) * step}px`);
            trace.style.setProperty('--s', `${step}px`);
            trace.style.setProperty('--trace-y', `${Math.round(line.bottom - descent() - box.top + step * .4)}px`);
            type.dataset.traceActive = '';
        };
        host.addEventListener('pointermove', event => {
            if (motion() || !precise() || event.pointerType === 'touch') return hide();
            pointer = { x: event.clientX, y: event.clientY };
            if (!frame) frame = requestAnimationFrame(place);
        }, { passive: true });
        host.addEventListener('pointerleave', hide);
        host.addEventListener('pointercancel', hide);
    });

    // Scroll: visuals resolve out of pixels when they become visible.
    if (animated) {
        const pending = new Map<Element, () => void>();
        const reveals = new IntersectionObserver(entries => {
            for (const entry of entries) {
                const reveal = pending.get(entry.target);
                if (!entry.isIntersecting || !reveal) continue;
                reveals.unobserve(entry.target);
                pending.delete(entry.target);
                const image = entry.target.querySelector('img');
                (image?.decode() ?? Promise.resolve()).catch(() => undefined).then(reveal);
            }
        }, { threshold: .25 });
        document.querySelectorAll<HTMLElement>('[data-pixel-reveal]').forEach(frame => {
            pending.set(frame, veil(frame));
            reveals.observe(frame);
        });
        document.addEventListener('themechange', () => {
            veils.forEach(finish => finish());
            pending.forEach((_, frame) => reveals.unobserve(frame));
            pending.clear();
        });
    }
}
