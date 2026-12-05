import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import sharp from 'sharp';
import { parse } from 'yaml';

const document = readFileSync(new URL('../docs/CONTENT.md', import.meta.url), 'utf8');
const frontmatter = document.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
assert.ok(frontmatter, 'CONTENT.md must contain YAML frontmatter');
const content = parse(frontmatter[1]);
const p = content.portfolio;
const read = path => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const html = read('index.html');
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', darr: '↓', nearr: '↗' };
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|rarr|darr|nearr);/gi, (_, entity) => {
    if (entity.startsWith('#')) return String.fromCodePoint(entity[1].toLowerCase() === 'x'
        ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10));
    return entities[entity.toLowerCase()];
});
const normalize = value => value.replace(/\s+/g, ' ').trim();
const text = markup => normalize(decode(markup.replace(/<[^>]*>/g, ' ')));
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name, decode(value)]));
const pages = [
    { path: 'index.html', title: content.meta.title, era: 'present' },
    { path: 'past/index.html', title: p.past.metaTitle, era: 'past' },
    { path: 'future/index.html', title: p.future.metaTitle, era: 'future' },
    ...p.projects.map(project => ({ path: `work/${project.slug}/index.html`, title: `${project.name} | Paritosh Pundir`, era: 'past' })),
    ...p.future.experiments.map(item => ({ path: `future/${item.slug}/index.html`, title: `${item.title.replace(/\.$/, '')} | Paritosh Pundir`, era: 'future' })),
].map(page => ({ ...page, html: read(page.path) }));
const base = attributes(html.match(/<link\b[^>]*rel="manifest"[^>]*>/)[0]).href.replace(/site\.webmanifest$/, '');
const main = markup => markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const startsGroup = (project, index) => index === 0 || p.projects[index - 1].collection !== project.collection;
const chapterTitle = project => p.past[project.collection].title;
const cardCopy = project => [
    project.number, '↗', `${project.name} / ${project.period}`,
    project.title, project.summary, p.labels.read, '↗',
];
const futureCopy = () => [
    p.future.eyebrow, p.future.title, p.future.introduction, p.future.body,
    ...p.future.experiments.flatMap(item => [
        item.number, '/', p.future.status, ...(item.draft ? ['/', p.labels.draft] : []),
        item.title, item.question, item.body, item.principle, p.labels.explore, '↗',
    ]),
];
const loadScript = (path, imports = {}) => {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8');
    const compiled = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const exports = {};
    runInNewContext(compiled, {
        exports,
        require: name => {
            assert.ok(Object.hasOwn(imports, name), `Unexpected renderer import: ${name}`);
            return imports[name];
        },
    });
    return exports;
};

test('the continuous home story matches the content document in narrative order', () => {
    const h = p.home;
    const s = p.story;
    // EXPERIMENT: the journey summary is checked on its own below.
    const story = main(html).replace(/<section\b[^>]*data-journey-summary[\s\S]*?<\/section>/, '');
    assert.equal(text(story), normalize([
        h.eyebrow, content.brand.name, h.firstLine, h.lastLine, h.introduction, h.scrollCue,
        p.about.title, p.about.eyebrow, p.about.intro, p.about.note,
        ...p.about.steps.flatMap(step => [step.label, step.word, step.statement, step.body,
            ...(step.interests.length ? [p.about.desk] : []), ...step.interests.flatMap(item => [item.title, item.body, ...(item.books ?? []).flatMap(book => [book.title, book.author])])]),
        p.journey.from, p.journey.title, '↑',
        p.past.eyebrow, s.past, s.pastNote, s.futureShortcut, '↗', s.history, '↗',
        s.position, '1 /', p.projects.length, s.previous, s.next,
        ...p.projects.flatMap((project, index) => [...(startsGroup(project, index) ? [chapterTitle(project)] : []), ...cardCopy(project)]),
        s.pivotLabel, s.pivotTitle, s.pivotBody, s.futurePrompt, '↓',
        ...futureCopy(),
    ].join(' ')));
});

test('the rewind is progressive enhancement with native chapter and project navigation', () => {
    const home = main(html);
    const order = ['id="present"', 'id="about"', 'data-rewind', 'class="story-pivot', 'id="future"'];
    for (let i = 1; i < order.length; i++) assert.ok(home.indexOf(order[i - 1]) < home.indexOf(order[i]));
    assert.doesNotMatch(home, /data-rewind-enhanced|class="time-portals"/);
    const slugs = [...home.matchAll(/class="work-card"[\s\S]*?<a href="[^"]*\/work\/([^/]+)\//g)].map(([, slug]) => slug);
    assert.deepEqual(slugs, p.projects.map(project => project.slug), 'The home archive lists every project');
    const starts = [...home.matchAll(/<p class="rewind-group-start"[^>]*>([\s\S]*?)<\/p>/g)].map(([, title]) => text(title));
    assert.deepEqual(starts, p.projects.filter(startsGroup).map(chapterTitle), 'Each group is introduced once, in order');
    assert.match(home, /<div class="rewind-group" aria-hidden="true" hidden>/);
    const controls = [...home.matchAll(/<button\b[^>]*data-rewind-(?:previous|next)[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.equal(controls.length, 2);
    assert.ok(controls.every(button => button.type === 'button'));
    assert.match(home, /href="#future"/);
    assert.match(home, /href="[^"]*past\/#journey"/);
});

test('work-preview effects remain decorative and retain a single native project link', () => {
    const cards = [...main(html).matchAll(/<article class="work-card"[\s\S]*?<\/article>/g)].map(([card]) => card);
    assert.equal(cards.length, p.projects.length);
    for (const card of cards) {
        assert.equal((card.match(/<a\b/g) ?? []).length, 1);
        assert.match(card, /data-interactive-preview/);
        assert.match(card, /class="preview-reticle" aria-hidden="true"/);
        assert.match(card, /<svg\b[^>]*focusable="false"/);
        assert.doesNotMatch(card, /data-preview-active|<button\b|tabindex=/);
    }
});

test('opening has keyboard guidance instead of a visible skip button, and no travel overlay', () => {
    const journey = html.match(/<div\b[^>]*data-pixel-journey[^>]*>[\s\S]*?<\/div>/)?.[0];
    assert.ok(journey);
    const openingTag = attributes(journey.match(/^<div[^>]*>/)[0]);
    assert.match(journey.match(/^<div[^>]*>/)[0], /\bhidden\b/);
    assert.equal(openingTag.role, 'dialog');
    assert.equal(openingTag['aria-modal'], 'true');
    assert.equal(openingTag['data-opening'], p.motion.opening);
    assert.equal(openingTag.tabindex, '-1');
    assert.equal(openingTag['aria-describedby'], 'pixel-journey-hint');
    assert.equal(openingTag['data-skip-opening'], undefined);
    assert.equal(openingTag['data-travelling'], undefined);
    assert.equal(openingTag['data-skip-travel'], undefined);
    assert.doesNotMatch(journey, /<button\b/, 'The opening has no visible controls');
    assert.equal(text(journey.match(/<p\b[^>]*id="pixel-journey-hint"[^>]*>([\s\S]*?)<\/p>/)[1]), p.motion.escapeHint);
    assert.equal(text(main(html).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]), content.brand.name);
    assert.match(main(html), /data-pixel-hero/);
    assert.doesNotMatch(main(html), /time-art--hourglass/);
});

test('the hero portrait is base-aware, accessible, and retains hard monochrome pixel blocks', async () => {
    const tag = main(html).match(/<img\b[^>]*data-pixel-portrait[^>]*>/)?.[0];
    assert.ok(tag);
    const image = attributes(tag);
    assert.equal(image.alt, p.home.portraitAlt);
    assert.equal(image.loading, 'eager');
    assert.ok(image.src.startsWith(base), 'The portrait must resolve under the deployment base');
    const buffer = readFileSync(new URL(`../dist/${image.src.slice(base.length)}`, import.meta.url));
    const { data, info } = await sharp(buffer).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.width / info.height, 3 / 4);
    const shades = new Set();
    for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
            const index = (y * info.width + x) * info.channels;
            const block = ((y - y % 6) * info.width + x - x % 6) * info.channels;
            assert.equal(data[index], data[index + 1], 'The portrait must remain monochrome');
            assert.equal(data[index], data[index + 2], 'The portrait must remain monochrome');
            assert.equal(data[index], data[block], 'Nearest-neighbour pixels must not be smoothed or dithered');
            shades.add(data[index]);
        }
    }
    assert.ok(shades.size > 4 && shades.size <= 16, 'Keep a small tonal palette without losing the expression');
});

test('the editorial name staggers complete glyphs without clipping or changing the semantic name', () => {
    assert.match(main(html), /data-pixel-hero\b[^>]*data-staggered/);
    const { textBitmap } = loadScript('../src/scripts/pixel.ts');
    const words = content.brand.name.split(/\s+/);
    const plain = textBitmap(words, 2);
    const lines = words.map(word => textBitmap([word]));
    for (const overhang of [0, 12]) {
        const indents = lines.map((line, index) => index ? plain.cols + overhang - line.cols : 0);
        const composed = textBitmap(words, 2, indents);
        assert.equal(composed.cells.length, plain.cells.length, 'Keep every name pixel');
        assert.equal(composed.rows, plain.rows, 'Stagger horizontally, not with another vertical transition');
        assert.equal(composed.cols, plain.cols + overhang, 'Canvas bounds must include the indented last line');
        for (const [index, line] of lines.entries()) {
            const top = index * (line.rows + 2);
            const actual = composed.cells.filter(cell => cell.y >= top && cell.y < top + line.rows);
            assert.deepEqual(
                Array.from(actual, cell => [cell.x, cell.y]),
                Array.from(line.cells, cell => [cell.x + indents[index], cell.y + top]),
            );
        }
        assert.ok(composed.cells.every(cell => cell.x >= 0 && cell.x < composed.cols));
    }
});

test('opening setup runs on every reload, even after a prior visit or at an anchor', () => {
    const setup = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
        .map(([, script]) => script).find(script => script.includes("dataset.pixelIntro = 'pending'"));
    assert.ok(setup, 'The opening must be prepared before paint');
    const prepare = ({ seen, hash = '', type = 'reload', reduced = false }) => {
        const dataset = {};
        runInNewContext(setup, {
            document: { documentElement: { dataset } },
            location: { hash },
            performance: { getEntriesByType: () => [{ type }] },
            matchMedia: () => ({ matches: reduced }),
            sessionStorage: { getItem: () => seen ? 'true' : null },
            setTimeout: () => 0,
        });
        return dataset.pixelIntro;
    };
    assert.equal(prepare({ seen: false }), 'pending');
    assert.equal(prepare({ seen: true }), 'pending');
    assert.equal(prepare({ seen: true, hash: '#past' }), 'pending');
    assert.equal(prepare({ seen: true, type: 'navigate' }), 'pending');
    assert.equal(prepare({ seen: true, hash: '#past', type: 'navigate' }), undefined);
    assert.equal(prepare({ seen: true, reduced: true }), undefined);
});

test('the opening grows the name from its first pixel, then reveals the page in random, stationary patches', () => {
    const pixel = loadScript('../src/scripts/pixel.ts');
    const { paintOpening, OPENING_TIMINGS } = loadScript('../src/scripts/journey.ts', { './pixel': pixel });
    const width = 480;
    const height = 300;
    const palette = { paper: [242, 242, 240], ink: [17, 18, 20], channels: [[232, 56, 48], [34, 160, 90], [52, 84, 230]] };
    const paper = 'rgba(242, 242, 240, 1)';
    const ink = 'rgba(17, 18, 20, 1)';
    const size = 12;
    // A name of 60 pixels near the top left; its first cell is the first pixel of the name.
    const geometry = { size, cells: Array.from({ length: 60 }, (_, index) => ({ x: 40 + (index % 20) * 14, y: 40 + Math.floor(index / 20) * 14 })) };
    const render = (elapsed, timing, seed = 701, shape = geometry) => {
        const fills = [];
        const context = {
            fillStyle: '',
            clearRect() { fills.length = 0; },
            getTransform: () => ({ a: 1 }),
            fillRect(x, y, w, h) {
                if (x + w > 0 && y + h > 0 && x < width && y < height) fills.push({ x, y, w, h, color: this.fillStyle });
            },
        };
        paintOpening(context, width, height, shape, palette, elapsed, timing, seed);
        return fills;
    };
    const named = fills => fills.filter(fill => fill.color === ink);
    const patches = fills => fills.filter(fill => fill.color === paper);
    const key = patch => `${patch.x},${patch.y},${patch.w},${patch.h}`;
    const first = { x: geometry.cells[0].x - size / 2, y: geometry.cells[0].y - size / 2, w: size, h: size, color: ink };
    for (const timing of Object.values(OPENING_TIMINGS)) {
        const assembled = timing.blink + timing.name;
        // A blank page in its own colour, then one pixel exactly where the name begins.
        assert.deepEqual(render(0, timing), [{ x: 0, y: 0, w: width, h: height, color: paper }, first]);
        assert.deepEqual(named(render(timing.blink * .9, timing)), [first], 'The first pixel waits alone');
        // The name assembles in a random order, sparse and slow, then faster; lit pixels never go out.
        const counts = [.1, .25, .5, .75, 1].map(step => named(render(timing.blink + timing.name * step, timing)));
        assert.ok(counts[1].length < geometry.cells.length * .15, 'Start sparse and slow');
        assert.ok(counts[4].length - counts[3].length > counts[1].length - counts[0].length, 'Accelerate towards the whole name');
        assert.equal(counts[4].length, geometry.cells.length);
        for (let i = 1; i < counts.length; i++) {
            const lit = new Set(counts[i].map(key));
            assert.ok(counts[i - 1].every(cell => lit.has(key(cell))), 'A lit pixel stays lit');
        }
        assert.deepEqual(counts[1][0], first);
        assert.ok(counts.every(cells => cells.every(cell => cell.w === size && cell.h === size)), 'Name pixels keep the name size');
        const order = cells => cells.map(key).join(';');
        assert.notEqual(order(named(render(timing.blink + timing.name * .5, timing, 4093))), order(counts[2]), 'Each run assembles differently');
        // Then the page draws itself around the finished name.
        const full = patches(render(assembled, timing));
        const early = patches(render(assembled + timing.reveal * .25, timing));
        const middle = patches(render(assembled + timing.reveal * .5, timing));
        const late = patches(render(assembled + timing.reveal * .75, timing));
        const fullKeys = new Set(full.map(key));
        const earlyKeys = new Set(early.map(key));
        assert.ok(full.length > 100 && early.length < full.length && late.length < early.length && late.length > 0);
        assert.ok(full.every(patch => patch.w === size && patch.h === size), 'Patches match the name pixel');
        const earlyGain = full.length - early.length;
        assert.ok(earlyGain / full.length < .03, 'Start with sparse, slow patches');
        assert.ok(middle.length - late.length > earlyGain * 8, 'Smoothly accelerate into the later reveal');
        assert.ok(early.every(patch => fullKeys.has(key(patch))));
        assert.ok(late.every(patch => earlyKeys.has(key(patch))), 'A revealed patch must never be covered again');
        assert.equal(named(render(assembled + timing.reveal * .5, timing)).length, geometry.cells.length, 'The name stays while the page appears');
        assert.deepEqual(patches(render(assembled + timing.reveal, timing)), []);
        assert.deepEqual(render(timing.blink, timing, 701, null), [{ x: 0, y: 0, w: width, h: height, color: paper }], 'Keep the page covered until the name geometry is ready');
    }
    const regions = {
        top: patch => patch.y + patch.h <= height * .25,
        bottom: patch => patch.y >= height * .75,
        left: patch => patch.x + patch.w <= width * .25,
        right: patch => patch.x >= width * .75,
        centre: patch => patch.x >= width * .375 && patch.x + patch.w <= width * .625,
    };
    const seeds = [11, 107, 701, 1879, 4093, 9001, 65537, 99991];
    const rates = Object.fromEntries(Object.keys(regions).map(region => [region, 0]));
    for (const seed of seeds) {
        const timing = OPENING_TIMINGS.first;
        const assembled = timing.blink + timing.name;
        const full = patches(render(assembled, timing, seed));
        const remaining = new Set(patches(render(assembled + timing.reveal * .6, timing, seed)).map(key));
        for (const [region, contains] of Object.entries(regions)) {
            const inside = full.filter(contains);
            rates[region] += inside.filter(patch => !remaining.has(key(patch))).length / inside.length / seeds.length;
        }
    }
    assert.ok(rates.top > rates.bottom + .15, 'More patches must start near the top');
    assert.ok(rates.centre > .2 && rates.centre < .6, 'The centre must reveal randomly, not wait for a moving edge');
    for (const side of ['left', 'right']) {
        assert.ok(rates[side] > rates.centre + .02, 'Both sides must retain a small reveal bias');
        assert.ok(rates[side] - rates.centre < rates.top - rates.bottom, 'Top bias must remain stronger than side bias');
    }
});

test('scrolling flips the name pixels into the next phrase, every square travelling and turning over on the way', () => {
    const pixel = loadScript('../src/scripts/pixel.ts');
    const { layoutPhrase, pairCells, paintFlip } = loadScript('../src/scripts/flip.ts', { './pixel': pixel });
    const box = { left: 20, top: 20, width: 600, height: 300 };
    const from = layoutPhrase(['PARITOSH', 'PUNDIR'], box, 12);
    const to = layoutPhrase(p.about.flip, box, 12);
    assert.ok(from.cells.length > 50 && to.cells.length > 50);
    const pairs = pairCells(from, to, 41);
    assert.equal(pairs.length, Math.max(from.cells.length, to.cells.length), 'No square appears or vanishes');
    const ink = [17, 18, 20];
    const channels = [[232, 56, 48], [34, 160, 90], [52, 84, 230]];
    const render = progress => {
        const fills = [];
        const context = { fillStyle: '', getTransform: () => ({ a: 1 }), fillRect(x, y, w, h) { fills.push({ x: x + w / 2, y: y + h / 2, w, color: this.fillStyle }); } };
        paintFlip(context, pairs, from.size, to.size, progress, ink, channels);
        return fills;
    };
    const centres = fills => new Set(fills.map(fill => `${Math.round(fill.x)},${Math.round(fill.y)}`));
    const at = layout => new Set(layout.cells.map(cell => `${Math.round(cell.x)},${Math.round(cell.y)}`));
    assert.deepEqual(centres(render(0)), at(from), 'At rest it is exactly the first phrase');
    assert.deepEqual(centres(render(1)), at(to), 'At the end it is exactly the next phrase');
    assert.ok([...render(0), ...render(1)].every(fill => fill.color === 'rgba(17, 18, 20, 1)'), 'Both phrases rest in ink');
    const middle = render(.5);
    assert.ok(middle.some(fill => fill.color !== 'rgba(17, 18, 20, 1)'), 'Turning squares show their RGB backs');
    assert.ok(middle.some(fill => fill.w < from.size * .9), 'Squares narrow as they turn');
    assert.notDeepEqual(pairCells(from, to, 7).map(pair => pair.delay), pairs.map(pair => pair.delay), 'Each visit flips in its own order');
});

test('the archive runs back in time from the journey invitation, each group introduced in the middle', () => {
    const pixel = loadScript('../src/scripts/pixel.ts');
    const summary = loadScript('../src/scripts/journey-summary.ts', { './pixel': pixel });
    const { rewindSteps, rewindState, trackOffset } = loadScript('../src/scripts/story.ts', { './pixel': pixel, './journey-summary': summary, './story-return': { flyDotsHome: () => false } });
    const collections = p.projects.map(project => project.collection);
    const titles = p.projects.map(project => p.past[project.collection].title);
    const steps = rewindSteps(collections, titles);
    const kinds = Array.from(steps, step => step.kind);
    assert.deepEqual(kinds.slice(0, 3), ['prelude', 'veil', 'intro']);
    assert.deepEqual(kinds.slice(-2), ['outro', 'rest']);
    assert.deepEqual(Array.from(steps.filter(step => step.kind === 'intro'), step => step.title), [p.past.microsoft.title, p.past.before.title]);
    // The invitation sinks away on its own; no card, group title, or past yet.
    const prelude = rewindState(steps, .1);
    assert.ok(prelude.invite > .9 && prelude.cards === 0 && prelude.title === '' && prelude.dim === 0);
    // The past starts arriving as the invitation is almost gone: no empty wait in between.
    assert.equal(rewindState(steps, .3).dim, 0, 'The invitation reads alone first');
    const gone = rewindState(steps, .7);
    assert.ok(gone.invite < .05 && gone.dim > 0, 'The past arrives as the invitation fades');
    const veiled = rewindState(steps, 1.95);
    assert.ok(veiled.dim === 1 && veiled.rail > .9 && veiled.title === '', 'The past covers the page before the first title');
    const first = rewindState(steps, 2);
    assert.equal(first.title, p.past.microsoft.title);
    assert.ok(first.move === 0 && first.cards === 0, 'The first title takes the middle on its own');
    assert.equal(rewindState(steps, 2.999).move, 1, 'Then it settles into the rail');
    const second = steps.findIndex(step => step.kind === 'intro' && !step.first);
    const halfway = rewindState(steps, second + .45);
    assert.equal(halfway.title, p.past.before.title);
    assert.ok(halfway.move < .1 && halfway.titleIn === 1 && halfway.cards < .1);
    // Time runs backwards: visible cards only ever move down while scrolling down, arriving from above.
    let previous = -Infinity;
    for (let at = 1; at < steps.length; at += .01) {
        const state = rewindState(steps, at);
        if (state.cards < .05) continue;
        const offset = trackOffset(state.track, state.lift, p.projects.length, 100);
        assert.ok(offset >= previous - 1e-6, `The archive moved up at step ${at.toFixed(2)}`);
        previous = offset;
    }
    // A group's last card never pins: it keeps moving through its whole step and fades as it goes.
    for (const [at, step] of steps.entries()) {
        if (step.kind !== 'panel' || step.moves) continue;
        const [start, end] = [rewindState(steps, at + .05), rewindState(steps, at + .9)];
        assert.ok(end.track > start.track + .3 && end.cards < .2, `Project ${step.index + 1} must not hold its place`);
    }
    // The past clears while the stage is still pinned; the last step is empty, so what comes next scrolls up alone.
    const outro = rewindState(steps, steps.length - 1.2);
    assert.ok(outro.cards < .05 && outro.rail < .05 && outro.dim === 0, 'It clears and brightens before the stage lets go');
    const rest = rewindState(steps, steps.length - .99);
    assert.ok(rest.cards === 0 && rest.rail === 0 && rest.dim === 0);
});

// EXPERIMENT: the journey summary. Delete this test with the experiment (see src/scripts/journey-summary.ts).
test('the journey summary clubs the career by company and travels back before zooming into the newest', () => {
    const pixel = loadScript('../src/scripts/pixel.ts');
    const summary = loadScript('../src/scripts/journey-summary.ts', { './pixel': pixel });
    const { rewindSteps, rewindState } = loadScript('../src/scripts/story.ts', { './pixel': pixel, './journey-summary': summary, './story-return': { flyDotsHome: () => false } });
    const section = main(html).match(/<section\b[^>]*data-journey-summary[\s\S]*?<\/section>/)?.[0];
    assert.ok(section, 'The summary sits in the archive');
    const present = Number(attributes(section.match(/<section\b[^>]*>/)[0])['data-present']);
    const { start, lanes } = summary.journeyLanes(p.past.timeline, present);
    assert.deepEqual(Array.from(lanes, lane => lane.name), ['Microsoft', 'Rubico', 'Independent'], 'Clubbed by company, newest first');
    assert.equal(start, Math.min(...p.past.timeline.map(job => Number(job.period.match(/\d{4}/)[0]))));
    assert.equal(text(section), normalize([
        p.journeySummary.eyebrow, String(Math.floor(present)), String(Math.floor(present - start)), p.journeySummary.years,
        `${p.journeySummary.since} ${Math.floor(start)}`,
        ...lanes.flatMap(lane => [lane.name, ':', lane.periods.join(', ')]),
    ].join(' ')));
    // Two summary steps sit between the veil and the first group; the past covers the page throughout.
    const steps = rewindSteps(p.projects.map(item => item.collection), p.projects.map(item => p.past[item.collection].title), { summary: true });
    assert.deepEqual(Array.from(steps.slice(0, 5), step => step.kind), ['prelude', 'veil', 'summary', 'summary', 'intro']);
    assert.equal(rewindState(steps, 1.9).rail, 0, 'The rail waits for the summary');
    assert.ok(rewindState(steps, 1.6).journey > -.25, 'The summary fades in over the end of the veil');
    assert.ok(rewindState(steps, 2.5).journey > 0 && rewindState(steps, 2.5).dim === 1);
    // It holds on the present before the playhead travels back in time.
    assert.ok([-.05, .1, .2].every(j => summary.summaryState(j).head === 1), 'The present holds as you start scrolling');
    const travel = [.3, .45, .6].map(j => summary.summaryState(j).head);
    assert.ok(travel[0] > travel[1] && travel[1] > travel[2], 'The playhead travels back in time');
    // The first group's title is already waiting behind it, then it breaks into pixels to reveal it.
    const behind = rewindState(steps, 3.6);
    assert.ok(behind.title === p.past.microsoft.title && behind.titleIn === 1 && behind.move === 0);
    // Then the blue Microsoft mark widens across the stage, the year drifts onto the title, and it all dissolves.
    assert.ok(summary.summaryState(.6).zoom === 0 && summary.summaryState(.84).zoom === 1, 'The mark widens after the total');
    assert.ok(summary.summaryState(.7).dissolve === 0 && summary.summaryState(.8).dissolve > 0, 'It dissolves as the mark finishes widening');
    assert.ok(summary.summaryState(.7).travel === 0 && summary.summaryState(.92).travel === 1, 'The year drifts onto the title');
    assert.equal(summary.summaryState(.99).dissolve, 1);
    assert.equal(rewindState(steps, 4).titleIn, 1, 'The title does not drop in again');
    // "Present" is today: the build and the browser render the summary with the current date.
    assert.equal(Math.floor(summary.presentYear(new Date(2027, 0, 3))), 2027);
    assert.match(summary.summaryMarkup(p.past.timeline, summary.presentYear(new Date(2027, 0, 3)), p.journeySummary), /data-js-year>2027</);
});

test('the v1 cursor supports the story and every page transitions directly into its footer', () => {
    const cursor = main(html).match(/<section\b[^>]*data-passes[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(cursor, 'The homepage must retain the scroll-assembled cursor');
    assert.match(cursor, /class="passes-frame"/);
    assert.equal((cursor.match(/data-step="/g) ?? []).length, p.about.steps.length);
    assert.match(main(html), /<section id="about"[^>]*data-passes/, 'The cursor assembles through the about beats');
    assert.ok(main(html).indexOf('data-passes') < main(html).indexOf('data-rewind'));
    assert.match(cursor, /data-read-along/, 'The closing line is read word by word');
    assert.doesNotMatch(main(html), /data-pixel-flip\b/, 'The journey lines are editorial type, not a pixel flip');
    for (const page of pages) {
        assert.match(page.html, /data-pixel-transition\b[^>]*aria-hidden="true"[^>]*>\s*<canvas\b[\s\S]*?<\/canvas>\s*<\/div>\s*<footer\b[^>]*id="contact"/);
        assert.equal((page.html.match(/data-pixel-transition\b/g) ?? []).length, 1);
        if (page.era !== 'present') assert.doesNotMatch(main(page.html), /data-passes\b/);
    }
});

test('archive renders every work card and the full source-backed timeline', () => {
    const archive = pages.find(page => page.path === 'past/index.html');
    assert.equal(text(main(archive.html)), normalize([
        p.past.eyebrow, p.past.title, p.past.introduction, p.past.body,
        p.past.microsoft.title, '↓', p.past.before.title, '↓',
        ...['microsoft', 'before'].flatMap(collection => {
            const chapter = p.past[collection];
            return [chapter.title, chapter.description,
                ...p.projects.filter(project => project.collection === collection).flatMap(cardCopy)];
        }),
        p.past.journey, p.past.journeyIntro,
        ...p.past.timeline.flatMap(job => [job.period, job.company, job.role, job.description]),
    ].join(' ')));
});

test('future distinguishes independent questions from delivered product work', () => {
    const future = pages.find(page => page.path === 'future/index.html');
    assert.equal(text(main(future.html)), normalize(futureCopy().join(' ')));
    assert.match(text(main(future.html)), /Concepts, not client work/);
    const links = [...main(future.html).matchAll(/<a class="experiment-link" href="([^"]*)"/g)].map(([, href]) => href);
    assert.deepEqual(links, p.future.experiments.map(item => `${base}future/${item.slug}/`), 'Every concept opens its own page');
});

test('every concept page tells its whole story around interactive sketches with native controls', () => {
    for (const item of p.future.experiments) {
        const page = main(read(`future/${item.slug}/index.html`));
        const markup = text(page);
        const { concept } = item;
        const sketches = [concept.illustration, ...(concept.secondary ? [concept.secondary] : [])];
        const values = [
            item.number, p.future.status, item.title.replace(/\.$/, ''), item.question, concept.summary,
            p.labels.problem, concept.problem, ...concept.pressures.flatMap(topic => [topic.title, topic.body]),
            p.labels.ambition, concept.ambition, concept.purpose,
            p.labels.ideas, ...concept.ideas.flatMap(topic => [topic.title, topic.body]),
            p.labels.open, ...concept.questions, item.principle,
            p.labels.sketch, ...sketches.map(sketch => sketch.caption),
        ];
        if (concept.practice) {
            const { practice } = concept;
            values.push(p.labels.practice, practice.intro,
                ...(practice.cases ?? []).flatMap(item => [item.title, item.body, ...item.devices.map(device => device.label)]),
                ...(practice.examples ?? []).flatMap(item => [item.title, item.verb, ...item.chrome, ...item.live.split(/[{}]/).map(part => part.trim()).filter(Boolean), ...item.emerges, item.hint, practice.reach]));
            if (practice.examples) {
                // Each example switches between chrome and NoDesign with a native radio pair.
                assert.equal([...page.matchAll(/name="ndx-\d+" value="nodesign" checked/g)].length, practice.examples.length);
            }
        }
        for (const value of values) assert.ok(markup.includes(normalize(value)), `${item.slug}: missing ${value}`);
        const labels = [...page.matchAll(/<div\b[^>]*class="sketch-stage[^"]*"[^>]*>/g)].map(([tag]) => attributes(tag)['aria-label']);
        assert.deepEqual(labels, sketches.map(sketch => sketch.label), `${item.slug}: one stage per sketch`);
        assert.doesNotMatch(page, /\/work\//, `${item.slug}: concepts stay apart from client and employer work`);
        assert.doesNotMatch(page, /class="time-art/, `${item.slug}: one explainer`);
        for (const sketch of sketches) {
            if (sketch.type === 'desk') {
                assert.equal([...page.matchAll(/name="desk-place"/g)].length, sketch.places.length);
                assert.equal([...page.matchAll(/class="dk-object"[^>]*disabled/g)].length, sketch.objects.length, 'Picking up needs the script');
            } else if (sketch.type === 'fabric') {
                assert.equal([...page.matchAll(/name="fabric-moment"/g)].length, sketch.scenarios.length, 'Moments work without scripts');
                assert.equal([...page.matchAll(/name="fabric-device" value="\d" checked disabled/g)].length, sketch.devices.length);
                assert.equal([...page.matchAll(/name="fabric-mode" value="\w+"[^>]*disabled/g)].length, 2, 'Composing needs the script');
                for (const scenario of sketch.scenarios) {
                    for (const role of scenario.roles) assert.ok(markup.includes(role.title), `${item.slug}: missing ${role.title}`);
                }
            } else {
                // Phased sketches step through native radios with one description per phase, so they work without scripts.
                const radios = [...page.matchAll(new RegExp(`<input\\b[^>]*name="${sketch.type}-phase"[^>]*>`, 'g'))];
                assert.deepEqual(radios.map(([tag]) => tag.match(/data-p="(\d)"/)[1]), ['0', '1', '2']);
                assert.match(radios[0][0], /\bchecked\b/);
                for (const phase of sketch.phases) {
                    for (const value of [phase.label, phase.title, phase.body]) assert.ok(markup.includes(normalize(value)), `${item.slug}: missing ${value}`);
                }
                if (sketch.type === 'nodesign') {
                    assert.equal([...page.matchAll(/name="nodesign-departure"/g)].length, sketch.options.length);
                    assert.match(page, /data-book disabled/, 'Booking needs the script that guards the threshold');
                }
            }
        }
    }
});

test('Microsoft and earlier work are distinct chapters, never mixed with independent concepts', () => {
    const archive = read('past/index.html');
    for (const [collection, id] of [['microsoft', 'microsoft'], ['before', 'before-microsoft']]) {
        const chapter = archive.match(new RegExp(`<section\\b[^>]*id="${id}"[^>]*>([\\s\\S]*?)<\\/section>`))?.[1];
        assert.ok(chapter, `Missing ${collection} chapter`);
        const slugs = [...chapter.matchAll(/href="[^"]*\/work\/([^/]+)\//g)].map(([, slug]) => slug);
        assert.deepEqual(slugs, p.projects.filter(project => project.collection === collection).map(project => project.slug));
    }
    const future = read('future/index.html');
    assert.doesNotMatch(main(future), /\/work\//, 'Future is concepts, not the client/employer archive');
});

test('concept rationale and career history are readable without opening disclosures', () => {
    for (const route of ['future/index.html', 'past/index.html']) {
        assert.doesNotMatch(main(read(route)), /<details\b/);
    }
});

test('every work detail contains its source-backed story, or an explicit placeholder notice', () => {
    for (const project of p.projects) {
        const page = pages.find(page => page.path === `work/${project.slug}/index.html`);
        const markup = text(main(page.html));
        const values = [
            project.name, project.title, project.category, project.role, project.period, project.status,
            project.summary, project.context,
        ];
        if (project.stage === 'placeholder') {
            values.push(p.labels.placeholder);
            assert.doesNotMatch(main(page.html), /class="evidence"/, `${project.slug}: placeholders make no evidence claim`);
        } else {
            values.push(project.contribution, project.outcome, project.evidence,
                ...project.story.flatMap(moment => [moment.date, moment.title, moment.body].filter(Boolean)),
                ...(project.metrics ?? []).flatMap(metric => [metric.value, metric.label]),
                ...(project.learnings ?? []).flatMap(step => [step.title, step.body]));
            if (project.team) values.push(project.team);
            if (project.question) values.push(p.labels.question, project.question);
            if (project.challenge) values.push(p.labels.business, p.labels.people, p.labels.opportunity, ...Object.values(project.challenge));
            for (const [label, items] of [[p.labels.skills, project.skills], [p.labels.tools, project.tools]]) {
                if (items) values.push(label, ...items);
            }
            for (const moment of project.story) {
                if (moment.stat) values.push(moment.stat.value, moment.stat.label);
                if (moment.quote) values.push(moment.quote.text, moment.quote.source);
            }
            // A system map replaces the generic illustration and renders every part as readable text.
            if (project.system) {
                values.push(project.system.caption, ...[project.system.centre, ...project.system.parts].flatMap(part => [part.label, part.title, part.body]));
                assert.equal((page.html.match(/class="system-part"/g) ?? []).length, project.system.parts.length, `${project.slug}: system parts`);
                assert.doesNotMatch(page.html, /class="time-art/, `${project.slug}: one explainer`);
            } else {
                assert.doesNotMatch(page.html, /class="system-map"/);
            }
            // The spatial canvas lists every working group as readable controls, inert until scripted.
            if (project.canvas) {
                values.push(project.canvas.caption, project.canvas.hint, project.canvas.overview,
                    ...project.canvas.groups.flatMap(group => [group.name, group.note]));
                const controls = [...page.html.matchAll(/<button\b[^>]*data-canvas-focus[^>]*>/g)].map(([tag]) => tag);
                assert.equal(controls.length, project.canvas.groups.length, `${project.slug}: one control per working group`);
                assert.ok(controls.every(control => /\sdisabled[\s>]/.test(control)), `${project.slug}: canvas controls wait for the script`);
                assert.equal(attributes(page.html.match(/<div\b[^>]*data-canvas-stage[^>]*>/)[0])['aria-label'], project.canvas.label);
                assert.doesNotMatch(page.html, /class="time-art|class="system-map"/, `${project.slug}: one explainer`);
            } else {
                assert.doesNotMatch(page.html, /data-spatial-canvas/);
            }
            assert.doesNotMatch(markup, new RegExp(p.labels.placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
        }
        for (const value of values) assert.ok(markup.includes(normalize(value)), `${project.slug}: missing ${value}`);
        assert.match(page.html, /class="next-project"/);
    }
});

test('slide compositions sit inside their story moments, described once, and cannot be zoomed', async () => {
    const manifest = JSON.parse(readFileSync(new URL('../src/assets/work/compositions.json', import.meta.url), 'utf8'));
    for (const project of p.projects.filter(project => project.stage === 'case-study')) {
        const page = main(read(`work/${project.slug}/index.html`));
        const moments = page.split(/<li class="story-moment"/).slice(1);
        assert.equal(moments.length, project.story.length, `${project.slug}: one list item per story moment`);
        for (const [index, moment] of project.story.entries()) {
            const published = moment.visuals ?? [];
            assert.ok(text(moments[index]).includes(normalize(moment.title)), `${project.slug}: moments render in order`);
            const groups = [...moments[index].matchAll(/<div class="composition"[^>]*>([\s\S]*?)<\/div>/g)];
            assert.deepEqual(groups.map(([tag]) => attributes(tag.match(/<div\b[^>]*>/)[0])['aria-label']),
                published.map(visual => visual.alt), `${project.slug}: compositions stay with "${moment.title}"`);
            for (const [position, [, inner]] of groups.entries()) {
                const items = manifest[published[position].composition].items;
                assert.equal((inner.match(/<img\b/g) ?? []).length, items.length, `${project.slug}: every slide piece is placed`);
            }
        }
        const images = [...page.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attributes(tag));
        assert.equal(images.length > 0, project.story.some(moment => (moment.visuals ?? []).length > 0), `${project.slug}: shows published slide visuals when it has them`);
        const sources = new Set();
        for (const image of images) {
            assert.equal(image.alt, '', `${project.slug}: pieces are described by their composition`);
            assert.ok(image.src.startsWith(base), `${project.slug}: ${image.src} ignores base`);
            assert.ok(!image.src.startsWith('http'), `${project.slug}: visuals must be self-hosted`);
            const metadata = await sharp(readFileSync(new URL(`../dist/${image.src.slice(base.length)}`, import.meta.url))).metadata();
            assert.equal(metadata.format, 'webp');
            assert.ok(metadata.width <= 1600, `${project.slug}: keep project visuals within 1600px`);
            sources.add(image.src);
        }
        assert.equal(sources.size, images.length, `${project.slug}: each piece appears once`);
        assert.doesNotMatch(page, /data-expand|data-loupe|<dialog\b|zoom-in/, `${project.slug}: visuals are not zoomable`);
    }
    const cards = [...main(html).matchAll(/<article class="work-card"[\s\S]*?<\/article>/g)].map(([card]) => card);
    for (const [index, project] of p.projects.entries()) {
        // A card shows a decorative image when it has a cover, or screenshots set into its card art.
        const cover = project.stage === 'case-study' && (project.cover || project.art);
        assert.equal(/<img\b[^>]*alt=""/.test(cards[index]), Boolean(cover), `${project.slug}: decorative images only when supplied`);
    }
});

test('every page has source-driven metadata, navigation, hiring contact, and theme controls', () => {
    for (const page of pages) {
        assert.equal(text(page.html.match(/<title>([\s\S]*?)<\/title>/)[1]), page.title);
        assert.equal([...main(page.html).matchAll(/<h1\b/g)].length, 1, page.path);
        const nav = page.html.match(/<nav\b[\s\S]*?<\/nav>/)[0];
        const menu = page.html.match(/<details\b[^>]*class="chapter-menu"[^>]*>/)?.[0];
        assert.ok(menu, 'Navigation must be available on demand');
        assert.doesNotMatch(menu, /\bopen\b/, 'Chapter navigation must start collapsed');
        assert.deepEqual([...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, tag, label]) => ({
            label: text(label), href: attributes(tag).href,
        })), p.navigation.map((link, index) => ({
            label: link.label,
            href: page.era === 'present' ? ['#present', '#past', '#future'][index] : `${base}${link.href}`,
        })));
        assert.equal((nav.match(/aria-current="page"/g) ?? []).length, 1);
        assert.ok(nav.includes(`href="${page.era === 'present' ? '#present' : `${base}${page.era}/`}" aria-current="page"`));
        // The primary action is always one step away: the header's booking link leads to the footer's booking call.
        const book = page.html.match(/<a\b[^>]*class="header-book[^"]*"[^>]*>([\s\S]*?)<\/a>/);
        assert.ok(book, `${page.path} must offer booking in the header`);
        assert.equal(attributes(book[0]).href, '#contact');
        assert.equal(text(book[1]), p.labels.talk);
        const button = attributes(page.html.match(/<button\b[^>]*data-theme-toggle[^>]*>/)[0]);
        assert.equal(button.type, 'button');
        assert.equal(button['aria-label'], content.theme.label);
        assert.equal(button['data-dark-hint'], content.theme.darkHint);
        assert.equal(button['data-light-hint'], content.theme.lightHint);
        const footer = page.html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
        assert.equal(text(footer), normalize([
            p.contact.eyebrow, p.contact.title, p.contact.body, p.contact.topicsHeading,
            ...p.contact.topics.flatMap((topic, index) => [String(index + 1).padStart(2, '0'), topic.title, topic.body]),
            p.contact.scope, p.contact.bookingNote,
            content.contact.cta.label, '↗', content.contact.linkedin.label, '↗',
            p.contact.footer, content.brand.name, '↑',
        ].join(' ')));
    }
});

test('internal links resolve to built routes or existing anchors under the deployment base', () => {
    for (const page of pages) {
        for (const [, value] of page.html.matchAll(/<a\b[^>]*href="([^"]*)"/g)) {
            const href = decode(value);
            if (href.startsWith('https://')) continue;
            const [path, anchor] = href.split('#');
            assert.ok(!path || path.startsWith(base), `${page.path}: ${href} ignores base`);
            const target = path ? `${path.slice(base.length)}${path.endsWith('/') ? 'index.html' : ''}` : page.path;
            assert.ok(existsSync(new URL(`../dist/${target}`, import.meta.url)), `${page.path}: missing ${href}`);
            if (anchor) assert.ok(read(target).includes(`id="${anchor}"`), `${page.path}: missing anchor ${href}`);
        }
    }
});

// Hashes of unconfirmed internal codenames and a private phone fragment, so this public test does not publish them.
const blockedTerms = new Set(["d64d7197dff23532","c7f623bf946e4657","56bd0c039e278eba","900816d53a4282ad"]);

test('internal codenames and private contact details cannot leak into the production build, and recordings are cleared ones', () => {
    for (const page of pages) {
        assert.doesNotMatch(page.html, /review-media\/|local-work\/|mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
        assert.doesNotMatch(text(page.html), /\+91/, `${page.path}: private contact detail`);
        const tokens = text(page.html).toLowerCase().match(/[a-z]+|\d{5,}/g) ?? [];
        const leaked = tokens.filter(token => blockedTerms.has(createHash('sha256').update(token).digest('hex').slice(0, 16)));
        assert.deepEqual(leaked, [], `${page.path}: unpublished codename or contact detail`);
    }
    const files = readdirSync(new URL('../dist/', import.meta.url), { recursive: true });
    // Only the cleared recordings named in CONTENT.md ship, each with its poster; no documents.
    const media = files.filter(file => /\.(mp4|mov|pdf)$/i.test(file)).sort();
    const videos = p.projects.flatMap(project => project.video ? [`media/${project.video}.mp4`] : []).sort();
    assert.deepEqual(media, videos);
    for (const video of videos) assert.ok(files.includes(video.replace(/\.mp4$/, '.jpg')), `${video}: missing poster`);
});

test('browser and home-screen icon links resolve to real raster assets under the deployment base', async () => {
    const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
    const asset = href => {
        assert.ok(href.startsWith(base), `${href} must use the deployment base`);
        return readFileSync(new URL(`../dist/${href.slice(base.length)}`, import.meta.url));
    };
    const icoLink = links.find(link => link.rel === 'icon' && link.type === 'image/x-icon');
    assert.ok(icoLink, 'Legacy browsers need an ICO fallback');
    const ico = asset(icoLink.href);
    assert.equal(ico.readUInt16LE(0), 0);
    assert.equal(ico.readUInt16LE(2), 1);
    const frames = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
        const offset = 6 + index * 16;
        const width = ico[offset] || 256;
        assert.equal(ico[offset + 1] || 256, width);
        assert.ok(ico.readUInt32LE(offset + 12) + ico.readUInt32LE(offset + 8) <= ico.length);
        return `${width}x${width}`;
    });
    assert.deepEqual(frames, ['16x16', '32x32', '48x48']);
    assert.equal(icoLink.sizes, frames.join(' '));
    for (const [rel, size] of [['icon', 16], ['icon', 32], ['apple-touch-icon', 180]]) {
        const link = links.find(link => link.rel === rel && link.sizes === `${size}x${size}`);
        assert.ok(link, `Missing ${rel} at ${size}px`);
        const metadata = await sharp(asset(link.href)).metadata();
        assert.equal(metadata.format, 'png');
        assert.equal(metadata.width, size);
        assert.equal(metadata.height, size);
        if (rel === 'apple-touch-icon') assert.equal(metadata.hasAlpha, false);
    }
    const manifestLink = links.find(link => link.rel === 'manifest');
    const manifest = JSON.parse(asset(manifestLink.href));
    assert.equal(manifest.name, content.meta.title);
    assert.equal(manifest.short_name, content.brand.name);
    assert.equal(manifest.start_url, base);
    assert.equal(manifest.scope, base);
    assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192', '512x512']);
    for (const icon of manifest.icons) {
        const metadata = await sharp(asset(icon.src)).metadata();
        assert.equal(icon.type, 'image/png');
        assert.equal(metadata.format, 'png');
        assert.equal(`${metadata.width}x${metadata.height}`, icon.sizes);
        assert.equal(metadata.hasAlpha, false);
    }
});

test('read-along statements keep their word spacing when split into spans', () => {
    const statements = [p.story.pivotBody, p.future.introduction, ...p.future.experiments.map(item => item.question),
        ...p.projects.flatMap(project => project.question ?? [])];
    const rendered = pages.flatMap(page => [...page.html.matchAll(/<(p|blockquote)\b[^>]*data-read-along[^>]*>([\s\S]*?)<\/\1>/g)]
        .map(([, , inner]) => normalize(decode(inner.replace(/<[^>]*>/g, '')))));
    for (const statement of statements) assert.ok(rendered.includes(normalize(statement)), `Read-along lost spacing: ${statement}`);
});

test('composition edges dissolve gently through a narrow band of pixels, only for multi-image groups', () => {
    const { pixelEdgeRects, EDGE_BAND, EDGE_FLOOR } = loadScript('../src/scripts/pixel-edge.ts');
    const [width, height, cell] = [1000, 360, 4.4];
    const plain = value => JSON.parse(JSON.stringify(value));
    const { cols, rows, band, rects } = plain(pixelEdgeRects(width, height, cell, 7));
    assert.equal(band, EDGE_BAND, 'Large frames use the full band');
    assert.ok(rects.every(([x, y, w, h]) => x >= -1e-6 && y >= -1e-6 && w > 0 && h > 0 && x + w <= width + 1e-6 && y + h <= height + 1e-6));
    const kept = new Set();
    for (const [x, y, w] of rects) for (let c = Math.round(x / cell); c < Math.round((x + w) / cell); c++) kept.add(`${c},${Math.round(y / cell)}`);
    for (let row = band; row < rows - band; row++) {
        for (let col = band; col < cols - band; col++) assert.ok(kept.has(`${col},${row}`), 'The interior stays solid');
    }
    const density = Array.from({ length: band }, (_, ring) => {
        let total = 0, on = 0;
        for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
            if (Math.min(col, row, cols - 1 - col, rows - 1 - row) !== ring) continue;
            total++; if (kept.has(`${col},${row}`)) on++;
        }
        return on / total;
    });
    assert.ok(density[0] > EDGE_FLOOR - .1 && density[0] < EDGE_FLOOR + .25, 'The outermost cells thin out gently, not vanish');
    for (let ring = 1; ring < band; ring++) assert.ok(density[ring] > density[ring - 1], 'Density ramps up towards the image');
    assert.ok(density[band - 1] > .9, 'The inner edge of the band is nearly solid');
    assert.deepEqual(plain(pixelEdgeRects(width, height, cell, 7).rects), rects, 'The pattern is stable for a frame');
    assert.deepEqual(plain(pixelEdgeRects(20, 20, cell, 1).rects), [[0, 0, 20, 20]], 'Tiny frames stay whole');
    const manifest = JSON.parse(readFileSync(new URL('../src/assets/work/compositions.json', import.meta.url), 'utf8'));
    for (const project of p.projects.filter(project => project.stage === 'case-study')) {
        const frames = [...main(read(`work/${project.slug}/index.html`)).matchAll(/<div class="composition-frame"([^>]*)>/g)].map(([, attrs]) => attrs.includes('data-pixel-edge'));
        const expected = project.story.flatMap(moment => moment.visuals ?? []).map(visual => manifest[visual.composition].items.length > 1);
        assert.deepEqual(frames, expected, `${project.slug}: only multi-image groups dissolve`);
    }
});
