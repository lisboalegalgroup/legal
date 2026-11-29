/**
 * Architectural Precision Cursor — Lisboa Legal Group
 * Champagne-gold dot that morphs into a subtle reticle on buttons/links
 * and into an editorial glassmorphic pill over [data-cursor-label] cards.
 */
document.addEventListener('DOMContentLoaded', () => {
    if (
        window.matchMedia('(hover: none)').matches ||
        window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        return;
    }

    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    dot.setAttribute('aria-hidden', 'true');

    const dotLabel = document.createElement('span');
    dotLabel.className = 'custom-cursor-label';
    dot.appendChild(dotLabel);

    document.body.appendChild(dot);

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let isVisible = false;
    let hasMoved = false;

    const LERP = 0.2;

    window.addEventListener(
        'mousemove',
        (e) => {
            if (document.documentElement.classList.contains('llg-reduced-motion')) {
                dot.classList.remove('visible');
                isVisible = false;
                return;
            }

            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!hasMoved) {
                dotX = mouseX;
                dotY = mouseY;
                hasMoved = true;
            }

            if (!isVisible) {
                dot.classList.add('visible');
                isVisible = true;
            }
        },
        { passive: true }
    );

    document.addEventListener('mouseleave', () => {
        dot.classList.remove('visible');
        isVisible = false;
    });

    document.addEventListener('mouseenter', (e) => {
        if (document.documentElement.classList.contains('llg-reduced-motion')) return;
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.classList.add('visible');
        isVisible = true;
    });

    function updatePositions() {
        if (hasMoved && isVisible) {
            dotX += (mouseX - dotX) * LERP;
            dotY += (mouseY - dotY) * LERP;
            dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
        requestAnimationFrame(updatePositions);
    }
    requestAnimationFrame(updatePositions);

    const clickablesSelector =
        'a, button, .btn, [role="button"], input[type="submit"], input[type="button"], select, .service-card, .team-card, .profile-social-icons a';

    document.addEventListener('mouseover', (e) => {
        const labeled = e.target.closest('[data-cursor-label]');
        if (labeled) {
            dotLabel.textContent = labeled.getAttribute('data-cursor-label') || '';
            dot.classList.add('is-pill');
            dot.classList.remove('hovering');
            return;
        }
        if (e.target.closest(clickablesSelector)) {
            dot.classList.add('hovering');
            dot.classList.remove('is-pill');
        }
    });

    document.addEventListener('mouseout', (e) => {
        const rel = e.relatedTarget;
        if (e.target.closest('[data-cursor-label]')) {
            if (!rel || !rel.closest('[data-cursor-label]')) {
                dot.classList.remove('is-pill');
                dotLabel.textContent = '';
            }
        }
        if (e.target.closest(clickablesSelector)) {
            if (!rel || !rel.closest(clickablesSelector)) {
                dot.classList.remove('hovering');
            }
        }
    });
});
