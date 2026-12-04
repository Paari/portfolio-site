import { z } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { frontmatter } from '../docs/CONTENT.md';
import compositionData from './assets/work/compositions.json';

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
// Local visuals are employer work awaiting publication clearance: they live in ignored .local/work and
// render only on the development server (see src/local-work.ts), so they are never validated here.
const visual = z.object({ composition: text, alt: text, local: z.literal(true).optional() }).strict()
    .refine(item => item.local || item.composition in compositions, item => ({
        message: `Missing composition ${item.composition} in src/assets/work/compositions.json`,
    }));
const projectBase = {
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    number: text, name: text, title: text, category: text, role: text, period: text,
    status: text, summary: text,
    collection: z.enum(['microsoft', 'before']),
    kind: z.enum(['spatial', 'intent', 'archive', 'making']),
    context: text,
    video: z.enum(['spatial-desktop', 'ai-prototyping', 'ai-workflow']).optional(),
    videoAlt: text.optional(),
    videoIntro: text.optional(),
};
// A case study reads as one chronological story; visuals belong to the moment they illustrate.
const quote = z.object({ text, source: text }).strict();
const storyMoment = z.object({
    date: text.optional(), title: text, body: text,
    stat: z.object({ value: text, label: text }).strict().optional(),
    quote: quote.optional(),
    visuals: z.array(visual).min(1).max(3).optional(),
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
    outcome: text, evidence: text,
    metrics: z.array(z.object({ value: text, label: text }).strict()).optional(),
    learnings: z.array(topic).optional(),
    cover: workImage.optional(),
    system: systemMap.optional(),
    canvas: spatialCanvas.optional(),
}).strict();
const storyVisuals = (story: z.infer<typeof storyMoment>[]) => story.flatMap(moment => moment.visuals ?? []).map(visual => visual.composition);
const placeholderProject = z.object({ ...projectBase, stage: z.literal('placeholder') }).strict();

const schema = z.object({
    portfolio: z.object({
        story: z.object({
            past: text, pastPrompt: text, pastNote: text, futureShortcut: text,
            history: text, previous: text, next: text, position: text,
            pivotLabel: text, pivotTitle: text, pivotBody: text, futurePrompt: text,
        }).strict(),
        motion: z.object({
            opening: text, escapeHint: text, replay: text, travelling: text, skipTravel: text,
        }).strict(),
        navigation: z.tuple([
            z.object({ label: text, href: z.literal('') }).strict(),
            z.object({ label: text, href: z.literal('past/') }).strict(),
            z.object({ label: text, href: z.literal('future/') }).strict(),
        ]),
        labels: z.object({
            skip: text, navigation: text, talk: text, selected: text, allWork: text,
            back: text, read: text, context: text, contribution: text, approach: text,
            outcome: text, evidence: text, next: text, media: text, mediaFallback: text,
            diagram: text, review: text, pause: text, play: text,
            chapters: text, choose: text, thinking: text,
            role: text, period: text, team: text, impact: text,
            learnings: text, placeholder: text, draft: text,
            question: text, business: text, people: text, opportunity: text,
            skills: text, tools: text, figure: text,
        }).strict(),
        home: z.object({
            eyebrow: text, firstLine: text, lastLine: text, introduction: text,
            portraitAlt: text,
            body: text, note: text, workIntro: text, illustration: text, coordinate: text,
            past: z.object({ label: text, title: text, description: text, action: text }).strict(),
            future: z.object({ label: text, title: text, description: text, action: text }).strict(),
        }).strict(),
        craft: z.object({
            heading: text,
            steps: z.tuple([topic, topic, topic, topic]),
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
                number: text, title: text, question: text, body: text, principle: text,
                kind: z.enum(['spatial', 'intent', 'making']),
                draft: z.boolean(),
            }).strict()).min(1),
        }).strict(),
        contact: z.object({
            eyebrow: text, title: text, body: text, note: text, bookingNote: text, footer: text,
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
