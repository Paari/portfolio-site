import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';

const document = readFileSync(new URL('../docs/CONTENT.md', import.meta.url), 'utf8');
const frontmatter = document.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
assert.ok(frontmatter, 'CONTENT.md must contain YAML frontmatter');
const content = parse(frontmatter[1]);
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const entities = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '\u2192', darr: '\u2193', nearr: '\u2197',
};
const decode = (value) => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|rarr|darr|nearr);/gi, (_, entity) => {
    if (entity.startsWith('#')) {
        return String.fromCodePoint(entity[1].toLowerCase() === 'x'
            ? Number.parseInt(entity.slice(2), 16)
            : Number.parseInt(entity.slice(1), 10));
    }
    return entities[entity.toLowerCase()];
});
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const text = (markup) => normalize(decode(markup.replace(/<[^>]*>/g, ' ')));
const page = html.match(/<header\b[\s\S]*?<\/main>/)?.[0];
assert.ok(page, 'Build the site before checking its content');

test('all rendered page copy matches the content document in order', () => {
    const { brand, navigation, hero, proof, help, method, conversationPrompt, work, about, contact } = content;
    const expected = [
        brand.name, ...navigation.map(link => link.label),
        hero.heading, hero.eyebrow, hero.lead, hero.body,
        hero.primary.label, '\u2192', hero.secondary.label, '\u2193', hero.note,
        ...proof.flatMap(row => [row.recentLabel, row.name, row.role, row.note].filter(Boolean)),
        help.heading, help.intro,
        ...help.offers.flatMap(offer => [offer.label, offer.title, offer.body, ...offer.areas]),
        method.heading, method.intro,
        ...method.pillars.flatMap(pillar => [pillar.label, pillar.body]),
        ...method.steps.flatMap(step => [step.title, step.body]),
        conversationPrompt.heading, conversationPrompt.body,
        contact.cta.label, '\u2192', conversationPrompt.note,
        work.heading, work.intro,
        ...work.stats.flatMap(stat => [stat.label, stat.value, stat.detail]),
        ...work.milestones.flatMap(milestone => [milestone.title, milestone.body]),
        about.heading, ...about.paragraphs,
        ...about.details.flatMap(detail => [detail.label, detail.title, detail.note]),
        contact.eyebrow, contact.heading, contact.lead,
        contact.topicsHeading,
        ...contact.topics.flatMap(topic => [topic.title, topic.body]),
        contact.scope, contact.booking, contact.cta.label, '\u2192',
        contact.linkedin.label, '\u2197', contact.footer,
        ...contact.profiles.map(profile => profile.label),
    ];
    const withoutFallback = page.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/g, '');
    assert.equal(text(withoutFallback), normalize(expected.join(' ')));
    assert.equal(text(page.match(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/)[1]), brand.name);
});

test('credibility is presented without identifying project names', () => {
    assert.doesNotMatch(text(page), /\b(?:e-hallpass|scrappi|ism)\b/i);
});

test('recent experience receives a distinct row treatment', () => {
    const proof = page.match(/<ul class="proof-list"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
    assert.ok(proof, 'The experience list must be rendered');
    const highlighted = [...proof.matchAll(/<li\b[^>]*class="[^"]*\bproof-recent\b[^"]*"[^>]*>([\s\S]*?)<\/li>/g)];
    const recent = content.proof.filter(row => row.recentLabel);
    assert.equal(highlighted.length, recent.length);
    assert.ok(highlighted.length > 0, 'Recent experience must be highlighted');
    assert.deepEqual(highlighted.map(([, markup]) => text(markup)),
        recent.map(row => normalize(`${row.recentLabel} ${row.name} ${row.role} ${row.note}`)));
});

test('a contextual calendar invitation sits immediately before the experience section', () => {
    const prompt = page.match(/<section\b[^>]*class="conversation-cta wrap"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(prompt, 'The mid-page conversation invitation must be rendered');
    assert.match(page.slice(page.indexOf(prompt) + prompt.length), /^\s*<section\b[^>]*id="work"/);
    const booking = prompt.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/);
    assert.ok(booking, 'The invitation must offer calendar booking');
    assert.ok(decode(booking[1]).includes(`href="${content.contact.cta.href}"`));
    assert.match(booking[1], /target="_blank"/);
    assert.match(booking[1], /rel="noopener noreferrer"/);
    assert.equal(text(booking[2]), `${content.contact.cta.label} \u2192`);
});

test('calendar booking is primary and LinkedIn is secondary in the same action group', () => {
    const actions = page.match(/<div class="contact-action"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(actions, 'The conversation section must have one action group');
    const links = [...actions.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, 2);
    for (const [index, link] of links.entries()) {
        const expected = index === 0 ? content.contact.cta : content.contact.linkedin;
        assert.ok(decode(link[1]).includes(`href="${expected.href}"`));
        assert.match(link[1], index === 0 ? /hero-btn--primary/ : /hero-btn--secondary/);
        assert.match(link[1], /target="_blank"/);
        assert.match(link[1], /rel="noopener noreferrer"/);
    }
});

test('the free-call flow exposes neither email contact nor payment copy', () => {
    assert.doesNotMatch(html, /mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    assert.doesNotMatch(text(page), /\b(?:paid|payment|fees?|pricing)\b/i);
    assert.match(text(page), /\bfree\b/i);
});

test('metadata and accessible labels come from the document', () => {
    const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
        .map(([, name, value]) => [name, decode(value)]));
    assert.equal(text(html.match(/<title>([\s\S]*?)<\/title>/)[1]), content.meta.title);
    const description = [...html.matchAll(/<meta\b[^>]*>/g)]
        .map(([tag]) => attributes(tag))
        .find(meta => meta.name === 'description');
    assert.equal(description.content, content.meta.description);
    const labels = [...page.matchAll(/aria-label="([^"]*)"/g)].map(([, value]) => decode(value));
    assert.deepEqual(labels, [content.brand.topLabel, ...Object.values(content.accessibility)]);
});

test('navigation, booking and profiles match the document', () => {
    const actual = [...page.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
        .map(([, href, markup]) => ({ href: decode(href), label: text(markup) }));
    const { brand, navigation, hero, contact } = content;
    assert.deepEqual(actual, [
        { href: '#top', label: brand.name },
        ...navigation,
        { href: hero.primary.href, label: `${hero.primary.label} \u2192` },
        { href: hero.secondary.href, label: `${hero.secondary.label} \u2193` },
        { href: contact.cta.href, label: `${contact.cta.label} \u2192` },
        { href: contact.cta.href, label: `${contact.cta.label} \u2192` },
        { href: contact.linkedin.href, label: `${contact.linkedin.label} \u2197` },
        ...contact.profiles,
    ]);
});
