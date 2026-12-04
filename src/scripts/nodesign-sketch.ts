import { mountPhasedSketches } from './concept-sketch';

// Phase three of the NoDesign sketch: the departure is the control, prices show only their difference,
// and booking hardens into the Materialization Threshold before collapsing into a sentence.
interface Option { depart: string; arrive: string; total: number }
interface State { currency: string; options: Option[]; booked: string }
const HOLD = 1000;
// Verbs, in the order the content document lists them.
const FOCUS = 0;
const REFINE = 1;
const COMPARE = 2;
const COMMIT = 3;
const DISSOLVE = 4;

export function mountNoDesignSketch() {
    mountPhasedSketches();
    for (const root of document.querySelectorAll<HTMLElement>('[data-nodesign]')) {
        if (root.dataset.nodesignReady !== undefined) continue;
        root.dataset.nodesignReady = '';
        mount(root);
    }
}

function mount(root: HTMLElement) {
    const state = JSON.parse(root.dataset.options ?? '{}') as State;
    const money = (value: number) => `${state.currency}${value.toLocaleString('en-IN')}`;
    const departure = root.querySelector<HTMLElement>('[data-departure]');
    const radios = [...root.querySelectorAll<HTMLInputElement>('[name="nodesign-departure"]')];
    const deltas = [...root.querySelectorAll<HTMLElement>('[data-delta]')];
    const book = root.querySelector<HTMLButtonElement>('[data-book]');
    const threshold = root.querySelector<HTMLElement>('[data-threshold]');
    const hold = root.querySelector<HTMLButtonElement>('[data-hold]');
    const cancel = root.querySelector<HTMLButtonElement>('[data-cancel]');
    const booked = root.querySelector<HTMLElement>('[data-booked]');
    const bookedText = root.querySelector<HTMLElement>('[data-booked-text]');
    const again = root.querySelector<HTMLButtonElement>('[data-again]');
    const verbs = root.querySelector<HTMLElement>('[data-verbs]');
    if (!departure || !book || !threshold || !hold || !cancel || !booked || !bookedText || !again || !verbs) return;
    const verbItems = [...verbs.querySelectorAll<HTMLElement>('[data-verb]')];
    const selected = () => state.options[Math.max(0, radios.findIndex(radio => radio.checked))]!;
    const changed = () => root.dispatchEvent(new CustomEvent('sketchchange'));

    let verbTimer = 0;
    const verb = (index: number) => {
        verbItems.forEach((item, position) => item.toggleAttribute('data-active', position === index));
        verbItems[index]?.setAttribute('data-used', '');
        window.clearTimeout(verbTimer);
        verbTimer = window.setTimeout(() => verbItems.forEach(item => item.removeAttribute('data-active')), 1800);
    };

    // Compare by delta: every neighbour shows only how its total differs from the chosen one.
    const updateDeltas = () => {
        const current = selected().total;
        deltas.forEach((delta, index) => {
            const difference = state.options[index]!.total - current;
            delta.textContent = difference === 0 ? '' : `${difference > 0 ? '+' : '−'}${money(Math.abs(difference))}`;
        });
    };
    let compareTimer = 0;
    const open = () => {
        verb(FOCUS);
        window.clearTimeout(compareTimer);
        compareTimer = window.setTimeout(() => verb(COMPARE), 500);
    };
    departure.addEventListener('pointerenter', open);
    departure.addEventListener('focusin', open);
    departure.addEventListener('pointerleave', () => window.clearTimeout(compareTimer));
    radios.forEach(radio => radio.addEventListener('change', () => { updateDeltas(); verb(REFINE); }));

    const setState = (next: 'explore' | 'threshold' | 'booked') => {
        root.dataset.state = next;
        threshold.hidden = next !== 'threshold';
        booked.hidden = next !== 'booked';
        changed();
    };
    const fill = () => {
        const option = selected();
        root.querySelector('[data-fact="time"]')!.textContent = `${option.depart} - ${option.arrive}`;
        root.querySelector('[data-fact="total"]')!.textContent = money(option.total);
    };
    book.disabled = false;
    book.addEventListener('click', () => {
        fill();
        setState('threshold');
        verb(COMMIT);
        hold.focus();
    });

    // Hold to pay. A pointer or key must stay down; assistive technology that only sends a click confirms directly.
    let timer = 0;
    let pressed = false;
    const confirm = () => {
        stop();
        const option = selected();
        bookedText.textContent = state.booked.replace('{time}', option.depart).replace('{total}', money(option.total));
        setState('booked');
        verb(DISSOLVE);
        again.focus();
    };
    const start = () => {
        if (timer) return;
        pressed = true;
        root.dataset.holding = '';
        timer = window.setTimeout(confirm, HOLD);
    };
    function stop() {
        window.clearTimeout(timer);
        timer = 0;
        delete root.dataset.holding;
        // The click that follows a released press must not confirm; any later bare click may.
        window.setTimeout(() => { pressed = false; }, 0);
    }
    hold.addEventListener('pointerdown', event => { event.preventDefault(); hold.setPointerCapture(event.pointerId); start(); });
    hold.addEventListener('pointerup', stop);
    hold.addEventListener('pointercancel', stop);
    hold.addEventListener('lostpointercapture', stop);
    hold.addEventListener('keydown', event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        if (!event.repeat) start();
    });
    hold.addEventListener('keyup', event => { if (event.key === ' ' || event.key === 'Enter') stop(); });
    hold.addEventListener('click', event => {
        if (pressed) return;
        if (event.detail === 0) confirm();
    });
    const leave = () => {
        stop();
        setState('explore');
        verb(DISSOLVE);
        book.focus();
    };
    cancel.addEventListener('click', leave);
    threshold.addEventListener('keydown', event => { if (event.key === 'Escape') leave(); });
    again.addEventListener('click', () => {
        setState('explore');
        radios[Math.min(1, radios.length - 1)]!.checked = true;
        updateDeltas();
        book.focus();
    });
    // Leaving phase three resets the booking.
    root.addEventListener('change', event => {
        if ((event.target as HTMLElement).matches('[data-p]') && root.dataset.state !== 'explore') { stop(); setState('explore'); }
    });

    verbs.hidden = false;
    updateDeltas();
}
