// Shared behaviour for phased concept sketches. The phase is a native radio group that CSS reads with :has(),
// so the sketches work without scripts; this only adds the meter, which counts what is actually on screen.
export function phaseOf(root: HTMLElement) {
    return Number(root.querySelector<HTMLInputElement>('[data-p]:checked')?.value ?? 0);
}

// Elements marked data-count with data-in="0 1" count in those phases, when rendered and not hidden.
export function countInPhase(root: HTMLElement, phase = phaseOf(root)) {
    return [...root.querySelectorAll<HTMLElement>(`[data-count][data-in~="${phase}"]`)]
        .filter(element => !element.closest('[hidden]') && element.getClientRects().length > 0).length;
}

export function mountPhasedSketches() {
    for (const root of document.querySelectorAll<HTMLElement>('[data-sketch]')) {
        if (root.dataset.sketchReady !== undefined) continue;
        root.dataset.sketchReady = '';
        const meter = root.querySelector<HTMLElement>('[data-meter]');
        const value = meter?.querySelector<HTMLElement>('[data-meter-value]');
        const update = () => {
            root.dataset.phase = String(phaseOf(root));
            if (value && !root.dataset.meterManual) value.textContent = String(countInPhase(root));
        };
        if (meter) meter.hidden = false;
        root.addEventListener('change', update);
        root.addEventListener('sketchchange', update);
        addEventListener('resize', update, { passive: true });
        update();
    }
}
