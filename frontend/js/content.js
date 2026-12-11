// Content loading for the data-driven pages (experience, projects,
// photography, resume).
//
// The backend runs on Render's free tier, which sleeps when idle and can
// take up to a minute to wake. So each page renders straight away from a
// snapshot bundled with the site (/data/<name>.json, refreshed on every
// deploy and daily by the GitHub Pages workflow), then asks the live API
// and re-renders only if the content actually changed.

function loadContent(name, { render, onError }) {
    const state = document.querySelector(`[data-state="${name}"]`);
    let shownKey = null;
    let liveArrived = false;

    function show(data) {
        if (!Array.isArray(data)) {
            throw new Error('Unexpected response shape');
        }
        const key = JSON.stringify(data);
        if (key === shownKey) return;
        shownKey = key;
        if (state) state.hidden = true;
        render(data);
    }

    const fetchJson = (url) =>
        fetch(url, { headers: { Accept: 'application/json' } }).then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        });

    const snapshot = fetchJson(`/data/${name}.json`).then((data) => {
        // Never let an older snapshot replace live data that came back first
        if (!liveArrived) show(data);
    });

    const live = fetchJson(`${API_BASE}/${name}/`).then((data) => {
        liveArrived = true;
        show(data);
    });

    Promise.allSettled([snapshot, live]).then((results) => {
        if (shownKey !== null) return;
        const reason = results.find((r) => r.status === 'rejected');
        console.error(`Could not load ${name}:`, reason && reason.reason);
        if (state) state.hidden = true;
        if (onError) onError();
    });
}

// "June 2025 - Present" -> "June 2025 – Present"
function formatRange(text) {
    return String(text || '').replace(/\s+-\s+/g, ' – ');
}

function slugify(text) {
    return String(text || '')
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function externalLink(href, text) {
    const a = el('a', null, text);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
}

// Appends text to a node, turning bare http(s) URLs into links.
// Everything goes in as text nodes, so database content can't inject markup.
function appendLinkified(parent, text) {
    const pattern = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]]/g;
    let last = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) {
            parent.appendChild(document.createTextNode(text.slice(last, match.index)));
        }
        parent.appendChild(externalLink(match[0], match[0].replace(/^https?:\/\/(www\.)?/, '')));
        last = match.index + match[0].length;
    }
    if (last < text.length) {
        parent.appendChild(document.createTextNode(text.slice(last)));
    }
}

function showError(name, message, link) {
    const box = document.querySelector(`[data-error="${name}"]`);
    if (!box) return;
    box.textContent = message + ' ';
    if (link) {
        const a = el('a', null, link.text);
        a.href = link.href;
        if (/^https?:/.test(link.href)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        }
        box.appendChild(a);
        box.appendChild(document.createTextNode('.'));
    }
    box.hidden = false;
}
