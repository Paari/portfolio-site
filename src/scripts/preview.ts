import { clamp } from './pixel';

export function mountVisualEffects() {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const precise = matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const active = new Set<() => void>();
    document.querySelectorAll<HTMLElement>('[data-interactive-preview]').forEach(root => {
        let frame = 0;
        let x = 0;
        let y = 0;
        const reset = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            delete root.dataset.previewActive;
            for (const property of ['--preview-x', '--preview-y', '--preview-rx', '--preview-ry', '--preview-scale']) {
                root.style.removeProperty(property);
            }
            active.delete(reset);
        };
        const paint = () => {
            frame = 0;
            const rect = root.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = clamp(x / rect.width * 2 - 1, -1, 1);
            const ny = clamp(y / rect.height * 2 - 1, -1, 1);
            root.dataset.previewActive = '';
            root.style.setProperty('--preview-x', `${nx * 14}px`);
            root.style.setProperty('--preview-y', `${ny * 14}px`);
            root.style.setProperty('--preview-rx', `${-ny * 3}deg`);
            root.style.setProperty('--preview-ry', `${nx * 3}deg`);
            root.style.setProperty('--preview-scale', '1.045');
            root.style.setProperty('--inspect-x', `${clamp(x + 28, 32, Math.max(32, rect.width - 32))}px`);
            root.style.setProperty('--inspect-y', `${clamp(y + 28, 32, Math.max(32, rect.height - 32))}px`);
        };
        root.addEventListener('pointermove', event => {
            if (motion.matches || !precise.matches || event.pointerType === 'touch') {
                reset();
                return;
            }
            const rect = root.getBoundingClientRect();
            x = event.clientX - rect.left;
            y = event.clientY - rect.top;
            active.add(reset);
            if (document.hidden) paint();
            else if (!frame) frame = requestAnimationFrame(paint);
        }, { passive: true });
        root.addEventListener('pointerleave', reset);
        root.addEventListener('pointercancel', reset);
        root.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') reset(); });
        (root.closest('a') ?? root).addEventListener('focusout', reset);
    });

    const pivot = document.querySelector<HTMLElement>('[data-kinetic-type]');
    let pivotFrame = 0;
    const updateType = () => {
        pivotFrame = 0;
        if (!pivot) return;
        if (motion.matches) {
            pivot.style.removeProperty('--pivot-shift');
            return;
        }
        const rect = pivot.getBoundingClientRect();
        if (rect.top > innerHeight || rect.bottom < 0) return;
        const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
        pivot.style.setProperty('--pivot-shift', `${(progress - .5) * 64}px`);
    };
    const resetAll = () => [...active].forEach(reset => reset());
    window.addEventListener('scroll', () => {
        resetAll();
        if (document.hidden) updateType();
        else if (!pivotFrame) pivotFrame = requestAnimationFrame(updateType);
    }, { passive: true });
    window.addEventListener('resize', () => { resetAll(); updateType(); });
    window.addEventListener('blur', resetAll);
    window.addEventListener('pageswap', resetAll);
    window.addEventListener('pagehide', resetAll);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            resetAll();
            cancelAnimationFrame(pivotFrame);
            pivotFrame = 0;
        } else updateType();
    });
    motion.addEventListener('change', () => {
        resetAll();
        cancelAnimationFrame(pivotFrame);
        updateType();
    });
    precise.addEventListener('change', resetAll);
    updateType();
}
