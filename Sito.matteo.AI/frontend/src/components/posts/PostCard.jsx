import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { imageUrl } from '../../api.js';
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

export default function PostCard({ post, lang }) {
    return (
        <article className="post-card">
            <header className="post-header">
                <img className="post-avatar" src="/images/profile.webp" alt="" width="40" height="40" />
                <div>
                    <p className="post-author">Matteo Augustinho Bertotti</p>
                    <time className="post-date" dateTime={post.created_at}>{formatDate(post.created_at, lang)}</time>
                </div>
            </header>
            <PostBody body={post.body} />
            {post.image && (
                <ZoomImage className="post-image" src={imageUrl(post.image)} alt="" />
            )}
        </article>
    );
}
