// Resume page: the API returns [resume, cv], each {link, last_updated}.
let documents = [];

function showDocument(index) {
    const entry = documents[index];
    if (!entry) return;

    // Entries are {link, last_updated}, but may be bare URL strings if an
    // older backend version is still deployed.
    const url = typeof entry === 'string' ? entry : entry.link;
    const updated = (entry && entry.last_updated) || '';
    const label = index === 0 ? 'Resume' : 'CV';

    const frame = document.getElementById('doc-frame');
    frame.title = `${label} (PDF)`;
    frame.src = `${url}#view=FitH`;

    document.getElementById('doc-open').href = url;
    document.getElementById('doc-open-mobile').href = url;

    const meta = document.getElementById('doc-updated');
    meta.textContent = updated ? `Last updated ${updated}` : '';
    meta.hidden = !updated;

    document.querySelectorAll('[role="tab"]').forEach((tab) => {
        const selected = Number(tab.dataset.index) === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
    });
}

function initTabs() {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    tabs.forEach((tab, i) => {
        tab.hidden = !documents[Number(tab.dataset.index)];
        tab.addEventListener('click', () => showDocument(Number(tab.dataset.index)));
        tab.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
            next.focus();
            next.click();
        });
    });
}

let tabsReady = false;

loadContent('resume', {
    render(data) {
        documents = data;
        if (!documents.length) {
            showError('resume', 'No documents are posted right now. Reach me on', {
                href: 'https://www.linkedin.com/in/hudson-schmidt',
                text: 'LinkedIn',
            });
            return;
        }
        if (!tabsReady) {
            initTabs();
            tabsReady = true;
        }
        const selected = document.querySelector('[role="tab"][aria-selected="true"]');
        showDocument(selected ? Number(selected.dataset.index) : 0);
        document.getElementById('doc-view').hidden = false;
    },
    onError() {
        showError('resume', 'The resume couldn’t load. Refresh the page, or reach me on', {
            href: 'https://www.linkedin.com/in/hudson-schmidt',
            text: 'LinkedIn',
        });
    },
});
