import { useCallback, useEffect, useState } from 'react';

import { api } from '../../api.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import PostCard from './PostCard.jsx';

const PAGE = 6;

function usePostsFeed(enabled) {
    const [posts, setPosts] = useState([]);
    const [total, setTotal] = useState(0);
    const [status, setStatus] = useState('idle'); // idle | loading | ready | error

    const load = useCallback(async (offset) => {
        setStatus('loading');
        try {
            const page = await api.publishedPosts(offset, PAGE);
            setPosts(prev => (offset === 0 ? page.items : [...prev, ...page.items]));
            setTotal(page.total);
            setStatus('ready');
        } catch {
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        if (enabled && status === 'idle') load(0);
    }, [enabled, status, load]);

    return { posts, total, status, loadMore: () => load(posts.length) };
}

export default function PostsFeed({ enabled = true }) {
    const { lang, t } = useLanguage();
    const feed = usePostsFeed(enabled);

    return (
        <div className="posts-feed">
            {feed.posts.map(post => <PostCard key={post.id} post={post} lang={lang} />)}
            {feed.status === 'ready' && feed.posts.length === 0 && <p className="posts-message">{t('posts-empty')}</p>}
            {feed.status === 'error' && <p className="posts-message">{t('posts-error')}</p>}
            {feed.status === 'loading' && <p className="posts-message">{t('posts-loading')}</p>}
            {feed.status === 'ready' && feed.posts.length < feed.total && (
                <div className="posts-more">
                    <button className="btn btn-secondary" onClick={feed.loadMore}>{t('posts-more')}</button>
                </div>
            )}
        </div>
    );
}
