// Build-time index of the bilingual research notebooks.
// Authoring: add <slug>.it.md and <slug>.en.md inside ./research/.
// Slugs must be lowercase letters, digits and hyphens.
const files = import.meta.glob('./research/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
});

const RESERVED = new Set(['post', 'admin', 'api', 'research', 'raccolta']);
const STATUSES = new Set(['planned', 'in-progress', 'completed']);

function parseFrontmatter(raw) {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
    if (!match) return { data: {}, body: raw };

    const data = {};
    for (const line of match[1].split(/\r?\n/)) {
        const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim());
        if (!m) continue;

        const key = m[1];
        let value = m[2].trim();
        if (!value) {
            data[key] = '';
            continue;
        }
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        } else if (value.startsWith('[') && value.endsWith(']')) {
            value = value
                .slice(1, -1)
                .split(',')
                .map(part => part.trim().replace(/^["']|["']$/g, ''))
                .filter(Boolean);
        }
        data[key] = value;
    }

    return { data, body: raw.slice(match[0].length) };
}

function normalizeSlug(value) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function fileInfo(path) {
    const name = path.split('/').pop();
    const match = /^(.+)\.(it|en)\.md$/i.exec(name);
    if (!match) return null;
    return { slug: normalizeSlug(match[1]), lang: match[2].toLowerCase() };
}

function toChapter(slug, langs) {
    const primary = langs.it || langs.en || {};
    const data = primary;
    const status = STATUSES.has(data.status) ? data.status : 'planned';

    return {
        slug,
        langs,
        title: data.title || slug,
        description: data.description || '',
        status,
        result: data.result || '',
        order: Number(data.order ?? 999),
        date: data.date || '',
        tags: Array.isArray(data.tags) ? data.tags : [],
        color: data.color || data.accent || '',
        cover: data.cover || '',
    };
}

const bySlug = new Map();
for (const [path, raw] of Object.entries(files)) {
    const info = fileInfo(path);
    if (!info) continue;
    if (info.slug.startsWith('_') || info.slug === 'readme') continue;
    if (RESERVED.has(info.slug)) continue;

    const { data, body } = parseFrontmatter(raw);
    const entry = bySlug.get(info.slug) || { slug: info.slug, langs: {} };
    entry.langs[info.lang] = { ...data, body };
    bySlug.set(info.slug, entry);
}

export const chapters = [...bySlug.values()]
    .map(entry => toChapter(entry.slug, entry.langs))
    .sort((a, b) => a.order - b.order
        || (b.date || '').localeCompare(a.date || '')
        || a.title.localeCompare(b.title));

export function getChapter(slug) {
    return chapters.find(chapter => chapter.slug === slug) || null;
}

export function chapterForLang(chapter, lang) {
    return chapter.langs[lang] || chapter.langs.it || chapter.langs.en || null;
}
