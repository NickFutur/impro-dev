function initCaseReveal() {
    const page = document.querySelector('[data-case-page]');

    if (!page || typeof window.IntersectionObserver !== 'function' || !window.matchMedia) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (motionPreference.matches) return;

    const manualTarget = '[data-mr8-reveal]';
    const textTarget = 'h1, h2, h3, h4, h5, h6, p, blockquote, figcaption';
    const stateAttribute = 'data-case-reveal';

    const pending = new Set(
        [...page.querySelectorAll(manualTarget + ', ' + textTarget + ', img')].filter((element) => {
            if (element.closest('[aria-hidden="true"], .wow')) return false;
            if (element.parentElement.closest(manualTarget)) return false;

            if (!element.matches(manualTarget)) {
                if (element.parentElement.closest(textTarget) || element.querySelector(manualTarget)) return false;
            }

            const bounds = element.getBoundingClientRect();

            if (bounds.top < window.innerHeight || bounds.width <= 1 || bounds.height <= 1) return false;
            if (element.matches('img:not(' + manualTarget + ')') && Math.min(bounds.width, bounds.height) < 64) return false;

            const style = window.getComputedStyle(element);
            return style.visibility === 'visible' && style.opacity === '1' && style.animationName === 'none';
        }),
    );

    if (!pending.size) return;

    const stop = () => {
        observer.disconnect();
        pending.forEach((element) => element.removeAttribute(stateAttribute));
        pending.clear();

        if (motionPreference.removeEventListener) {
            motionPreference.removeEventListener('change', onMotionChange);
        }
    };

    const onMotionChange = (event) => {
        if (event.matches) stop();
    };

    const clearAnimation = (event) => {
        if (event.animationName === 'case-reveal') event.target.removeAttribute(stateAttribute);
    };

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.setAttribute(stateAttribute, 'visible');
                observer.unobserve(entry.target);
                pending.delete(entry.target);
            });

            if (!pending.size) stop();
        },
        { threshold: 0, rootMargin: '0px 0px 96px 0px' },
    );

    page.addEventListener('animationend', clearAnimation);
    page.addEventListener('animationcancel', clearAnimation);

    pending.forEach((element) => {
        element.setAttribute(stateAttribute, 'pending');
        observer.observe(element);
    });

    if (motionPreference.addEventListener) {
        motionPreference.addEventListener('change', onMotionChange);
    }
}

initCaseReveal();
