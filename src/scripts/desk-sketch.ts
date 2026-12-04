import { prefersReducedMotion } from './pixel';

// The desk sketch: pick a piece of work up from its place, carry it to another surface, keep working on it,
// and put it back. The card itself travels between the desk and the hand, so its changes travel with it.
interface Messages {
    objects: string[]; devices: string[];
    picked: string; moved: string; worked: string; returned: string;
}
const fill = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

export function mountDeskSketch() {
    for (const root of document.querySelectorAll<HTMLElement>('[data-desk]')) {
        if (root.dataset.deskReady !== undefined) continue;
        root.dataset.deskReady = '';
        mount(root);
    }
}

function mount(root: HTMLElement) {
    const messages = JSON.parse(root.dataset.messages ?? '{}') as Messages;
    const hand = root.querySelector<HTMLElement>('[data-hand]');
    const status = root.querySelector<HTMLElement>('[data-status]');
    const work = root.querySelector<HTMLButtonElement>('[data-work]');
    const back = root.querySelector<HTMLButtonElement>('[data-back]');
    const places = [...root.querySelectorAll<HTMLInputElement>('[name="desk-place"]')];
    const objects = [...root.querySelectorAll<HTMLButtonElement>('[data-object]')];
    const slots = [...root.querySelectorAll<HTMLElement>('[data-slot]')];
    if (!hand || !status || !work || !back) return;
    const changes = objects.map(() => 0);
    let held = -1;
    const device = () => messages.devices[Math.max(0, places.findIndex(place => place.checked))] ?? '';
    const say = (template: string, index: number) => {
        status.textContent = fill(template, { object: messages.objects[index] ?? '', device: device() });
    };

    // Move the card to its new parent, then play the journey from where it was.
    const travel = (object: HTMLElement, target: HTMLElement) => {
        const before = object.getBoundingClientRect();
        target.append(object);
        if (prefersReducedMotion()) return;
        const after = object.getBoundingClientRect();
        if (!after.width || !after.height) return;
        object.animate([
            { transformOrigin: 'top left', transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width}, ${before.height / after.height})` },
            { transformOrigin: 'top left', transform: 'none' },
        ], { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)' });
    };
    const sync = () => {
        work.disabled = back.disabled = held < 0;
        objects.forEach((object, index) => {
            object.disabled = index === held;
            object.tabIndex = index === held ? -1 : 0;
        });
    };
    const putBack = () => {
        if (held < 0) return;
        const index = held;
        held = -1;
        travel(objects[index]!, slots[index]!);
        say(messages.returned, index);
        sync();
    };
    objects.forEach((object, index) => object.addEventListener('click', () => {
        if (held === index) return;
        if (held >= 0) {
            const previous = held;
            held = -1;
            travel(objects[previous]!, slots[previous]!);
        }
        held = index;
        travel(object, hand);
        say(messages.picked, index);
        sync();
        work.focus();
    }));
    work.addEventListener('click', () => {
        if (held < 0) return;
        const card = objects[held]!;
        const count = (changes[held] ?? 0) + 1;
        changes[held] = count;
        const line = document.createElement('i');
        card.querySelector('.dk-changes')?.append(line);
        const badge = card.querySelector('.dk-badge');
        if (badge) badge.textContent = `+${count}`;
        say(messages.worked, held);
        if (!prefersReducedMotion()) line.animate([{ width: '0' }, { width: '64%' }], { duration: 400, easing: 'steps(8, end)' });
    });
    back.addEventListener('click', () => {
        const index = held;
        putBack();
        if (index >= 0) objects[index]!.focus();
    });
    places.forEach(place => place.addEventListener('change', () => {
        if (held >= 0) say(messages.moved, held);
    }));
    objects.forEach(object => { object.disabled = false; });
    sync();
}
