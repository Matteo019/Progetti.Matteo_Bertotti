import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { imageUrl } from '../../api.js';
import PostCarousel from './PostCarousel.jsx';
import ZoomImage from './ZoomImage.jsx';

// Markdown is rendered without raw HTML; links open in a new tab.
// Inline images are allowed and open in the same full-screen viewer as the cover.
const components = {
    a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
    img: ({ node, ...props }) => <ZoomImage {...props} />,
};

export function PostBody({ body }) {
    return (
        <div className="post-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {body}
            </ReactMarkdown>
        </div>
    );
}

export function formatDate(iso, lang) {
    return new Date(iso).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', {
        day: 'numeric', month: 'long', year: 'numeric',
    });
}

// A standalone Markdown image line becomes a carousel slide, not body content.
const IMAGE_LINE = /^\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;

function splitBodyImages(body) {
    const images = [];
    const text = body
        .split(/\r?\n/)
        .filter(line => {
            const match = IMAGE_LINE.exec(line);
            if (!match) return true;
            images.push({ src: match[2], alt: match[1] });
            return false;
        })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return { text, images };
}

export default function PostCard({ post, lang }) {
    const { text, images: inlineImages } = splitBodyImages(post.body);
    const images = [
        ...(post.image ? [{ src: imageUrl(post.image), alt: '' }] : []),
        ...inlineImages,
    ];

    return (
        <article className="post-card">
            <header className="post-header">
                <img className="post-avatar" src="/images/profile.webp" alt="" width="40" height="40" />
                <div>
                    <p className="post-author">Matteo Augustinho Bertotti</p>
                    <time className="post-date" dateTime={post.created_at}>{formatDate(post.created_at, lang)}</time>
                </div>
            </header>
            <PostBody body={text} />
            {images.length > 0 && <PostCarousel images={images} />}
        </article>
    );
}
