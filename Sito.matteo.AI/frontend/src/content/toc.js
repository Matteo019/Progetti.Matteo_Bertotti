import GithubSlugger from 'github-slugger';

// Extracts h2/h3 headings from the Markdown. The slugger is the same one
// rehype-slug uses, so the generated anchors match the rendered headings.
export function extractToc(markdown) {
    const slugger = new GithubSlugger();
    const toc = [];
    let inFence = false;

    for (const line of markdown.split(/\r?\n/)) {
        if (/^\s*```/.test(line)) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;

        const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
        if (!match) continue;

        const text = match[2]
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .trim();

        const id = slugger.slug(text);
        const level = match[1].length;
        if (level === 2 || level === 3) toc.push({ level, text, id });
    }

    return toc;
}
