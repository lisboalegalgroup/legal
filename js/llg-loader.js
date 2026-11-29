/* ==========================================================================
   LISBOA LEGAL GROUP — Controlador del Preloader Cinematográfico
   Integración real con window.load, contador porcentual, botón [ SALTAR ],
   accesibilidad (prefers-reduced-motion) y restauración limpia del scroll.
   ========================================================================== */

(() => {
    if (window.__llgLoaderInitialized) return;
    window.__llgLoaderInitialized = true;

    const root = document.documentElement;
    const loader = document.getElementById('llg-loader');

    function releaseLockAndClean() {
        window.clearTimeout(window.__llgLoaderEmergencyTimer);
        root.classList.remove('llg-loader-lock', 'llg-loader-active');
        root.removeAttribute('aria-busy');
        if (loader) {
            loader.setAttribute('aria-hidden', 'true');
            loader.remove();
        }
    }

    if (window.__llgSkipLoader || !loader) {
        releaseLockAndClean();
        return;
    }

    const barTrack = loader.querySelector('.llg-loader-bar-track');
    const pctReadout = loader.querySelector('.llg-loader-pct');
    const skipBtn = loader.querySelector('[data-loader-skip]');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const now = () => ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());

    const MIN_VISIBLE_MS = reducedMotion ? 180 : 1550;
    const MAX_WAIT_MS = 3800;
    const EXIT_TRANSITION_MS = reducedMotion ? 240 : 680;

    let isPageLoaded = document.readyState === 'complete';
    let isSequenceClosing = false;
    let minTimerId = 0;
    let maxSafetyTimerId = 0;
    let rafId = 0;

    root.setAttribute('aria-busy', 'true');

    // Numeric percentage readout ticker
    function updatePctTicker() {
        if (isSequenceClosing) return;
        const elapsed = now() - startedAt;
        const ratio = Math.min(isPageLoaded ? 0.99 : 0.88, elapsed / MIN_VISIBLE_MS);
        const val = Math.max(1, Math.round(ratio * 100));
        if (pctReadout) {
            pctReadout.textContent = String(val).padStart(2, '0') + '%';
        }
        rafId = window.requestAnimationFrame(updatePctTicker);
    }
    if (!reducedMotion && pctReadout) {
        rafId = window.requestAnimationFrame(updatePctTicker);
    }

    function triggerExitSequence(immediateSkip) {
        if (isSequenceClosing) return;
        isSequenceClosing = true;

        window.cancelAnimationFrame(rafId);
        window.clearTimeout(minTimerId);
        window.clearTimeout(maxSafetyTimerId);
        window.clearTimeout(window.__llgLoaderEmergencyTimer);

        try {
            sessionStorage.setItem('llg-loader-seen', '1');
        } catch (err) { /* noop */ }

        if (pctReadout) pctReadout.textContent = '100%';
        loader.classList.add('llg-loader-is-completing');
        if (barTrack) {
            barTrack.setAttribute('aria-valuenow', '100');
        }

        const stepOneDelay = (reducedMotion || immediateSkip) ? 20 : 200;
        const stepTwoDelay = (reducedMotion || immediateSkip) ? 20 : 140;

        window.setTimeout(() => {
            loader.classList.add('llg-loader-status-fade');

            window.setTimeout(() => {
                loader.classList.add('llg-loader-is-exiting');
                root.classList.remove('llg-loader-lock');
                root.removeAttribute('aria-busy');

                window.setTimeout(() => {
                    releaseLockAndClean();
                }, EXIT_TRANSITION_MS + 40);
            }, stepTwoDelay);
        }, stepOneDelay);
    }

    if (skipBtn) {
        skipBtn.addEventListener('click', () => triggerExitSequence(true));
    }

    function tryFinishIfReady() {
        if (isSequenceClosing || !isPageLoaded) return;
        const elapsed = now() - startedAt;
        if (elapsed >= MIN_VISIBLE_MS) {
            triggerExitSequence(false);
        } else {
            window.clearTimeout(minTimerId);
            minTimerId = window.setTimeout(() => triggerExitSequence(false), MIN_VISIBLE_MS - elapsed);
        }
    }

    if (isPageLoaded) {
        tryFinishIfReady();
    } else {
        window.addEventListener('load', () => {
            isPageLoaded = true;
            tryFinishIfReady();
        }, { once: true });
    }

    maxSafetyTimerId = window.setTimeout(() => triggerExitSequence(false), MAX_WAIT_MS);
})();
