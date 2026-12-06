import { clamp } from './pixel';
import { pixelCell } from './kinetic';

// The next-project link leans a little toward the pointer, like the work cards, so it feels like something to pick up.
function mountNextLean() {
    const link = document.querySelector<HTMLElement>('.next-project');
    if (!link) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    link.addEventListener('pointermove', event => {
        if (still.matches || event.pointerType === 'touch') return;
        const box = link.getBoundingClientRect();
        link.style.setProperty('--card-nx', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
        link.style.setProperty('--card-ny', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
    });
    link.addEventListener('pointerleave', () => { link.style.removeProperty('--card-nx'); link.style.removeProperty('--card-ny'); });
}

// The end row: Back and the dots (projects only; concepts have none) are centred on the middle of the name's last line of capitals, the line the eye reads.
function alignNextRow() {
    const row = document.querySelector<HTMLElement>('[data-next-block]');
    const name = row?.querySelector<HTMLElement>('.next-name');
    const back = row?.querySelector<HTMLElement>('.next-back');
    const dots = row?.querySelector<HTMLElement>('.next-dots');
    if (!row || !name || !back) return;
    const context = document.createElement('canvas').getContext('2d');
    // Baseline of an element's last line, and the middle of its capitals above it.
    const capMiddle = (element: HTMLElement) => {
        const probe = document.createElement('span');
        probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        element.append(probe);
        const baseline = probe.getBoundingClientRect().top;
        probe.remove();
        const style = getComputedStyle(element);
        let cap = parseFloat(style.fontSize) * .7;
        if (context) {
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            cap = context.measureText('H').actualBoundingBoxAscent || cap;
        }
        return baseline - cap / 2;
    };
    const align = () => {
        [back, dots].forEach(item => item?.style.setProperty('--shift', '0px'));
        if (getComputedStyle(back).alignSelf === 'center') return;
        const target = capMiddle(name);
        const label = back.querySelector<HTMLElement>('[data-story-back-label]') ?? back;
        back.style.setProperty('--shift', `${(target - capMiddle(label)).toFixed(1)}px`);
        const dot = dots?.querySelector<HTMLElement>('.dock-dot')?.getBoundingClientRect();
        if (dot) dots!.style.setProperty('--shift', `${(target - (dot.top + dot.bottom) / 2).toFixed(1)}px`);
    };
    align();
    addEventListener('resize', align);
    void document.fonts.ready.then(align);
}

export function mountCaseStudy() {
    mountNextLean();
    alignNextRow();
    const root = document.querySelector<HTMLElement>('[data-case-study]');
    if (!root) return;
    const cell = pixelCell;

    // Scroll: the story rail. Reading progress is the header's pixel edge, shared with every page.
    const story = root.querySelector<HTMLElement>('[data-story]');
    const rail = story?.querySelector<HTMLElement>('ol');
    const moments = [...root.querySelectorAll<HTMLElement>('.story-moment')];
    if (story) story.dataset.storyEnhanced = '';
    let frame = 0;
    const update = () => {
        frame = 0;
        const size = cell();
        const view = innerHeight;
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
    // Each rail marker sits level with the middle of its heading's first line, whatever opens the moment.
    const align = () => {
        const size = cell();
        for (const moment of moments) {
            const heading = moment.querySelector<HTMLElement>('.story-part h3, .story-copy > h3, .story-copy > h4');
            if (!heading) continue;
            const top = (element: Element) => element.getBoundingClientRect().top - moment.getBoundingClientRect().top;
            // Beside the story (wide screens), the date starts level with the heading; a part heading sits below its
            // number. Above it (small screens), the date keeps its place.
            moment.style.setProperty('--title-y', '0px');
            const date = moment.querySelector<HTMLElement>('.story-date');
            const beside = date && date.getBoundingClientRect().right <= heading.getBoundingClientRect().left;
            if (beside) moment.style.setProperty('--title-y', `${Math.max(0, Math.round(top(heading) - top(date)))}px`);
            const line = parseFloat(getComputedStyle(heading).lineHeight) || heading.getBoundingClientRect().height;
            moment.style.setProperty('--marker-y', `${Math.round(top(heading) + line / 2 - size / 2)}px`);
        }
    };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', () => { schedule(); align(); });
    update();
    align();
    void document.fonts.ready.then(align);
}
