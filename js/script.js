
const cards = document.querySelectorAll('.c-product-card');
console.log(cards.length);
const observer = new IntersectionObserver(
    (entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
        });
    },
    {
        threshold: 0.15,
    }
);

cards.forEach((card) => {
    observer.observe(card);
});