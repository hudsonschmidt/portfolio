// Shared page behavior: mobile menu and footer year.
(function () {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');

    if (header && toggle) {
        const setOpen = (open) => {
            header.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
        };

        toggle.addEventListener('click', () => {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && header.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        // Close the menu when the window grows past the mobile breakpoint
        window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => {
            if (e.matches) setOpen(false);
        });
    }

    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((el) => {
        el.textContent = year;
    });
})();
