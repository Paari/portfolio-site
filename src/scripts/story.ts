import { clamp, fitCanvas, hash, lerp, readPalette, rgba, scrollFollower, smooth } from './pixel';
import { mountJourneySummary } from './journey-summary';
import { flyDotsHome } from './story-return';

export const REWIND_MEDIA = '(min-width: 1000px) and (min-height: 540px)';

// The archive travels back in time, so it moves against the scroll: content comes down from above.
// Its scroll is a sequence of steps, each one stage high:
// - prelude: "Let me take you back in time" sinks away on its own; the reversal starts here;
// - veil: once it has gone, the past arrives pixel by pixel and the rail appears;
// - intro: a group's title drops into the middle of the stage, then settles into the rail as its first card
//   descends; the previous group's cards sink away first;
// - panel: a project holds the stage; the next one in its group comes down from above;
// - outro: the last cards sink away, the rail fades, and the past clears;
// - rest: an empty, bright beat, so what comes next only scrolls in once the past has fully cleared.
type Step =
    | { kind: 'prelude' }
    | { kind: 'veil' }
    // EXPERIMENT: the journey summary, two stages long, between the veil and the first group.
    | { kind: 'summary'; part: number }
    | { kind: 'rest'; index: number }
    | { kind: 'intro'; title: string; from: number; to: number; first: boolean }
    | { kind: 'panel'; index: number; moves: boolean }
    | { kind: 'outro'; index: number };

export function rewindSteps(collections: string[], titles: string[], options: { summary?: boolean } = {}): Step[] {
    const steps: Step[] = [{ kind: 'prelude' }, { kind: 'veil' }];
    if (options.summary) steps.push({ kind: 'summary', part: 0 }, { kind: 'summary', part: 1 });
    collections.forEach((collection, index) => {
        if (index === 0 || collections[index - 1] !== collection) {
            steps.push({ kind: 'intro', title: titles[index] ?? '', from: Math.max(0, index - 1), to: index, first: index === 0 });
        }
        steps.push({ kind: 'panel', index, moves: collections[index + 1] === collection });
    });
    steps.push({ kind: 'outro', index: collections.length - 1 }, { kind: 'rest', index: collections.length - 1 });
    return steps;
}

// The track's offset in a column-reversed track: as the track advances, it moves down. Lift moves cards a little
// further: negative while they arrive from above, positive while they sink away.
export function trackOffset(track: number, lift: number, count: number, height: number) {
    return (-(count - 1) + track + lift * .18) * height;
}

// How far a group's last card travels while it leaves, in stage heights.
const LAST_TRAVEL = .55;
// The pinned stage lets go this far into the outro, just after the past has cleared (dim reaches 0 at .55), so
// what comes next rises straight away instead of after a blank screen. The rest step stays as the state beyond it.
const OUTRO_END = .6;

// Where the archive is at a scroll position measured in steps.
export function rewindState(steps: Step[], position: number) {
    const at = clamp(position, 0, steps.length - .0001);
    const step = steps[Math.floor(at)]!;
    const u = at - Math.floor(at);
    // dim darkens the page behind the archive: travelling into the past.
    // journey: the summary's progress (0 to 1), or -1 while it is not on stage.
    const base = { track: 0, title: '', titleIn: 0, move: 1, cards: 1, lift: 0, invite: 0, sink: 1, rail: 1, dim: 1, journey: -1 };
    const summary = steps.some(item => item.kind === 'summary');
    if (step.kind === 'prelude') {
        // The past starts arriving as the invitation is almost gone, so there is no empty wait in between.
        return { ...base, cards: 0, invite: 1 - smooth(.05, .55, u), sink: smooth(0, .8, u), rail: 0, dim: smooth(.45, 1, u) * .55 };
    }
    if (step.kind === 'veil') {
        // With the summary, it fades in over the second half of the veil (its progress runs from -0.25 to 0 here).
        return { ...base, cards: 0, sink: 1, rail: summary ? 0 : smooth(.45, .95, u), dim: .55 + .45 * smooth(0, .5, u), journey: summary ? (u - 1) / 2 : -1 };
    }
    if (step.kind === 'summary') {
        // The second half sets up the first group (its title in the middle, the rail) behind the summary, which then
        // breaks into pixels to reveal it.
        const title = step.part ? steps.find(item => item.kind === 'intro')?.title ?? '' : '';
        return { ...base, cards: 0, sink: 1, rail: step.part, title, titleIn: step.part, move: 0, journey: (step.part + u) / 2 };
    }
    if (step.kind === 'outro') {
        // The past clears quickly, so what comes next follows without a long empty screen.
        return { ...base, track: step.index + LAST_TRAVEL, cards: 0, lift: 1, rail: 1 - smooth(0, .4, u), dim: 1 - smooth(.05, .55, u) };
    }
    if (step.kind === 'rest') return { ...base, track: step.index + LAST_TRAVEL, cards: 0, lift: 1, rail: 0, dim: 0 };
    if (step.kind === 'panel') {
        if (step.moves) return { ...base, track: step.index + u };
        // A group's last card never holds: it keeps moving with the scroll and fades away as it goes.
        return { ...base, track: step.index + LAST_TRAVEL * u, cards: 1 - smooth(.35, .95, u) };
    }
    // A group's title drops into the middle on its own; its first card then arrives from above.
    const cards = smooth(.82, 1, u);
    const from = step.first ? step.from : step.from + LAST_TRAVEL;
    return {
        ...base,
        track: lerp(from, step.to, smooth(.3, .6, u)),
        title: step.title, titleIn: step.first && summary ? 1 : smooth(0, .3, u), move: smooth(.55, .95, u), cards,
        lift: -(1 - cards),
    };
}

// The past arrives pixel by pixel: squares of the past's tone fill the screen in a random order, top first.
// A few squares at the moving front flash red, green, or blue before they settle into the tone.
function pastVeil(canvas: HTMLCanvasElement) {
    let context: CanvasRenderingContext2D | undefined;
    let cell = 12;
    let tone = '';
    let channels: string[] = [];
    let shown = -1;
    return {
        measure() {
            context = fitCanvas(canvas, innerWidth, innerHeight);
            cell = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pixel-size')) || 12;
            const probe = document.createElement('i');
            probe.style.cssText = 'position:absolute;visibility:hidden;background:var(--past-tone)';
            document.body.append(probe);
            tone = getComputedStyle(probe).backgroundColor;
            channels = readPalette().channels.map(channel => rgba(channel, .9));
            probe.remove();
            shown = -1;
        },
        paint(dim: number) {
            // Small changes are skipped, but never the last step to empty or full: skipping that left a few squares
            // (some in RGB) on screen after the past had cleared.
            if (!context || dim === shown || (Math.abs(dim - shown) < .004 && dim > 0 && dim < 1)) return;
            shown = dim;
            canvas.style.visibility = dim > 0 ? 'visible' : 'hidden';
            context.clearRect(0, 0, innerWidth, innerHeight);
            if (dim <= 0) return;
            context.fillStyle = tone;
            if (dim >= 1) { context.fillRect(0, 0, innerWidth, innerHeight); return; }
            const cols = Math.ceil(innerWidth / cell);
            const rows = Math.ceil(innerHeight / cell);
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const index = y * cols + x;
                    const arrival = hash(index + 17) * .75 + (y / rows) * .25;
                    if (arrival > dim) continue;
                    const flash = dim - arrival < .07 && hash(index + 91) < .1;
                    context.fillStyle = flash ? channels[index % 3] ?? tone : tone;
                    context.fillRect(x * cell, y * cell, cell, cell);
                }
            }
        },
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
    const invitation = root.querySelector<HTMLElement>('.rewind-invitation');
    const dots = [...root.querySelectorAll<HTMLElement>('.rewind-dots li')];
    const veilCanvas = root.querySelector<HTMLCanvasElement>('.past-veil');
    if (!stage || !viewport || !track || !controls || !counter || !previous || !next || !header || !group || !groupTitle || !groupCount || !intro || !invitation || !veilCanvas || !panels.length) {
        throw new Error('The rewind archive is missing a required element.');
    }
    const layout = matchMedia(REWIND_MEDIA);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const veil = pastVeil(veilCanvas);
    // EXPERIMENT: the journey summary plays only when its component is on the page.
    const summaryRoot = root.querySelector<HTMLElement>('[data-journey-summary]');
    const summary = summaryRoot ? mountJourneySummary(summaryRoot) : undefined;
    const steps = rewindSteps(panels.map(panel => panel.dataset.collection ?? ''), panels.map(panel => panel.dataset.collectionTitle ?? ''),
        { summary: Boolean(summary) });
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
    // The large title is laid out with the rail title's line breaks; it drops into the middle, then moves and
    // scales onto the rail title.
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
        const startY = (box.height - intro.offsetHeight) / 2 - (1 - shown) * box.height * .35;
        const x = lerp(startX, target.left - box.left, move);
        const y = lerp(startY, target.top - box.top, move);
        intro.style.transform = `translate(${x}px, ${y}px) scale(${lerp(1, ratio, move)})`;
        intro.style.opacity = String(move >= 1 ? 0 : shown);
        groupTitle.style.opacity = move >= 1 ? '1' : '0';
    };

    // The archive glides after the scroll like the about scene, so wheel notches move it rather than jump it.
    const follow = scrollFollower(0.12, 1.5);
    const update = (now = performance.now()) => {
        frame = 0;
        if (!enabled) return;
        // Only the track moves; undo any scroll the browser gave the window or stage (anchor jumps, find-in-page).
        if (viewport.scrollTop || viewport.scrollLeft) viewport.scrollTo(0, 0);
        if (stage.scrollTop) stage.scrollTop = 0;
        const top = header.getBoundingClientRect().height;
        const target = Math.max(0, top - root.getBoundingClientRect().top) / height;
        const position = document.hidden ? target : follow.step(target, now, 0.5 / height);
        if (position !== target) frame = requestAnimationFrame(update);
        root.style.setProperty('--archive-progress', String(clamp(position / Math.max(1, steps.length - 1))));
        const state = rewindState(steps, position);
        track.style.transform = `translateY(${trackOffset(state.track, state.lift, panels.length, height)}px)`;
        track.style.opacity = String(state.cards);
        root.style.setProperty('--invite', String(state.invite));
        root.style.setProperty('--invite-sink', String(state.sink));
        root.style.setProperty('--rail', String(state.rail));
        document.documentElement.style.setProperty('--past-dim', String(state.dim));
        veil.paint(state.dim);
        summary?.paint(state.journey);
        const kind = steps[Math.floor(clamp(position, 0, steps.length - .0001))]?.kind;
        if (state.title) {
            placeIntro(state.title, state.move, state.titleIn);
            shownTitle = state.title;
        } else if (kind === 'prelude' || kind === 'veil' || kind === 'summary') {
            intro.style.opacity = '0';
            groupTitle.style.opacity = '0';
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
            for (const property of ['--invite', '--invite-sink', '--rail']) root.style.removeProperty(property);
            document.documentElement.style.removeProperty('--past-dim');
            veil.paint(0);
            summary?.reset();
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
        // The stage stays pinned until the scroll has run (span - one stage) / height steps: up to OUTRO_END of the outro.
        root.style.setProperty('--rewind-span', `${(steps.length - 1 + OUTRO_END) * height}px`);
        veil.measure();
        summary?.measure();
        update();
        // The layout above settles as scripts and fonts load, so keep landing on the wanted project until then.
        if (pending >= 0) goTo(pending);
    };
    // Arriving with #work-<slug> (Back to the story) lands on that project's step, with the past already in place.
    const wanted = () => {
        const slug = decodeURIComponent(location.hash.match(/^#work-(.+)$/)?.[1] ?? '');
        return slug ? panels.findIndex(panel => panel.querySelector(`[id="work-${CSS.escape(slug)}"]`)) : -1;
    };
    let pending = wanted();
    let finishReturn = () => {};
    let finishing = false;
    // Previous and Next go to a project's own step, past any group intro.
    const goTo = (index: number) => {
        const step = steps.findIndex(item => item.kind === 'panel' && item.index === index);
        const top = root.getBoundingClientRect().top + scrollY - header.getBoundingClientRect().height;
        scrollTo({ top: top + Math.max(0, step) * height, behavior: 'instant' });
        follow.set(Math.max(0, step));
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
    document.addEventListener('themechange', () => { veil.measure(); configure(); });
    document.addEventListener('visibilitychange', () => update());
    addEventListener('load', () => {
        if (pending >= 0 && enabled) goTo(pending);
        // In the plain list (small screens, reduced motion) the card itself is the anchor.
        else if (pending >= 0) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: 'start' });
        setTimeout(() => { if (pending >= 0 && enabled) goTo(pending); pending = -1; finishReturn(); }, 400);
    });
    addEventListener('hashchange', () => {
        const index = wanted();
        if (index >= 0 && enabled) goTo(index);
    });
    configure();
    void document.fonts.ready.then(configure);
    // The page stays hidden on a return (Layout.astro) until everything above has loaded and the last correction has
    // put it on the project, and the header's edge has rewound to it; then it fades in.
    const html = document.documentElement;
    // Reveal as soon as the layout above the archive stops moving (fonts in, scenes measured), not on a timer.
    finishReturn = () => {
        if (!html.hasAttribute('data-returning') || finishing) return;
        finishing = true;
        let last = NaN;
        let still = 0;
        const check = () => {
            const top = root.getBoundingClientRect().top + scrollY;
            still = Math.abs(top - last) < .5 ? still + 1 : 0;
            last = top;
            const target = wanted();
            if (still < 3) {
                if (enabled && target >= 0) goTo(target);
                requestAnimationFrame(check);
                return;
            }
            if (enabled && target >= 0) goTo(target);
            else if (target >= 0) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: 'start' });
            const wait = Math.max(0, Number(html.dataset.rewindAt ?? 0) + 360 - performance.now());
            setTimeout(() => requestAnimationFrame(() => {
                // Measured while still hidden, so the dots fly to where the rail will rest.
                if (flyDotsHome(dots)) html.dataset.dotsFlying = '';
                html.dataset.revealing = '';
                delete html.dataset.returning;
                delete html.dataset.rewindAt;
                setTimeout(() => { delete html.dataset.revealing; delete html.dataset.dotsFlying; }, 1600);
            }), wait);
        };
        void document.fonts.ready.then(() => requestAnimationFrame(check));
    };
    finishReturn();
}
