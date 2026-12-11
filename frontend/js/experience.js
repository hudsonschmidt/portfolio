// Experience page: newest role first (lowest id first, by convention).
loadContent('experience', {
    render(entries) {
        const list = document.getElementById('experience-list');
        const sorted = [...entries].sort((a, b) => Number(a.id) - Number(b.id));

        list.replaceChildren(...sorted.map((entry) => {
            const item = el('li', 'ledger__item rail-row');
            item.appendChild(el('p', 'ledger__date meta', formatRange(entry.date_range)));

            const body = el('div', 'ledger__body');
            body.appendChild(el('h2', 'entry-title', entry.company));
            body.appendChild(el('p', 'ledger__role', entry.title));
            body.appendChild(el('p', 'ledger__desc', entry.description));
            item.appendChild(body);
            return item;
        }));
        list.hidden = false;
    },
    onError() {
        showError('experience', 'Experience couldn’t load. Refresh the page, or see the same roles on', {
            href: '/resume/',
            text: 'my resume',
        });
    },
});
