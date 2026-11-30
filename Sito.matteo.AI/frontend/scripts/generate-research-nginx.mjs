import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(scriptDir, '..', 'src', 'content', 'research');
const output = process.argv[2] || path.join(scriptDir, '..', 'dist', 'research-slugs.conf');
// Optional: built sitemap to extend with one <url> per chapter
const sitemap = process.argv[3] || path.join(scriptDir, '..', 'dist', 'sitemap.xml');

const RESERVED = new Set(['post', 'admin', 'api', 'research', 'raccolta']);

function normalizeSlug(value) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

let files = [];
try {
    files = await readdir(contentDir);
} catch {
    // No content folder yet: the snippet stays empty and nginx keeps returning 404.
}

const slugs = [...new Set(
    files
        .map(name => /^(.+)\.(it|en)\.md$/i.exec(name))
        .filter(Boolean)
        .map(match => normalizeSlug(match[1]))
        .filter(slug => slug && !slug.startsWith('_') && slug !== 'readme' && !RESERVED.has(slug)),
)].sort();

const lines = ['# Generated from src/content/research at build time. Do not edit manually.'];
for (const slug of slugs) {
    lines.push('');
    lines.push(`location = /research/${slug} {`);
    lines.push('    add_header Cache-Control "no-cache" always;');
    lines.push('    include /etc/nginx/snippets/security-headers.conf;');
    lines.push(`    sub_filter '</head>' '<link rel="canonical" href="https://matteobertotti.tech/research/${slug}"></head>';`);
    lines.push('    sub_filter_once on;');
    lines.push('    try_files /index.html =404;');
    lines.push('}');
}

await writeFile(output, lines.join('\n') + '\n');
console.log(`research: ${slugs.length} chapter(s) -> ${output}`);

try {
    const xml = await readFile(sitemap, 'utf8');
    const urls = slugs
        .map(slug => [
            '    <url>',
            `        <loc>https://matteobertotti.tech/research/${slug}</loc>`,
            '        <changefreq>monthly</changefreq>',
            '        <priority>0.6</priority>',
            '    </url>',
        ].join('\n') + '\n')
        .join('');
    await writeFile(sitemap, xml.replace('</urlset>', urls + '</urlset>'));
} catch {
    // No built sitemap (e.g. running outside a build): nothing to extend.
}
