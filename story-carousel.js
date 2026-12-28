(() => {
    const track = document.querySelector('.story-carousel-track');
    if (!track) return;

    const slides = Array.from(track.querySelectorAll('.story-chapter'));
    const previous = document.querySelector('.story-carousel-previous');
    const next = document.querySelector('.story-carousel-next');
    const status = document.querySelector('.story-carousel-status');
    let current = 0;

    const update = () => {
        current = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
        status.textContent = `${current + 1} / ${slides.length}`;
        previous.disabled = current === 0;
        next.disabled = current === slides.length - 1;
    };

    const goTo = (index) => {
        const target = Math.min(slides.length - 1, Math.max(0, index));
        track.scrollTo({
            left: target * track.clientWidth,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
    };

    previous.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current + 1));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        goTo(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    update();
})();
