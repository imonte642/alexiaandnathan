(() => {
    const track = document.querySelector('.story-carousel-track');
    if (!track) return;

    const slides = Array.from(track.querySelectorAll('.story-chapter'));
    const firstCopy = slides[0].cloneNode(true);
    firstCopy.setAttribute('aria-hidden', 'true');
    firstCopy.inert = true;
    firstCopy.querySelectorAll('.scroll-reveal, .scroll-reveal-pending').forEach((element) => {
        element.classList.remove('scroll-reveal', 'scroll-reveal-pending');
    });
    const lastCopy = slides[slides.length - 1].cloneNode(true);
    lastCopy.setAttribute('aria-hidden', 'true');
    lastCopy.inert = true;
    lastCopy.querySelectorAll('.scroll-reveal, .scroll-reveal-pending').forEach((element) => {
        element.classList.remove('scroll-reveal', 'scroll-reveal-pending');
    });
    track.prepend(lastCopy);
    track.appendChild(firstCopy);
    const previous = document.querySelector('.story-carousel-previous');
    const next = document.querySelector('.story-carousel-next');
    const carousel = track.closest('.story-carousel');
    const status = document.querySelector('.story-carousel-status');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let timer;
    let hovering = false;
    let pressing = false;
    let focused = false;
    let settleTimer;
    let moving = false;
    const pending = [];

    const settle = () => {
        const width = track.clientWidth;
        const position = Math.round(track.scrollLeft / width);
        if (position === slides.length + 1) {
            track.scrollTo({ left: width, behavior: 'instant' });
        } else if (position === 0) {
            track.scrollTo({ left: slides.length * width, behavior: 'instant' });
        }
        current = (position - 1 + slides.length) % slides.length;
        status.textContent = `${current + 1} / ${slides.length}`;
        moving = false;
        if (pending.length) move(pending.shift());
    };

    const update = () => {
        const position = Math.max(0, Math.round(track.scrollLeft / track.clientWidth));
        current = (position - 1 + slides.length) % slides.length;
        status.textContent = `${current + 1} / ${slides.length}`;
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, 150);
    };

    const move = (direction) => {
        if (moving) {
            pending.push(direction);
            return;
        }
        moving = true;
        const target = current + 1 + direction;
        track.scrollTo({
            left: target * track.clientWidth,
            behavior: reducedMotion.matches ? 'auto' : 'smooth'
        });
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, 500);
    };

    const restartTimer = () => {
        clearInterval(timer);
        if (hovering || pressing || focused || reducedMotion.matches || document.hidden) return;
        timer = setInterval(() => move(1), 4000);
    };

    previous.addEventListener('click', () => { move(-1); restartTimer(); });
    next.addEventListener('click', () => { move(1); restartTimer(); });
    track.addEventListener('scroll', update, { passive: true });
    carousel.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        hovering = true;
        restartTimer();
    });
    carousel.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'touch') return;
        hovering = false;
        restartTimer();
    });
    carousel.addEventListener('pointerdown', () => { pressing = true; restartTimer(); });
    window.addEventListener('pointerup', () => { pressing = false; restartTimer(); });
    window.addEventListener('pointercancel', () => { pressing = false; restartTimer(); });
    carousel.addEventListener('focusin', () => { focused = true; restartTimer(); });
    carousel.addEventListener('focusout', (event) => {
        if (carousel.contains(event.relatedTarget)) return;
        focused = false;
        restartTimer();
    });
    track.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowRight' ? 1 : -1);
        restartTimer();
    });
    document.addEventListener('visibilitychange', restartTimer);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', restartTimer);
    track.scrollTo({ left: track.clientWidth, behavior: 'instant' });
    update();
    restartTimer();
})();
