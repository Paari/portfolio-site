// EXPERIMENT: the journey summary. To remove it, delete this file, src/components/JourneySummary.astro, its
// <JourneySummary/> line in RewindArchive.astro, `journeySummary` in docs/CONTENT.md and src/site-content.ts, and the
// tests marked EXPERIMENT. The archive (story.ts) only adds its steps when the component is on the page.
import { clamp, hash, lerp, smooth } from './pixel';

export interface Span { from: number; to: number }
export interface Lane { name: string; spans: Span[]; periods: string[] }
export interface Job { period: string; company: string }
export interface SummaryCopy { years: string; since: string }

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Today as a fractional year (December 2026 is about 2026.9), so "Present" always ends now.
export const presentYear = (today: Date) => today.getFullYear() + today.getMonth() / 12 + (today.getDate() - 1) / 365;

// "May 2026", "2019", or "Present", as a fractional year. A year on its own covers that whole year.
function point(value: string, end: boolean, present: number) {
    if (/^present$/i.test(value.trim())) return present;
    const match = value.trim().match(/^(?:([A-Za-z]{3})[a-z]*\s+)?(\d{4})$/);
    if (!match) throw new Error(`Cannot read the period "${value}".`);
    const month = match[1] ? MONTHS.indexOf(match[1].toLowerCase()) : end ? 11 : 0;
    if (month < 0) throw new Error(`Cannot read the month in "${value}".`);
    return Number(match[2]) + (end ? month + 1 : month) / 12;
}

// The timeline, clubbed by company ("Independent exploration" joins "Independent"), newest lane first.
export function journeyLanes(timeline: Job[], present: number) {
    const lanes = new Map<string, Lane>();
    for (const job of timeline) {
        const [from, to] = job.period.split(/\s+-\s+/);
        if (!from || !to) throw new Error(`Cannot read the period "${job.period}".`);
        const name = job.company.split(/\s+/)[0] ?? job.company;
        const lane = lanes.get(name) ?? { name, spans: [], periods: [] };
        lane.spans.push({ from: point(from, false, present), to: Math.min(present, point(to, true, present)) });
        lane.periods.push(job.period);
        lanes.set(name, lane);
    }
    for (const lane of lanes.values()) {
        lane.spans.sort((a, b) => a.from - b.from);
        lane.spans = lane.spans.reduce<Span[]>((merged, span) => {
            const last = merged.at(-1);
            if (last && span.from <= last.to + 1 / 12 + 1e-6) last.to = Math.max(last.to, span.to);
            else merged.push({ ...span });
            return merged;
        }, []);
    }
    const ordered = [...lanes.values()].sort((a, b) =>
        Math.max(...b.spans.map(span => span.from)) - Math.max(...a.spans.map(span => span.from)));
    const start = Math.min(...ordered.flatMap(lane => lane.spans.map(span => span.from)));
    return { start, lanes: ordered };
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (value: string) => value.replace(/[&<>"]/g, char => ENTITIES[char] ?? char);

// The summary's markup for a given present. The build renders it once (the static fallback); the browser renders it
// again with today's date, so the last year, the total, and the "Present" ends roll over without a rebuild.
export function summaryMarkup(timeline: Job[], present: number, copy: SummaryCopy) {
    const { start, lanes } = journeyLanes(timeline, present);
    const first = Math.floor(start);
    const last = Math.floor(present);
    const at = (value: number) => ((value - start) / (present - start)).toFixed(4);
    const channels = ['b', 'g', 'r'];
    const ticks = Array.from({ length: last - first + 1 }, (_, index) => first + index).map(year => {
        const label = (year - first) % 5 === 0 || year === last ? ` data-label="${year}"` : '';
        return `<i style="--at: ${at(year)}"${label}></i>`;
    }).join('');
    const rows = lanes.map((lane, index) => `<li class="js-lane" data-channel="${channels[index % channels.length]}">`
        + `<span class="js-lane-name">${escape(lane.name)}<span class="visually-hidden">: ${escape(lane.periods.join(', '))}</span></span>`
        + `<span class="js-track" aria-hidden="true">${lane.spans.map(span =>
            `<i class="js-span" style="--from: ${at(span.from)}; --to: ${at(span.to)}"></i>`).join('')}</span></li>`).join('');
    return `<div class="js-head-row"><p class="js-year" aria-hidden="true" data-js-year>${last}</p>`
        + `<p class="js-stat"><strong>${Math.floor(present - start)}</strong> <span>${escape(copy.years)}</span> `
        + `<span class="js-since">${escape(copy.since)} ${first}</span></p></div>`
        + `<div class="js-chart" style="--head: 0"><ol class="js-lanes">${rows}</ol>`
        + `<div class="js-axis" aria-hidden="true">${ticks}</div><span class="js-playhead" aria-hidden="true"></span></div>`;
}

// Where the summary is, for a progress j from -0.25 to 1 across its scroll (negative while the past is still arriving):
// it fades in on the present and holds there, travels back to the first year (the year flips as it goes, lanes light
// behind it), and holds on the total. Then it zooms into the newest lane: the blue Microsoft mark widens until it
// spans the stage, breaking into smaller pieces, while the year flips forward to when it began. The year then
// drifts onto the first group title waiting behind it ("At Microsoft.") as the summary breaks into pixels over it.
export function summaryState(j: number) {
    return {
        visible: j >= -0.25 && j < 1,
        fade: smooth(-0.25, -0.05, j),
        head: 1 - clamp((j - 0.2) / 0.38),
        stat: smooth(0.56, 0.64, j),
        zoom: smooth(0.62, 0.84, j),
        travel: smooth(0.72, 0.92, j),
        dissolve: smooth(0.78, 0.98, j),
    };
}

const LEVELS = 14;

export function mountJourneySummary(root: HTMLElement) {
    const body = root.querySelector<HTMLElement>('.js-body');
    if (!body || !root.dataset.timeline || !root.dataset.copy) throw new Error('The journey summary is missing its data.');
    const timeline = JSON.parse(root.dataset.timeline) as Job[];
    const copy = JSON.parse(root.dataset.copy) as SummaryCopy;
    const present = presentYear(new Date());
    body.innerHTML = summaryMarkup(timeline, present, copy);
    const chart = body.querySelector<HTMLElement>('.js-chart');
    const year = body.querySelector<HTMLElement>('[data-js-year]');
    if (!chart || !year) throw new Error('The journey summary did not render.');
    const { start, lanes } = journeyLanes(timeline, present);
    // The zoom target: the newest lane's latest span (the blue Microsoft mark), and the year it began.
    const target = body.querySelector<HTMLElement>('.js-lane .js-span:last-child');
    const zoomYear = Math.floor(lanes[0]?.spans.at(-1)?.from ?? present);
    const intro = root.parentElement?.querySelector<HTMLElement>('[data-rewind-intro]');
    // Current translations, so their untransformed positions can be read back from the layout.
    const shift = { year: { x: 0, y: 0 } };
    const digits = [...(year.textContent ?? '')].map(() => document.createElement('span'));
    year.replaceChildren(...digits);
    let shown = '';
    const showYear = (value: number) => {
        const text = String(value);
        if (text === shown) return;
        digits.forEach((digit, index) => {
            const next = text[index] ?? '';
            if (digit.textContent === next) return;
            digit.textContent = next;
            // Each changed digit flips over, in pixel steps.
            if (shown) digit.animate([{ transform: 'rotateX(90deg)' }, { transform: 'none' }], { duration: 220, easing: 'steps(4, end)' });
        });
        shown = text;
    };
    showYear(Math.floor(present));

    // The dissolve: masks that remove more and more squares in one random order, so a gone square never returns.
    let masks: string[] = [];
    let maskKey = '';
    let level = -1;
    const buildMasks = () => {
        const width = Math.ceil(root.offsetWidth);
        const height = Math.ceil(root.offsetHeight);
        const size = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pixel-size')) || 12;
        const cell = Math.max(10, Math.round(size * 1.2));
        const key = `${width}x${height}@${cell}`;
        if (!width || !height || key === maskKey) return;
        maskKey = key;
        const cols = Math.ceil(width / cell);
        const rows = Math.ceil(height / cell);
        const paper = document.createElement('canvas');
        paper.width = width;
        paper.height = height;
        const pen = paper.getContext('2d');
        if (!pen) return;
        masks = Array.from({ length: LEVELS }, (_, step) => {
            pen.clearRect(0, 0, width, height);
            pen.fillStyle = '#000';
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    if (hash(y * cols + x + 29) * 0.8 + (y / rows) * 0.2 < step / LEVELS) continue;
                    pen.fillRect(x * cell, y * cell, cell, cell);
                }
            }
            return `url(${paper.toDataURL('image/png')})`;
        });
        level = -1;
    };
    const mask = (amount: number) => {
        const next = Math.min(LEVELS - 1, Math.floor(amount * LEVELS));
        if (next === level) return;
        level = next;
        const image = next > 0 ? masks[next] ?? '' : '';
        root.style.setProperty('-webkit-mask-image', image);
        root.style.setProperty('mask-image', image);
    };

    return {
        measure: buildMasks,
        paint(j: number) {
            const state = summaryState(j);
            root.style.visibility = state.visible && state.fade > 0.01 ? 'visible' : 'hidden';
            if (!state.visible) return;
            if (!masks.length) buildMasks();
            root.style.setProperty('--js-in', state.fade.toFixed(3));
            root.style.setProperty('--js-stat', state.stat.toFixed(3));
            root.style.setProperty('--js-zoom', state.zoom.toFixed(3));
            chart.style.setProperty('--head', state.head.toFixed(4));
            if (target) {
                // Zooming into the Microsoft years: the timeline shortens, so the blue mark widens in its own row until
                // it spans the stage, breaking into smaller squares as it grows. It stays below the year.
                const stretch = smooth(0, 1, state.zoom);
                root.toggleAttribute('data-breaking', state.zoom > 0);
                if (state.zoom > 0) {
                    const track = target.parentElement!;
                    const offset = track.getBoundingClientRect().left - root.getBoundingClientRect().left;
                    const from = Number.parseFloat(target.style.getPropertyValue('--from')) * track.clientWidth;
                    const to = Number.parseFloat(target.style.getPropertyValue('--to')) * track.clientWidth;
                    target.style.left = `${lerp(from, -offset, stretch)}px`;
                    target.style.width = `${lerp(to - from, root.clientWidth, stretch)}px`;
                    target.style.setProperty('--cell', `${lerp(10, 4, stretch).toFixed(1)}px`);
                } else {
                    target.style.left = '';
                    target.style.width = '';
                    target.style.removeProperty('--cell');
                }
            }
            if (intro) {
                // The year drifts onto the title behind it, shrinking to its size, and dissolves into it.
                const rect = year.getBoundingClientRect();
                const base = { x: rect.left - shift.year.x, y: rect.top - shift.year.y };
                const goal = intro.getBoundingClientRect();
                const ratio = Number.parseFloat(getComputedStyle(intro).fontSize) / Math.max(1, Number.parseFloat(getComputedStyle(year).fontSize));
                const t = state.travel;
                shift.year = { x: (goal.left - base.x) * t, y: (goal.top + goal.height / 2 - (base.y + rect.height / 2)) * t };
                year.style.transformOrigin = '0 50%';
                year.style.transform = t > 0 ? `translate(${shift.year.x}px, ${shift.year.y}px) scale(${lerp(1, ratio, t)})` : '';
            }
            mask(state.dissolve);
            showYear(state.zoom > 0
                ? Math.round(lerp(Math.floor(start), zoomYear, smooth(0, 0.6, state.zoom)))
                : Math.max(Math.floor(start), Math.floor(lerp(start, present, state.head))));
        },
        reset() {
            mask(0);
            root.removeAttribute('data-breaking');
            year.style.transform = '';
            if (target) { target.style.left = ''; target.style.width = ''; target.style.removeProperty('--cell'); }
            root.style.removeProperty('visibility');
        },
    };
}
