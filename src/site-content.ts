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
