import { z } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { frontmatter } from '../docs/CONTENT.md';
import compositionData from './assets/work/compositions.json';
import { PIXEL_CHARACTERS } from './scripts/pixel';

// Project visuals live in src/assets/work/<project>/<name>.webp and are referenced as "<project>/<name>".
const workImageFiles = import.meta.glob<ImageMetadata>('./assets/work/*/*.webp', { eager: true, import: 'default' });
export const workImages: Record<string, ImageMetadata> = Object.fromEntries(Object.entries(workImageFiles)
    .map(([path, image]) => [path.replace(/^\.\/assets\/work\//, '').replace(/\.webp$/, ''), image]));

const text = z.string().trim().min(1);
const anchor = z.object({
    label: text,
    href: z.enum(['#help', '#work', '#contact']),
}).strict();
const topic = z.object({ title: text, body: text }).strict();
const pillar = z.object({ label: text, body: text }).strict();
const externalLink = z.object({
    label: text, href: z.string().url().startsWith('https://'),
}).strict();
const workImage = text.refine(key => key in workImages, key => ({
    message: `Missing project image src/assets/work/${key}.webp`,
}));
// Slide-faithful arrangements exported from the Figma portfolio, in slide pixels.
const size = z.number().positive();
export const compositions = z.record(z.string(), z.object({
    width: size, height: size,
    items: z.array(z.object({
        image: workImage, x: z.number(), y: z.number(), w: size, h: size,
        depth: z.number().min(0).max(1), shadow: z.boolean(), radius: z.number().min(0),
    }).strict()).min(1),
}).strict()).parse(compositionData);
const visual = z.object({ composition: text, alt: text }).strict()
    .refine(item => item.composition in compositions, item => ({
        message: `Missing composition ${item.composition} in src/assets/work/compositions.json`,
    }));
const projectBase = {
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    number: text, name: text, title: text, category: text, role: text, period: text,
    status: text, summary: text,
    collection: z.enum(['microsoft', 'before']),
    kind: z.enum(['spatial', 'intent', 'archive', 'making']),
    context: text,
    video: z.enum(['spatial-desktop', 'ai-workflow']).optional(),
    videoAlt: text.optional(),
    videoIntro: text.optional(),
};
// A case study reads as one chronological story; visuals belong to the moment they illustrate.
const quote = z.object({ text, source: text }).strict();
// A specification cut into readable parts, grouped like the spec's own chapters. A part is one image, or a row of
// images at one height with a label each (such as a page at several breakpoints), with optional notes as text.
const specNote = z.object({ marker: text, title: text, body: text }).strict();
const specPart = z.object({
    title: text, images: z.array(workImage).min(1).max(4), labels: z.array(text).optional(), alt: text,
    notes: z.array(specNote).min(1).max(4).optional(),
}).strict()
    .refine(part => !part.labels || part.labels.length === part.images.length, { message: 'A spec part needs one label per image.' });
const specSheet = z.object({
    label: text, caption: text,
    sections: z.array(z.object({ title: text, note: text, parts: z.array(specPart).min(1).max(6) }).strict()).min(2).max(5),
}).strict();
const reachScene = z.object({ name: text, span: text, note: text }).strict();
const storyMoment = z.object({
    // part: a group heading opening a part of the story, with a one-line intro; **phrase** in a body marks a key phrase.
    part: z.object({ title: text, note: text }).strict().optional(), date: text.optional(), title: text, body: text,
    stat: z.object({ value: text, label: text }).strict().optional(),
    quote: quote.optional(),
    visuals: z.array(visual).min(1).max(3).optional(),
    // A static, top-down explainer of reach: how much of two monitors, an ultrawide, and a canvas sits straight ahead.
    reach: z.object({
        alt: text, caption: text, you: text, front: text, turn: text, slide: text,
        scenes: z.tuple([reachScene, reachScene, reachScene]),
    }).strict().optional(),
    spec: specSheet.optional(),
    // A static explainer of the canvas seen beyond the monitor, through a phone or a headset.
    beyond: z.object({ alt: text, before: text, after: text, phone: text, headset: text }).strict().optional(),
}).strict();
// A holistic explainer: one role at the centre, three parts above it and three below.
const systemPart = z.object({ label: text, title: text, body: text }).strict();
const systemMap = z.object({ caption: text, centre: systemPart, parts: z.array(systemPart).length(6) }).strict();
// An interactive spatial canvas: five working groups of windows, panned and zoomed through one viewport.
const canvasWindow = z.object({
    title: text, kind: z.enum(['code', 'terminal', 'browser', 'chat', 'document', 'slides', 'sheet']),
}).strict();
const spatialCanvas = z.object({
    caption: text, label: text, hint: text, overview: text,
    groups: z.array(z.object({ name: text, note: text, windows: z.array(canvasWindow).min(2).max(3) }).strict()).length(5),
}).strict();
const caseStudy = z.object({
    ...projectBase,
    stage: z.literal('case-study'),
    team: text.optional(),
    question: text.optional(),
    challenge: z.object({ business: text, people: text, opportunity: text }).strict().optional(),
    skills: z.array(text).min(1).optional(),
    tools: z.array(text).min(1).optional(),
    contribution: text, story: z.array(storyMoment).min(1),
    outcome: text,
    metrics: z.array(z.object({ value: text, label: text }).strict()).optional(),
    learnings: z.array(topic).optional(),
    cover: workImage.optional(),
    // Card art: a vector scene with one or two screenshots set into it.
    art: z.object({
        kind: z.enum(['canvas', 'home', 'usage', 'terminal']),
        images: z.array(workImage).min(1).max(2),
    }).strict().optional(),
    system: systemMap.optional(),
    canvas: spatialCanvas.optional(),
}).strict();
const storyVisuals = (story: z.infer<typeof storyMoment>[]) => story.flatMap(moment => moment.visuals ?? []).map(visual => visual.composition);
const placeholderProject = z.object({ ...projectBase, stage: z.literal('placeholder') }).strict();

// Future concepts: each has its own page with an interactive sketch. Sketch copy lives here too.
const phase = z.object({ label: text, title: text, body: text }).strict();
const sketchBase = { label: text, caption: text };
const phased = { ...sketchBase, legend: text, phases: z.tuple([phase, phase, phase]) };
const sketchDevice = z.object({ name: text, apps: z.array(text).min(1).max(4) }).strict();
const multitaskingSketch = z.object({
    type: z.literal('multitasking'), ...phased, choices: text,
    // Laptop, phone, headset, and voice, in that order.
    devices: z.tuple([sketchDevice, sketchDevice, sketchDevice, sketchDevice]),
    groups: z.tuple([text, text, text]),
    notifications: z.array(text).min(2).max(6),
    open: text, dismiss: text, switch: text, background: text,
    tasks: z.array(z.object({ name: text, state: text }).strict()).length(3),
    summary: text, action: text, result: text, voice: text, room: text,
}).strict();
const nodesignSketch = z.object({
    type: z.literal('nodesign'), ...phased, boxes: text,
    brief: z.array(text).min(3).max(6),
    fields: z.array(text).min(2).max(5), search: text, filters: text, filterOptions: z.array(text).min(2).max(6),
    select: text, deal: text, departure: text, duration: text, note: text, currency: text,
    options: z.array(z.object({ depart: text, arrive: text, total: z.number().int().positive() }).strict()).min(2).max(5),
    place: text, total: text, book: text, confirm: text, hold: text, cancel: text,
    booked: text.refine(value => value.includes('{time}') && value.includes('{total}'), 'The booked sentence needs {time} and {total}.'),
    again: text, verbs: z.array(text).length(5),
}).strict();
const template = (...keys: string[]) => text.refine(value => keys.every(key => value.includes(`{${key}}`)), `Use ${keys.map(key => `{${key}}`).join(' and ')}.`);
const deskPlace = z.object({ name: text, device: text }).strict();
const deskSketch = z.object({
    type: z.literal('desk'), ...sketchBase,
    desk: text, away: text, objects: z.tuple([text, text, text]), where: text,
    places: z.tuple([deskPlace, deskPlace, deskPlace]),
    pick: text, work: text, back: text, spot: text, hand: text, ready: text,
    picked: template('object', 'device'), moved: template('object', 'device'), worked: template('object', 'device'), returned: template('object'),
}).strict();
const role = z.object({ title: text, detail: text }).strict();
const fabricSketch = z.object({
    type: z.literal('fabric'), ...sketchBase,
    moment: text, mode: text, handoff: text, compose: text, presence: text,
    // Laptop, tablet, phone, and watch, in that order; every scenario gives each of them a part.
    devices: z.tuple([text, text, text, text]),
    internet: text, local: text, offline: text, away: text, idle: text, working: text,
    scenarios: z.array(z.object({ name: text, roles: z.tuple([role, role, role, role]) }).strict()).min(2).max(4),
    composeStatus: template('count'), handoffStatus: template('device'), alone: template('device'),
    left: template('device', 'target'), joined: template('device'),
}).strict();
const sketch = z.union([deskSketch, multitaskingSketch, nodesignSketch, fabricSketch]);
// Everyday cases, each drawn as a row of devices, or NoDesign examples that switch between chrome and verbs.
const vignetteDevice = z.object({
    kind: z.enum(['laptop', 'tablet', 'phone', 'watch', 'headset', 'speaker', 'display']), label: text,
}).strict();
const practiceCase = z.object({ title: text, body: text, devices: z.array(vignetteDevice).min(1).max(4) }).strict();
const practiceExample = z.object({
    title: text, verb: text, kind: z.enum(['refine', 'compare', 'branch', 'focus', 'commit']), chrome: z.array(text).min(3).max(6),
    live: text.refine(value => /^[^{}]*\{[^{}]+\}[^{}]*$/.test(value), 'Mark exactly one live phrase with {braces}.'),
    // What emerges just in time when you reach for the live phrase.
    emerges: z.array(text).min(1).max(3),
    hint: text,
}).strict();
const practice = z.object({
    intro: text, before: text.optional(), after: text.optional(), reach: text.optional(),
    cases: z.array(practiceCase).min(2).max(5).optional(),
    examples: z.array(practiceExample).min(2).max(6).optional(),
}).strict().refine(value => Boolean(value.cases) !== Boolean(value.examples), {
    message: 'Practice shows either cases or examples.',
}).refine(value => !value.examples || Boolean(value.before && value.after && value.reach), {
    message: 'Examples need before, after, and reach labels.',
});
// Phrases drawn in pixels: uppercase lines in the wordmark's glyphs, spelling the sentence they stand for.
const pixelLines = z.array(z.string().min(1).refine(line => [...line].every(char => PIXEL_CHARACTERS.has(char)), {
    message: 'Pixel lines use the wordmark glyphs only (uppercase letters, spaces, and . , \' ! ?).',
})).min(1).max(4);
const letters = (value: string) => value.toUpperCase().replace(/[^A-Z]/g, '');
const spells = (lines: string[], sentence: string) => letters(lines.join(' ')) === letters(sentence);
const aboutBook = z.object({ title: text, author: text }).strict();
const aboutInterest = z.object({
    kind: z.enum(['keyboard', 'mouse', 'notebook', 'books', 'cats']),
    title: text, body: text, books: z.array(aboutBook).length(3).optional(),
}).strict().refine(item => (item.kind === 'books') === Boolean(item.books), { message: 'Only the books interest lists books.' });
const aboutStep = z.object({
    word: z.string().regex(/^[A-Za-z]+$/), label: text, statement: text, body: text,
    interests: z.array(aboutInterest).max(2),
}).strict();
const concept = z.object({
    summary: text, problem: text,
    pressures: z.tuple([topic, topic, topic]),
    ambition: text, purpose: text,
    practice: practice.optional(),
    ideas: z.array(topic).min(3).max(6),
    questions: z.array(text).min(2).max(5),
    illustration: sketch,
    secondary: sketch.optional(),
}).strict();

const schema = z.object({
    portfolio: z.object({
        story: z.object({
            past: text, pastNote: text, futureShortcut: text, workShortcut: text,
            history: text, previous: text, next: text, position: text,
            pivotLabel: text, pivotTitle: text, pivotBody: text, futurePrompt: text,
        }).strict(),
        motion: z.object({
            opening: text, escapeHint: text, replay: text,
        }).strict(),
        navigation: z.tuple([
            z.object({ label: text, href: z.literal('') }).strict(),
            z.object({ label: text, href: z.literal('past/') }).strict(),
            z.object({ label: text, href: z.literal('future/') }).strict(),
        ]),
        labels: z.object({
            skip: text, navigation: text, talk: text, selected: text, allWork: text,
            backStory: text, backHistory: text, projectNav: text, read: text, context: text, contribution: text, approach: text,
            outcome: text, next: text, media: text, mediaFallback: text,
            player: z.object({ play: text, replay: text, sound: text, pause: text, resume: text, mute: text, unmute: text, fullscreen: text, seek: text }).strict(),
            diagram: text, pause: text, play: text,
            chapters: text, choose: text, thinking: text,
            role: text, period: text, team: text, impact: text,
            learnings: text, placeholder: text, draft: text,
            question: text, business: text, people: text, opportunity: text,
            skills: text, tools: text, figure: text,
            explore: text, backFuture: text, problem: text, ambition: text, practice: text, ideas: text, open: text, sketch: text,
        }).strict(),
        about: z.object({
            title: text, flip: pixelLines, eyebrow: text, intro: text, note: text, desk: text,
            // Coffee, design, engineering, words, and people: the cursor's five beats, in order.
            steps: z.array(aboutStep).length(5),
        }).strict().refine(value => spells(value.flip, value.title), { message: 'The about flip must spell its title.' }),
        journey: z.object({ from: text, title: text }).strict(),
        // EXPERIMENT: the journey summary (see src/scripts/journey-summary.ts). Optional, so deleting it removes it.
        journeySummary: z.object({ eyebrow: text, years: text, since: text }).strict().optional(),
        home: z.object({
            eyebrow: text, firstLine: text, lastLine: text, introduction: text, scrollCue: text,
            portraitAlt: text,
            body: text, note: text, workIntro: text, illustration: text, coordinate: text,
            past: z.object({ label: text, title: text, description: text, action: text }).strict(),
            future: z.object({ label: text, title: text, description: text, action: text }).strict(),
        }).strict(),
        past: z.object({
            metaTitle: text, eyebrow: text, title: text, introduction: text, body: text,
            journey: text, journeyIntro: text,
            microsoft: z.object({ title: text, description: text }).strict(),
            before: z.object({ title: text, description: text }).strict(),
            timeline: z.array(z.object({
                period: text, company: text, role: text, description: text,
            }).strict()).min(1),
        }).strict(),
        future: z.object({
            metaTitle: text, eyebrow: text, title: text, introduction: text, body: text,
            status: text, illustration: text,
            experiments: z.array(z.object({
                number: text, slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
                title: text, question: text, body: text, principle: text,
                kind: z.enum(['spatial', 'intent', 'making']),
                draft: z.boolean(),
                concept,
            }).strict()).min(1).refine(items => new Set(items.map(item => item.slug)).size === items.length, {
                message: 'Concept slugs must be unique.',
            }),
        }).strict(),
        contact: z.object({
            eyebrow: text, title: text, body: text, note: text, footer: text,
            // The ways to start a conversation: a role, an AI product, a workflow.
            topicsHeading: text, topics: z.tuple([topic, topic, topic]), scope: text, bookingNote: text,
        }).strict(),
        projects: z.array(z.discriminatedUnion('stage', [caseStudy, placeholderProject])
            .refine(project => Boolean(project.video) === Boolean(project.videoAlt), {
                message: 'A recording and its accessible description must be provided together.',
            }).refine(project => !project.videoIntro || Boolean(project.video), {
                message: 'A recording introduction needs a recording.',
            }).refine(project => project.stage !== 'case-study' || !(project.system && project.canvas), {
                message: 'A case study has one explainer: a system map or a spatial canvas.',
            }).refine(project => project.stage !== 'case-study'
                || new Set(storyVisuals(project.story)).size === storyVisuals(project.story).length, {
                message: 'Each composition belongs to one story moment.',
            })).min(1).refine(projects => new Set(projects.map(project => project.slug)).size === projects.length, {
            message: 'Project slugs must be unique.',
        }),
    }).strict(),
    meta: z.object({ title: text, description: text }).strict(),
    brand: z.object({ name: text, topLabel: text }).strict(),
    navigation: z.tuple([anchor, anchor, anchor]),
    accessibility: z.object({
        navigation: text, introduction: text, proof: text, profiles: text,
    }).strict(),
    theme: z.object({ label: text, darkHint: text, lightHint: text }).strict(),
    hero: z.object({
        heading: text, eyebrow: text, lead: text, body: text,
        primary: anchor, secondary: anchor, note: text,
    }).strict(),
    proof: z.array(z.object({
        name: text, role: text, note: text,
        mark: z.literal('microsoft').optional(),
        recentLabel: text.optional(),
    }).strict()).min(1),
    help: z.object({
        heading: text,
        intro: text,
        offers: z.array(z.object({
            label: text, title: text, body: text, areas: z.array(text).min(1),
        }).strict()).min(1),
    }).strict(),
    method: z.object({
        heading: text,
        intro: text,
        pillars: z.tuple([pillar, pillar, pillar]),
        steps: z.tuple([topic, topic, topic, topic]),
    }).strict(),
    conversationPrompt: z.object({ heading: text, body: text, note: text }).strict(),
    work: z.object({
        heading: text,
        intro: text,
        stats: z.array(z.object({
            value: text, label: text, detail: text,
        }).strict()).min(1),
        milestones: z.array(topic).min(1),
    }).strict(),
    about: z.object({
        heading: text,
        paragraphs: z.array(text).min(1),
        details: z.array(z.object({ label: text, title: text, note: text }).strict()).min(1),
    }).strict(),
    contact: z.object({
        eyebrow: text, heading: text, lead: text, topicsHeading: text,
        linkedin: externalLink,
        topics: z.array(topic).min(1),
        scope: text, booking: text, cta: externalLink, footer: text,
        profiles: z.array(externalLink).min(1),
    }).strict(),
}).strict();

export const content = schema.parse(frontmatter);
export type SiteContent = z.infer<typeof schema>;
