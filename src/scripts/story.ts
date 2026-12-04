import { clamp, fitCanvas, measurePointerCell, POINTER_GRID, smooth } from './pixel';
import { paintTravel, readJourneyPalette, TRAVEL_DURATION } from './journey';
import { scrambleTo } from './kinetic';

export const REWIND_MEDIA = '(min-width: 1000px) and (min-height: 720px)';

export function mountRewind(root: HTMLElement) {
    const stage = root.querySelector<HTMLElement>('.rewind-stage');
    const viewport = root.querySelector<HTMLElement>('.rewind-window');
    const track = root.querySelector<HTMLElement>('.rewind-track');
    const canvas = root.querySelector<HTMLCanvasElement>('.rewind-stars');
    const panels = [...root.querySelectorAll<HTMLElement>('[data-rewind-panel]')];
    const controls = root.querySelector<HTMLElement>('.rewind-controls');
    const counter = root.querySelector<HTMLElement>('[data-rewind-current]');
    const previous = root.querySelector<HTMLButtonElement>('[data-rewind-previous]');
    const next = root.querySelector<HTMLButtonElement>('[data-rewind-next]');
    const header = document.querySelector<HTMLElement>('.time-header');
    const group = root.querySelector<HTMLElement>('.rewind-group');
    const groupTitle = root.querySelector<HTMLElement>('[data-rewind-group-title]');
    const groupCount = root.querySelector<HTMLElement>('[data-rewind-group-count]');
    const dots = [...root.querySelectorAll<HTMLElement>('.rewind-dots li')];
    if (!stage || !viewport || !track || !canvas || !controls || !counter || !previous || !next || !header || !group || !groupTitle || !groupCount || !panels.length) {
        throw new Error('The rewind archive is missing a required element.');
    }
    const layout = matchMedia(REWIND_MEDIA);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let enabled = false;
    let height = 1;
    let active = -2;
    let frame = 0;
    let context: CanvasRenderingContext2D;
    let palette = readJourneyPalette();
    let pixel = 12;
    let shownGroup = '';

    // The rail names the current group; crossing into another group decodes and slides the heading.
    const showGroup = (index: number, from: number) => {
        const panel = panels[index]!;
        const members = panels.filter(item => item.dataset.collection === panel.dataset.collection);
        const pad = (value: number) => String(value).padStart(2, '0');
        groupCount.textContent = `${pad(members.indexOf(panel) + 1)} / ${pad(members.length)}`;
        dots.forEach((dot, i) => { dot.dataset.state = i < index ? 'past' : i === index ? 'active' : 'ahead'; });
        const title = panel.dataset.collectionTitle ?? '';
        if (title === shownGroup) return;
        const first = !shownGroup;
        shownGroup = title;
        if (first) {
            groupTitle.textContent = title;
            return;
        }
        const rise = index > from ? 1 : -1;
        groupTitle.animate([
            { transform: `translateY(${rise * 60}%)`, opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
        ], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
        scrambleTo(groupTitle, title);
    };

    const update = () => {
        frame = 0;
        if (!enabled) return;
        const top = header.getBoundingClientRect().height;
        const distance = Math.max(0, top - root.getBoundingClientRect().top) / height;
        root.style.setProperty('--archive-progress', String(clamp(distance / Math.max(1, panels.length - 1))));
        const entryDistance = Math.max(1, root.getBoundingClientRect().top + scrollY - top);
        const arrival = clamp(scrollY / entryDistance);
        const position = clamp(distance, 0, panels.length - 1);
        const index = Math.round(position);
        track.style.transform = `translateY(${(-(panels.length - 1) + position) * height}px)`;
        track.style.opacity = '1';
        canvas.style.opacity = String(1 - smooth(0, .75, arrival));
        if (arrival < 1) {
            paintTravel(context, viewport.clientWidth, height, pixel, palette, arrival * TRAVEL_DURATION);
        }
        if (index === active) return;
        showGroup(index, active);
        active = index;
        previous.disabled = index <= 0;
        next.disabled = index === panels.length - 1;
        panels.forEach((panel, i) => {
            if (i !== index && panel.contains(document.activeElement)) {
                (index > 0 ? previous : next).focus({ preventScroll: true });
            }
            panel.inert = i !== index;
            panel.setAttribute('aria-hidden', String(i !== index));
        });
        counter.textContent = String(index + 1);
    };
    const configure = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        enabled = layout.matches && !motion.matches;
        active = -2;
        controls.hidden = !enabled;
        group.hidden = !enabled;
        shownGroup = '';
        if (!enabled) {
            delete root.dataset.rewindEnhanced;
            root.style.removeProperty('--rewind-span');
            root.style.removeProperty('--rewind-height');
            root.style.removeProperty('--archive-progress');
            track.style.transform = '';
            track.style.opacity = '';
            canvas.style.opacity = '';
            panels.forEach(panel => {
                panel.inert = false;
                panel.removeAttribute('aria-hidden');
            });
            return;
        }
        root.dataset.rewindEnhanced = '';
        height = stage.getBoundingClientRect().height;
        root.style.setProperty('--rewind-height', `${height}px`);
        root.style.setProperty('--rewind-span', `${panels.length * height}px`);
        context = fitCanvas(canvas, viewport.clientWidth, height);
        palette = readJourneyPalette();
        const reference = document.querySelector('.passes-frame')?.getBoundingClientRect();
        if (reference) pixel = measurePointerCell(reference.width, reference.height) * POINTER_GRID.fill;
        update();
    };
    const goTo = (index: number) => {
        const top = root.getBoundingClientRect().top + scrollY - header.getBoundingClientRect().height;
        scrollTo({ top: top + index * height, behavior: 'instant' });
        update();
    };
    previous.addEventListener('click', () => goTo(clamp(active - 1, 0, panels.length - 1)));
    next.addEventListener('click', () => goTo(clamp(active + 1, 0, panels.length - 1)));
    root.addEventListener('rewindenter', () => { if (enabled) goTo(0); });
    window.addEventListener('scroll', () => {
        if (!enabled || frame) return;
        if (document.hidden) update();
        else frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', configure);
    layout.addEventListener('change', configure);
    motion.addEventListener('change', configure);
    document.addEventListener('themechange', configure);
    document.addEventListener('visibilitychange', update);
    configure();
    void document.fonts.ready.then(configure);
}
