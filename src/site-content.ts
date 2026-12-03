import { z } from 'astro:content';
import { frontmatter } from '../docs/CONTENT.md';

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
            clients: z.object({ title: text, description: text }).strict(),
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
            }).strict()).min(1),
        }).strict(),
        contact: z.object({
            eyebrow: text, title: text, body: text, note: text, bookingNote: text, footer: text,
        }).strict(),
        projects: z.array(z.object({
            slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
            number: text, title: text, category: text, role: text, status: text, summary: text,
            collection: z.enum(['microsoft', 'client']),
            kind: z.enum(['spatial', 'intent', 'archive', 'making']),
            context: text, contribution: text, approach: z.array(topic).min(1),
            outcome: text, evidence: text,
            video: z.enum(['spatial-desktop', 'ai-prototyping']).optional(),
            videoAlt: text.optional(),
        }).strict().refine(project => Boolean(project.video) === Boolean(project.videoAlt), {
            message: 'A recording and its accessible description must be provided together.',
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
