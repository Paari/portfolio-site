import { prefersReducedMotion } from './pixel';

// The fabric sketch: every part of a task belongs to a device. Composing, each device present takes its own part
// and the parts of devices that left; handing off, the first device present does everything.
interface Messages {
    devices: string[]; composeStatus: string; handoffStatus: string; alone: string; left: string; joined: string;
}
// When a device leaves, its part goes to the first of these that is still in the room:
// the laptop's to the tablet, the tablet's to the laptop, the phone's to the tablet, the watch's to the phone.
const FALLBACK = [[1, 2, 3], [0, 2, 3], [1, 0, 3], [2, 1, 0]];
const fill = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

export function mountFabricSketch() {
    for (const root of document.querySelectorAll<HTMLElement>('[data-fabric]')) {
        if (root.dataset.fabricReady !== undefined) continue;
        root.dataset.fabricReady = '';
        mount(root);
    }
}

function mount(root: HTMLElement) {
    const messages = JSON.parse(root.dataset.messages ?? '{}') as Messages;
    const stage = root.querySelector<HTMLElement>('.fx-stage');
    const packet = root.querySelector<HTMLElement>('[data-packet]');
    const status = root.querySelector<HTMLElement>('[data-status]');
    const meter = root.querySelector<HTMLElement>('[data-meter]');
    const meterValue = meter?.querySelector<HTMLElement>('[data-meter-value]');
    const devices = [...root.querySelectorAll<HTMLElement>('.fx-device')];
    const presence = [...root.querySelectorAll<HTMLInputElement>('[name="fabric-device"]')];
    const modes = [...root.querySelectorAll<HTMLInputElement>('[name="fabric-mode"]')];
    const paths = [...root.querySelectorAll<SVGPathElement>('.fx-mesh path')];
    if (!stage || !packet || !status) return;
    const name = (index: number) => messages.devices[index] ?? '';
    const present = () => presence.map(input => input.checked);
    const composing = () => modes.find(mode => mode.checked)?.value !== 'handoff';

    const owners = () => {
        const here = present();
        if (!composing()) {
            const lead = here.indexOf(true);
            return [0, 1, 2, 3].map(() => lead);
        }
        return [0, 1, 2, 3].map(part => here[part] ? part : FALLBACK[part]!.find(index => here[index]) ?? -1);
    };
    const render = () => {
        const here = present();
        const owner = owners();
        devices.forEach((device, index) => {
            const holds = owner.flatMap((who, part) => who === index ? [part] : []);
            device.dataset.holds = holds.join(' ');
            device.dataset.count = String(holds.length);
            device.toggleAttribute('data-away', !here[index]);
        });
        paths.forEach(path => path.toggleAttribute('data-off', !here[Number(path.dataset.a)] || !here[Number(path.dataset.b)]));
        if (meterValue) meterValue.textContent = String(new Set(owner.filter(who => who >= 0)).size);
        return owner;
    };
    const summary = () => {
        const here = present();
        const count = here.filter(Boolean).length;
        const lead = here.indexOf(true);
        if (count === 1) return fill(messages.alone, { device: name(lead) });
        return composing() ? fill(messages.composeStatus, { count: String(count) }) : fill(messages.handoffStatus, { device: name(lead) });
    };

    const point = (element: HTMLElement) => {
        const box = element.getBoundingClientRect();
        const frame = stage.getBoundingClientRect();
        return { x: box.left + box.width / 2 - frame.left, y: box.top - frame.top };
    };
    const fly = (from: number, to: number) => {
        if (from < 0 || to < 0 || from === to || prefersReducedMotion()) return;
        const start = point(devices[from]!);
        const end = point(devices[to]!);
        const middle = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - stage.clientHeight * .1 };
        const size = packet.offsetWidth / 2;
        const at = ({ x, y }: { x: number; y: number }) => `translate(${x - size}px, ${y - size}px)`;
        packet.animate([
            { transform: at(start), opacity: 1 }, { transform: at(middle), opacity: 1, offset: .5 }, { transform: at(end), opacity: 1 },
        ], { duration: 700, easing: 'steps(12, end)' });
    };

    presence.forEach((input, index) => input.addEventListener('change', () => {
        // At least one device stays in the room.
        if (!present().some(Boolean)) { input.checked = true; return; }
        const before = owners();
        const after = render();
        if (!input.checked) {
            const target = after[index]!;
            status.textContent = composing() && target >= 0
                ? fill(messages.left, { device: name(index), target: name(target) })
                : summary();
            fly(index, target);
        } else {
            status.textContent = composing() ? fill(messages.joined, { device: name(index) }) : summary();
            fly(before[index]!, index);
        }
    }));
    root.addEventListener('change', event => {
        const target = event.target as HTMLInputElement;
        if (target.name !== 'fabric-mode' && target.name !== 'fabric-moment') return;
        render();
        status.textContent = summary();
    });

    [...presence, ...modes].forEach(input => { input.disabled = false; });
    if (meter) meter.hidden = false;
    status.hidden = false;
    render();
    status.textContent = summary();
}
