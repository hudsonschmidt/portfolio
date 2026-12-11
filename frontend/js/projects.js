// Projects page: the current project first, then newest first (highest id
// first, by convention).
//
// Descriptions are plain text from the database. Blank lines separate
// paragraphs, and a line like "GitHub: https://..." becomes a link under
// the description instead of a raw URL in the text.

const LINK_LINE = /^\s*([^:\n]{1,40}):\s*(https?:\/\/\S+)\s*$/;

// Pinned to the top of the list; the intro on projects/index.html names it too.
const CURRENT_PROJECT = 'homebound';

function parseDescription(text) {
    const links = [];
    const paragraphs = [];

    String(text || '').split(/\n\s*\n/).forEach((block) => {
        const lines = [];
        block.split('\n').forEach((line) => {
            const match = line.match(LINK_LINE);
            if (match) {
                links.push({ label: match[1].trim(), url: match[2] });
            } else if (line.trim()) {
                lines.push(line.trim());
            }
        });
        if (lines.length) paragraphs.push(lines.join(' '));
    });

    return { paragraphs, links };
}

function renderProject(project) {
    const article = el('article', 'project');
    article.id = slugify(project.name);

    const media = el('div', 'project__media');
    const img = document.createElement('img');
    img.src = project.img;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('load', () => {
        // Square-ish images are logos: letterbox instead of cropping them
        if (img.naturalWidth / img.naturalHeight < 1.4) {
            media.classList.add('is-logo');
        }
    });
    img.addEventListener('error', () => {
        media.classList.add('is-missing');
        img.remove();
    });
    media.appendChild(img);
    article.appendChild(media);

    const body = el('div', 'project__body');
    body.appendChild(el('p', 'meta', formatRange(project.date)));
    body.appendChild(el('h2', 'entry-title', project.name));

    const { paragraphs, links } = parseDescription(project.desc);
    const prose = el('div', 'prose');
    paragraphs.forEach((text) => {
        const p = el('p');
        appendLinkified(p, text);
        prose.appendChild(p);
    });
    body.appendChild(prose);

    if (links.length) {
        const list = el('ul', 'link-list');
        list.setAttribute('aria-label', `${project.name} links`);
        links.forEach(({ label, url }) => {
            const li = el('li');
            li.appendChild(externalLink(url, label));
            list.appendChild(li);
        });
        body.appendChild(list);
    }

    article.appendChild(body);
    return article;
}

let scrolledToHash = false;

loadContent('projects', {
    render(projects) {
        const container = document.getElementById('project-list');
        const isCurrent = (p) => slugify(p.name) === CURRENT_PROJECT;
        const sorted = [...projects].sort((a, b) =>
            (isCurrent(b) - isCurrent(a)) || (Number(b.id) - Number(a.id)));
        container.replaceChildren(...sorted.map(renderProject));
        container.hidden = false;

        // Links like /projects/#homebound point at cards that didn't exist
        // when the browser first looked for the anchor.
        if (!scrolledToHash && location.hash.length > 1) {
            scrolledToHash = true;
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) target.scrollIntoView();
        }
    },
    onError() {
        showError('projects', 'Projects couldn’t load. Refresh the page, or see the highlights on', {
            href: '/resume/',
            text: 'my resume',
        });
    },
});
