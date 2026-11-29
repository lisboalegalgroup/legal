/**
 * Lisboa Legal Group — Architectural Motion & Interaction Engine
 * Native Vanilla JS + GPU CSS Custom Properties. Zero external dependencies.
 * Respects prefers-reduced-motion and explicit user motion pause toggle.
 */
(function () {
    'use strict';

    const root = document.documentElement;
    root.classList.add('llg-js');

    const STORAGE_MOTION_KEY = 'llg-pause-motion';
    const mediaReduced = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false, addEventListener: null };

    function isMotionPaused() {
        if (mediaReduced.matches) return true;
        try {
            return localStorage.getItem(STORAGE_MOTION_KEY) === '1';
        } catch (err) {
            return false;
        }
    }

    function applyMotionState() {
        const paused = isMotionPaused();
        root.classList.toggle('llg-reduced-motion', paused);

        document.querySelectorAll('[data-motion-toggle]').forEach((btn) => {
            btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
            const labelEl = btn.querySelector('.llg-motion-label') || btn;
            labelEl.textContent = paused ? 'Activar movimiento' : 'Pausar movimiento';
        });

        document.querySelectorAll('video.hero-video, video.footer-video').forEach((video) => {
            if (paused) {
                try { video.pause(); } catch (e) { /* noop */ }
            } else if (video.dataset.inView !== 'false') {
                const p = video.play();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            }
        });
    }

    applyMotionState();

    if (mediaReduced.addEventListener) {
        mediaReduced.addEventListener('change', applyMotionState);
    }

    document.addEventListener('DOMContentLoaded', () => {
        applyMotionState();

        // 1. Explicit Motion Toggle Buttons (Footer / Drawer)
        document.querySelectorAll('[data-motion-toggle]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const currentlyPaused = root.classList.contains('llg-reduced-motion');
                const nextPaused = !currentlyPaused;
                try {
                    localStorage.setItem(STORAGE_MOTION_KEY, nextPaused ? '1' : '0');
                } catch (err) { /* noop */ }
                root.classList.toggle('llg-reduced-motion', nextPaused);
                document.querySelectorAll('[data-motion-toggle]').forEach((b) => {
                    b.setAttribute('aria-pressed', nextPaused ? 'true' : 'false');
                    const labelEl = b.querySelector('.llg-motion-label') || b;
                    labelEl.textContent = nextPaused ? 'Activar movimiento' : 'Pausar movimiento';
                });
                document.querySelectorAll('video.hero-video, video.footer-video').forEach((video) => {
                    if (nextPaused) {
                        try { video.pause(); } catch (e) { /* noop */ }
                    } else {
                        const p = video.play();
                        if (p && typeof p.catch === 'function') p.catch(() => {});
                    }
                });
            });
        });

        // 2. Kinetic Buttons (Angled Wipe + Dual-Text Vertical Roll + Arrow Chamber)
        function upgradeKineticButtons() {
            const buttons = document.querySelectorAll('.btn, .llg-kinetic-link');
            buttons.forEach((btn) => {
                if (btn.dataset.kineticReady === '1') return;
                btn.dataset.kineticReady = '1';

                // Preserve existing child nodes inside a clean label track if simple text
                const hasComplexMarkup = btn.querySelector('.llg-btn-track');
                if (!hasComplexMarkup) {
                    const rawText = btn.textContent.replace(/\s+/g, ' ').trim();
                    const existingIcon = btn.querySelector('i');
                    const iconClone = existingIcon ? existingIcon.cloneNode(true) : null;

                    btn.textContent = '';

                    const wipe = document.createElement('span');
                    wipe.className = 'llg-btn-wipe';
                    wipe.setAttribute('aria-hidden', 'true');
                    btn.appendChild(wipe);

                    const track = document.createElement('span');
                    track.className = 'llg-btn-track';

                    const textSpan = document.createElement('span');
                    textSpan.className = 'llg-btn-text';
                    textSpan.setAttribute('data-label', rawText);
                    textSpan.textContent = rawText;
                    track.appendChild(textSpan);
                    btn.appendChild(track);

                    if (iconClone) {
                        iconClone.classList.add('llg-btn-inline-icon');
                        btn.appendChild(iconClone);
                    } else if (
                        btn.classList.contains('btn-gold') ||
                        btn.classList.contains('btn-red') ||
                        btn.classList.contains('btn-navy')
                    ) {
                        const arrowBox = document.createElement('span');
                        arrowBox.className = 'llg-btn-arrow';
                        arrowBox.setAttribute('aria-hidden', 'true');
                        arrowBox.innerHTML =
                            '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square">' +
                            '<path d="M2.5 7h8.5M7.5 3.5L11 7l-3.5 3.5"/>' +
                            '</svg>';
                        btn.appendChild(arrowBox);
                    }
                }
            });
        }
        upgradeKineticButtons();

        // 3. Smart Header & Subpage Active Nav Highlight
        const header = document.querySelector('header');
        const navLinks = document.querySelector('.nav-links');
        let lastScrollY = window.scrollY;

        if (navLinks && !document.body.classList.contains('home-modern')) {
            const pathName = (window.location.pathname || '').toLowerCase();
            navLinks.querySelectorAll('a').forEach((link) => {
                const href = (link.getAttribute('href') || '').toLowerCase();
                let match = false;
                if (
                    href.includes('areas-de-practica') &&
                    (pathName.includes('areas-de-practica') ||
                        pathName.includes('derecho-') ||
                        pathName.includes('compliance') ||
                        pathName.includes('herencias-') ||
                        pathName.includes('consultoria-'))
                ) {
                    match = true;
                } else if (
                    href.includes('herramientas-legales') &&
                    (pathName.includes('herramientas-legales') || pathName.includes('calculadora-'))
                ) {
                    match = true;
                } else if (
                    href.includes('#equipo') &&
                    (pathName.includes('daniel-espinoza') ||
                        pathName.includes('karol-carvajal') ||
                        pathName.includes('gustavo-san-andres'))
                ) {
                    match = true;
                }
                if (match) {
                    link.classList.add('is-current');
                    link.setAttribute('aria-current', 'page');
                }
            });
        }

        // 4. Scroll-Scrubbed Titles, Subtle Media Parallax & Chapter HUD
        const scrubTitles = Array.from(document.querySelectorAll('[data-scrub-title]'));
        const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
        const chapterHud = document.getElementById('llg-chapter-hud');
        const hudToggle = chapterHud ? chapterHud.querySelector('.llg-hud-bar') : null;
        const hudNum = chapterHud ? chapterHud.querySelector('.llg-hud-num') : null;
        const hudTitle = chapterHud ? chapterHud.querySelector('.llg-hud-chapter') : null;
        const hudFill = chapterHud ? chapterHud.querySelector('.llg-hud-ruler-fill') : null;
        const hudItems = chapterHud ? Array.from(chapterHud.querySelectorAll('.llg-hud-list a')) : [];
        const trackedChapters = Array.from(document.querySelectorAll('[data-chapter-num]'));
        const siteFooter = document.querySelector('footer.new-footer');

        if (chapterHud && hudToggle) {
            const setHudOpen = (open) => {
                chapterHud.classList.toggle('is-open', open);
                hudToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            };

            hudToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                setHudOpen(!chapterHud.classList.contains('is-open'));
            });

            hudItems.forEach((link) => {
                link.addEventListener('click', () => setHudOpen(false));
            });

            document.addEventListener('click', (e) => {
                if (chapterHud.classList.contains('is-open') && !chapterHud.contains(e.target)) {
                    setHudOpen(false);
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && chapterHud.classList.contains('is-open')) {
                    setHudOpen(false);
                    hudToggle.focus();
                }
            });
        }

        let ticking = false;

        function updateScrollChoreography() {
            ticking = false;
            const y = window.scrollY || window.pageYOffset || 0;
            const vh = window.innerHeight || 1;
            const docH = Math.max(document.documentElement.scrollHeight - vh, 1);
            const totalProgress = Math.min(1, Math.max(0, y / docH));
            const reduced = root.classList.contains('llg-reduced-motion');

            // Header behavior
            if (header) {
                header.classList.toggle('scrolled', y > 44);
                const menuOpen = navLinks && navLinks.classList.contains('active');
                const delta = y - lastScrollY;

                if (menuOpen || y < 140) {
                    header.classList.remove('header-hidden');
                } else if (delta > 8 && y > 220) {
                    header.classList.add('header-hidden');
                } else if (delta < -5) {
                    header.classList.remove('header-hidden');
                }
            }
            lastScrollY = y;

            // Chapter HUD readout (visible after Hero top stage, docks out when Footer enters)
            if (chapterHud && trackedChapters.length) {
                const footerTop = siteFooter ? siteFooter.getBoundingClientRect().top : Infinity;
                const inFooterZone = footerTop < vh - 80;
                const showHud = y > 220 && !inFooterZone;
                chapterHud.classList.toggle('is-visible', showHud);
                if (!showHud && chapterHud.classList.contains('is-open')) {
                    chapterHud.classList.remove('is-open');
                    if (hudToggle) hudToggle.setAttribute('aria-expanded', 'false');
                }
                const probeY = y + vh * 0.42;
                let activeChapter = trackedChapters[0];

                for (let i = 0; i < trackedChapters.length; i++) {
                    const sec = trackedChapters[i];
                    const rect = sec.getBoundingClientRect();
                    const topAbs = rect.top + y;
                    if (topAbs <= probeY) {
                        activeChapter = sec;
                    }
                }

                const num = activeChapter.getAttribute('data-chapter-num') || '01';
                const label = activeChapter.getAttribute('data-chapter-label') || 'Inicio';
                const theme = activeChapter.getAttribute('data-chapter-theme') || 'dark';

                if (hudNum && hudNum.textContent !== num) hudNum.textContent = num;
                if (hudTitle && hudTitle.textContent !== label) hudTitle.textContent = label;
                if (hudFill) hudFill.style.transform = `scaleX(${totalProgress.toFixed(4)})`;

                chapterHud.classList.toggle('is-light-surface', theme === 'light');

                hudItems.forEach((item) => {
                    const targetHref = item.getAttribute('href');
                    const isMatch = targetHref === `#${activeChapter.id}`;
                    item.classList.toggle('is-active', isMatch);
                });
            }

            if (reduced) return;

            // Scroll-scrubbed progressive text fill (0 -> 100%)
            for (let i = 0; i < scrubTitles.length; i++) {
                const el = scrubTitles[i];
                const rect = el.getBoundingClientRect();
                if (rect.bottom < -100 || rect.top > vh + 100) continue;
                const start = vh * 0.9;
                const end = vh * 0.34;
                const raw = (start - rect.top) / (start - end);
                const pct = Math.min(100, Math.max(0, raw * 100));
                el.style.setProperty('--scrub-num', pct.toFixed(1));
            }

            // Moderate GPU parallax on framed media
            for (let i = 0; i < parallaxItems.length; i++) {
                const el = parallaxItems[i];
                const rect = el.getBoundingClientRect();
                if (rect.bottom < -120 || rect.top > vh + 120) continue;
                const speed = parseFloat(el.getAttribute('data-parallax') || '0.08');
                const centerOffset = (rect.top + rect.height * 0.5) - vh * 0.5;
                const shift = Math.max(-36, Math.min(36, -centerOffset * speed));
                el.style.setProperty('--py', `${shift.toFixed(1)}px`);
            }
        }

        function requestTick() {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateScrollChoreography);
            }
        }

        updateScrollChoreography();
        window.addEventListener('scroll', requestTick, { passive: true });
        window.addEventListener('resize', requestTick, { passive: true });

        // 5. IntersectionObserver Architectural Reveals
        const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
        if ('IntersectionObserver' in window && revealEls.length) {
            const revealObserver = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-revealed');
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.04, rootMargin: '0px 0px -32px 0px' }
            );
            revealEls.forEach((el) => revealObserver.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-revealed'));
        }

        // 6. Hero Monospace Slogan Ticker
        const tickerItems = Array.from(document.querySelectorAll('.llg-hero-ticker-item'));
        if (tickerItems.length > 1) {
            let idx = 0;
            window.setInterval(() => {
                if (root.classList.contains('llg-reduced-motion') || document.hidden) return;
                tickerItems[idx].classList.remove('is-active');
                idx = (idx + 1) % tickerItems.length;
                tickerItems[idx].classList.add('is-active');
            }, 3600);
        }

        // 7. Smooth In-Page Anchor Navigation (works even when hash already matches)
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (e) => {
                const hash = anchor.getAttribute('href');
                if (!hash || hash === '#') return;
                const target = document.querySelector(hash);
                if (!target) return;
                e.preventDefault();
                const offset = 78;
                const targetTop = target.getBoundingClientRect().top + window.scrollY - offset;
                const reduced = root.classList.contains('llg-reduced-motion');
                window.scrollTo({
                    top: Math.max(0, targetTop),
                    behavior: reduced ? 'auto' : 'smooth'
                });
                if (history.replaceState) {
                    history.replaceState(null, '', hash);
                }
            });
        });

        // 8. Video Viewport Power Management (Hero & Footer)
        const videos = Array.from(document.querySelectorAll('video.hero-video, video.footer-video'));
        if ('IntersectionObserver' in window && videos.length) {
            const videoObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        const v = entry.target;
                        v.dataset.inView = entry.isIntersecting ? 'true' : 'false';
                        if (root.classList.contains('llg-reduced-motion')) return;
                        if (entry.isIntersecting) {
                            const p = v.play();
                            if (p && typeof p.catch === 'function') p.catch(() => {});
                        } else {
                            try { v.pause(); } catch (e) { /* noop */ }
                        }
                    });
                },
                { rootMargin: '260px 0px 260px 0px', threshold: 0.01 }
            );
            videos.forEach((v) => videoObserver.observe(v));
        }
    });
})();
