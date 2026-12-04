import { clamp, lerp, smooth } from './pixel';

export const REWIND_MEDIA = '(min-width: 1000px) and (min-height: 720px)';

// The archive's scroll is a sequence of steps, each one stage high. A group starts with an intro step: its title
// appears large in the middle of the stage, then travels into the rail as the group's first card fades in.
// Each project then holds a step; the track slides up to the next project within a group, moving with the scroll.
type Step =
    | { kind: 'intro'; title: string; from: number; to: number; first: boolean }
    | { kind: 'panel'; index: number; moves: boolean };

export function rewindSteps(collections: string[], titles: string[]): Step[] {
    const steps: Step[] = [];
    collections.forEach((collection, index) => {
        if (index === 0 || collections[index - 1] !== collection) {
            steps.push({ kind: 'intro', title: titles[index] ?? '', from: Math.max(0, index - 1), to: index, first: index === 0 });
        }
        steps.push({ kind: 'panel', index, moves: collections[index + 1] === collection });
    });
    return steps;
}

// The track's offset: projects stack downwards and the track rises as you scroll, like the rest of the page.
export function trackOffset(track: number, lift: number, height: number) {
    return (-track + lift * .18) * height;
}

// Where the archive is at a scroll position measured in steps.
export function rewindState(steps: Step[], position: number) {
    const at = clamp(position, 0, steps.length - .0001);
    const step = steps[Math.floor(at)]!;
    const u = at - Math.floor(at);
    if (step.kind === 'panel') {
        return { track: step.index + (step.moves ? u : 0), title: '', titleIn: 0, move: 1, cards: 1, lift: 0 };
    }
    const titleIn = step.first ? 1 : smooth(0, .3, u);
    const cards = step.first ? smooth(.82, 1, u) : clamp(1 - smooth(0, .25, u) + smooth(.82, 1, u));
    // Cards leave upwards and the next group rises in from below, so everything keeps moving with the scroll.
    const lift = (step.first || u >= .5 ? 1 : -1) * (1 - cards);
    return {
        track: lerp(step.from, step.to, smooth(.3, .6, u)),
        title: step.title, titleIn, move: smooth(.55, .95, u), cards, lift,
    };
}

export function mountRewind(root: HTMLElement) {
    const stage = root.querySelector<HTMLElement>('.rewind-stage');
    const viewport = root.querySelector<HTMLElement>('.rewind-window');
    const track = root.querySelector<HTMLElement>('.rewind-track');
    const panels = [...root.querySelectorAll<HTMLElement>('[data-rewind-panel]')];
    const controls = root.querySelector<HTMLElement>('.rewind-controls');
    const counter = root.querySelector<HTMLElement>('[data-rewind-current]');
    const previous = root.querySelector<HTMLButtonElement>('[data-rewind-previous]');
    const next = root.querySelector<HTMLButtonElement>('[data-rewind-next]');
    const header = document.querySelector<HTMLElement>('.time-header');
    const group = root.querySelector<HTMLElement>('.rewind-group');
    const groupTitle = root.querySelector<HTMLElement>('[data-rewind-group-title]');
    const groupCount = root.querySelector<HTMLElement>('[data-rewind-group-count]');
    const intro = root.querySelector<HTMLElement>('[data-rewind-intro]');
    const dots = [...root.querySelectorAll<HTMLElement>('.rewind-dots li')];
    if (!stage || !viewport || !track || !controls || !counter || !previous || !next || !header || !group || !groupTitle || !groupCount || !intro || !panels.length) {
        throw new Error('The rewind archive is missing a required element.');
    }
    const layout = matchMedia(REWIND_MEDIA);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const steps = rewindSteps(panels.map(panel => panel.dataset.collection ?? ''), panels.map(panel => panel.dataset.collectionTitle ?? ''));
    let enabled = false;
    let height = 1;
    let active = -2;
    let frame = 0;
    let shownTitle = '';

    const showGroup = (index: number) => {
        const panel = panels[index]!;
        const members = panels.filter(item => item.dataset.collection === panel.dataset.collection);
        const pad = (value: number) => String(value).padStart(2, '0');
        groupCount.textContent = `${pad(members.indexOf(panel) + 1)} / ${pad(members.length)}`;
        dots.forEach((dot, i) => { dot.dataset.state = i < index ? 'past' : i === index ? 'active' : 'ahead'; });
    };
    // The large title is laid out with the rail title's line breaks, then moved and scaled onto it.
    const placeIntro = (title: string, move: number, shown: number) => {
        if (groupTitle.textContent !== title) groupTitle.textContent = title;
        if (intro.textContent !== title) intro.textContent = title;
        const big = Number.parseFloat(getComputedStyle(intro).fontSize);
        const small = Number.parseFloat(getComputedStyle(groupTitle).fontSize);
        const ratio = small / big;
        intro.style.width = `${groupTitle.clientWidth / ratio}px`;
        const box = stage.getBoundingClientRect();
        const target = groupTitle.getBoundingClientRect();
        const startX = (box.width - intro.offsetWidth) / 2;
        const startY = (box.height - intro.offsetHeight) / 2;
        const x = lerp(startX, target.left - box.left, move);
        const y = lerp(startY, target.top - box.top, move);
        intro.style.transform = `translate(${x}px, ${y}px) scale(${lerp(1, ratio, move)})`;
        intro.style.opacity = String(move >= 1 ? 0 : shown);
        groupTitle.style.opacity = move >= 1 ? '1' : '0';
    };

    const update = () => {
        frame = 0;
        if (!enabled) return;
        const top = header.getBoundingClientRect().height;
        const position = Math.max(0, top - root.getBoundingClientRect().top) / height;
        root.style.setProperty('--archive-progress', String(clamp(position / Math.max(1, steps.length - 1))));
        const state = rewindState(steps, position);
        track.style.transform = `translateY(${trackOffset(state.track, state.lift, height)}px)`;
        track.style.opacity = String(state.cards);
        if (state.title) {
            placeIntro(state.title, state.move, state.titleIn);
            shownTitle = state.title;
        } else {
            intro.style.opacity = '0';
            groupTitle.style.opacity = '1';
            const title = panels[Math.round(state.track)]?.dataset.collectionTitle ?? '';
            if (title !== shownTitle) {
                groupTitle.textContent = title;
                shownTitle = title;
            }
        }
        const index = clamp(Math.round(state.track), 0, panels.length - 1);
        if (index === active) return;
        showGroup(index);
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
        shownTitle = '';
        controls.hidden = !enabled;
        group.hidden = !enabled;
        intro.hidden = !enabled;
        if (!enabled) {
            delete root.dataset.rewindEnhanced;
            root.style.removeProperty('--rewind-span');
            root.style.removeProperty('--rewind-height');
            root.style.removeProperty('--archive-progress');
            track.style.transform = '';
            track.style.opacity = '';
            groupTitle.style.opacity = '';
            panels.forEach(panel => {
                panel.inert = false;
                panel.removeAttribute('aria-hidden');
            });
            return;
        }
        root.dataset.rewindEnhanced = '';
        height = stage.getBoundingClientRect().height;
        root.style.setProperty('--rewind-height', `${height}px`);
        root.style.setProperty('--rewind-span', `${steps.length * height}px`);
        update();
    };
    // Previous and Next go to a project's own step, past any group intro.
    const goTo = (index: number) => {
        const step = steps.findIndex(item => item.kind === 'panel' && item.index === index);
        const top = root.getBoundingClientRect().top + scrollY - header.getBoundingClientRect().height;
        scrollTo({ top: top + Math.max(0, step) * height, behavior: 'instant' });
        update();
    };
    previous.addEventListener('click', () => goTo(clamp(active - 1, 0, panels.length - 1)));
    next.addEventListener('click', () => goTo(clamp(active + 1, 0, panels.length - 1)));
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
