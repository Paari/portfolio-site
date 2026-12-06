// Leaving the story for a case study, and coming back to the same place.
// Clicking a work card records where it was opened from: the story (homepage) or the work history page. On a case
// study, "Back" then always leads to the project's own place on that page (#work-<slug>), so after Next, Next, Next
// it returns to the project being read, and the address keeps that anchor. Escape does the same as Back.
const KEY = 'portfolio-return';
const PIXEL = 'portfolio-pixel-size';
const DOCK = 'portfolio-dock';

interface Return { origin: 'story' | 'history'; start: string; path: string }

const read = (): Return | undefined => {
    try {
        const value = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Return | null;
        return value && (value.origin === 'story' || value.origin === 'history') ? value : undefined;
    } catch {
        return undefined;
    }
};

// On pages with work cards: remember which page a case study was opened from.
export function rememberWorkOrigin() {
    const era = document.querySelector<HTMLElement>('.portfolio')?.dataset.era;
    if (era !== 'present' && era !== 'past') return;
    document.addEventListener('click', event => {
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('.work-card a') : null;
        const slug = link?.pathname.match(/\/work\/([^/]+)\/?$/)?.[1];
        if (!slug) return;
        const value: Return = { origin: era === 'present' ? 'story' : 'history', start: slug, path: location.pathname };
        try {
            sessionStorage.setItem(KEY, JSON.stringify(value));
            // The dock draws its dots exactly like the story's rail, which sizes them from the story's pixel.
            const pixel = getComputedStyle(document.documentElement).getPropertyValue('--pixel-size').trim();
            if (pixel) sessionStorage.setItem(PIXEL, pixel);
        } catch { /* private mode: Back keeps its default */ }
    });
}

// On a case study: point Back at where the reader came from.
export function mountStoryReturn() {
    const slug = document.querySelector<HTMLElement>('[data-case-study]')?.dataset.slug;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-story-back]')];
    if (!slug || !links.length) return;
    const origin = read();
    if (origin?.origin === 'history') {
        links.forEach(link => {
            if (link.dataset.historyHref) link.href = link.dataset.historyHref;
            const label = link.querySelector('[data-story-back-label]');
            if (label && link.dataset.historyLabel) label.textContent = link.dataset.historyLabel;
        });
    }
    addEventListener('keydown', event => {
        // Some browsers (e.g. VS Code's) mark Escape as handled themselves, so defaultPrevented is not checked.
        if (event.key !== 'Escape') return;
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('input, textarea, select, video, details[open], [data-spatial-canvas]')) return;
        links[0]?.click();
    });
}

// The dock on a case study: the dots magnify around the pointer like a dock, and the dock steps aside once the end
// of the page (the large next-project block) offers the same choices.
function magnify(list: HTMLElement) {
    const dots = [...list.querySelectorAll<HTMLElement>('a')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reach = 56;
    let frame = 0;
    let pointer: number | undefined;
    const paint = () => {
        frame = 0;
        dots.forEach(dot => {
            if (pointer === undefined || motion.matches) { dot.style.removeProperty('--mag'); return; }
            const box = dot.getBoundingClientRect();
            const distance = Math.abs(box.left + box.width / 2 - pointer);
            const lift = Math.max(0, 1 - distance / reach);
            dot.style.setProperty('--mag', (1 + 1.6 * lift * lift).toFixed(3));
        });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    list.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        pointer = event.clientX;
        schedule();
    }, { passive: true });
    list.addEventListener('pointerleave', () => { pointer = undefined; schedule(); });
    dots.forEach(dot => {
        dot.addEventListener('focus', () => { const box = dot.getBoundingClientRect(); pointer = box.left + box.width / 2; schedule(); });
        dot.addEventListener('blur', () => { pointer = undefined; schedule(); });
    });
}

export function mountStoryDock() {
    const dock = document.querySelector<HTMLElement>('[data-story-dock]');
    const list = dock?.querySelector<HTMLElement>('[data-dock-dots]');
    if (!dock || !list) return;
    const end = document.querySelector<HTMLElement>('[data-next-block]');
    try {
        const pixel = sessionStorage.getItem(PIXEL);
        if (pixel) [dock, end].forEach(element => element?.style.setProperty('--pixel-size', pixel));
    } catch { /* the default size */ }
    // The dock's dots, and the same dots in the row at the end of the page, magnify around the pointer like a dock.
    [list, end?.querySelector<HTMLElement>('[data-dock-dots]')].forEach(row => { if (row) magnify(row); });

    // Leaving: remember exactly how the dock looks, so the story can paint the same dock on its first frame and fly
    // these dots home from it (Layout.astro builds it; flyDotsHome() sends it off).
    addEventListener('pagehide', () => {
        try {
            const box = dock.getBoundingClientRect();
            const style = getComputedStyle(dock);
            const surface = getComputedStyle(dock, '::before');
            const text = [...dock.querySelectorAll<HTMLElement>('.story-back > span, .story-next > span')].map(span => {
                const r = span.getBoundingClientRect();
                const s = getComputedStyle(span);
                return { t: span.textContent ?? '', x: r.left - box.left, y: r.top - box.top, f: s.font, l: s.letterSpacing, c: s.color };
            });
            const marks = [...list.querySelectorAll<HTMLElement>('.dock-dot')].map(dot => {
                const r = dot.getBoundingClientRect();
                const s = getComputedStyle(dot);
                return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: dot.offsetWidth, b: s.backgroundColor, h: s.boxShadow };
            });
            sessionStorage.setItem(DOCK, JSON.stringify({
                at: Date.now(), vw: innerWidth, vh: innerHeight, away: dock.hasAttribute('data-away'),
                x: box.left, y: box.top, w: box.width, h: box.height, bg: surface.backgroundColor, cp: surface.clipPath, fl: style.filter, text, marks,
            }));
        } catch { /* the story falls back to lighting its rail */ }
    });
    // The dock steps aside once the row at the end of the page comes into view, and stays away below it (over the
    // footer too); it comes back only when you scroll up above that row again.
    if (end) {
        let frame = 0;
        const check = () => {
            frame = 0;
            dock.toggleAttribute('data-away', end.getBoundingClientRect().top < innerHeight * .9);
        };
        addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(check); }, { passive: true });
        addEventListener('resize', check);
        check();
    }
}

// Back on the story: the dock painted on the first frame (Layout.astro) sinks away while its dots lift out of it and
// travel up to the rail one after another, along a curve with a gentle wave, taking the rail's colours once they
// are off the dock (the dock's colours would vanish against the archive).
// Called once the archive has settled, just before the page fades in; false when there is no dock to fly from.
export function flyDotsHome(rail: HTMLElement[]) {
    const layer = document.querySelector<HTMLElement>('.return-flight');
    if (!layer) return false;
    const flyers = [...layer.querySelectorAll<HTMLElement>(':scope > i')];
    const bar = layer.querySelector<HTMLElement>('.return-dock');
    bar?.querySelectorAll('span').forEach(label => label.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }));
    bar?.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(64px)', opacity: 0 }],
        { duration: 420, delay: 160, easing: 'cubic-bezier(.5, 0, .75, .3)', fill: 'forwards' });
    const travel = 780;
    const flights = flyers.map((flyer, i) => {
        const target = rail[i];
        const from = flyer.getBoundingClientRect();
        const to = target?.getBoundingClientRect();
        const delay = 60 + i * 36;
        if (!target || !to || !to.width || to.bottom < 0 || to.top > innerHeight) {
            // No rail on screen (small screens, the plain list): the dots simply rise away.
            return flyer.animate([{ opacity: 1 }, { transform: 'translateY(-90px)', opacity: 0 }],
                { duration: 520, delay, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' }).finished;
        }
        target.style.opacity = '0';
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        const length = Math.hypot(dx, dy) || 1;
        const size = to.width / (from.width || 1);
        const frames: Keyframe[] = [];
        for (let k = 0; k <= 24; k++) {
            const t = k / 24;
            // Up first, then across to the rail; the wave runs across that path and dies out before landing.
            const x = 2 * (1 - t) * t * dx * .12 + t * t * dx;
            const y = 2 * (1 - t) * t * dy * .9 + t * t * dy;
            const wave = Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI) * 14;
            const scale = (1 + (size - 1) * t) * (1 + .45 * Math.sin(t * Math.PI));
            frames.push({ offset: t, transform: `translate(${x - dy / length * wave}px, ${y + dx / length * wave}px) scale(${scale})` });
        }
        const start = getComputedStyle(flyer);
        const land = getComputedStyle(target);
        const paint = { backgroundColor: land.backgroundColor, boxShadow: land.boxShadow };
        flyer.animate([
            { offset: 0, backgroundColor: start.backgroundColor, boxShadow: start.boxShadow },
            { offset: .1, backgroundColor: start.backgroundColor, boxShadow: start.boxShadow },
            { offset: .35, ...paint }, { offset: 1, ...paint },
        ], { duration: travel, delay, fill: 'forwards' });
        return flyer.animate(frames, { duration: travel, delay, easing: 'cubic-bezier(.45, .05, .25, 1)', fill: 'forwards' }).finished.then(() => {
            target.style.removeProperty('opacity');
            flyer.remove();
            target.animate([{ scale: 1.5 }, { scale: 1 }], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        });
    });
    void Promise.allSettled(flights).then(() => layer.remove());
    return true;
}
