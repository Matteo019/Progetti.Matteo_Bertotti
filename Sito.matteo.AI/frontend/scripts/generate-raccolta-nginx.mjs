import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(scriptDir, '..', 'src', 'content', 'raccolta');
const output = process.argv[2] || path.join(scriptDir, '..', 'dist', 'raccolta-slugs.conf');

const RESERVED = new Set(['post', 'admin', 'api', 'raccolta']);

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

const lines = ['# Generated from src/content/raccolta at build time. Do not edit manually.'];
for (const slug of slugs) {
    lines.push('');
    lines.push(`location = /raccolta/${slug} {`);
    lines.push('    add_header Cache-Control "no-cache" always;');
    lines.push('    include /etc/nginx/snippets/security-headers.conf;');
    lines.push(`    sub_filter '</head>' '<link rel="canonical" href="https://matteobertotti.tech/raccolta/${slug}"></head>';`);
    lines.push('    sub_filter_once on;');
    lines.push('    try_files /index.html =404;');
    lines.push('}');
}

await writeFile(output, lines.join('\n') + '\n');
console.log(`raccolta: ${slugs.length} chapter(s) -> ${output}`);
