import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { lockScroll, unlockScroll } from '../../effects/scrollLock.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import PostsFeed from './PostsFeed.jsx';

const ANIM_MS = 600;

/**
 * "Post" bubble fixed in the corner. Clicking it grows a full-screen panel out of the bubble;
 * the feed scrolls inside the panel. #posts in the URL opens it directly.
 */
export default function Posts({ open, onOpenChange }) {
    const { t } = useLanguage();
    const bubbleRef = useRef(null);
    const closeRef = useRef(null);
    const [mounted, setMounted] = useState(false); // panel in the DOM
    const [expanded, setExpanded] = useState(false); // circle fully grown
    const [origin, setOrigin] = useState({ x: 48, y: 48 });

    // The panel grows from the centre of the bubble
    useEffect(() => {
        if (!open) return undefined;
        const rect = bubbleRef.current?.getBoundingClientRect();
        if (rect) setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
        setMounted(true);
        const frame = requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
        const focus = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), ANIM_MS);
        return () => { cancelAnimationFrame(frame); clearTimeout(focus); };
    }, [open]);

    useEffect(() => {
        if (open || !mounted) return undefined;
        setExpanded(false);
        const timer = setTimeout(() => {
            setMounted(false);
            bubbleRef.current?.focus({ preventScroll: true });
        }, ANIM_MS);
        return () => clearTimeout(timer);
    }, [open, mounted]);

    // The page behind stays still while the panel is in the DOM: only the panel scrolls
    useEffect(() => {
        if (!mounted) return undefined;
        lockScroll();
        return unlockScroll;
    }, [mounted]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') onOpenChange(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onOpenChange]);

    const panelStyle = {
        clipPath: `circle(${expanded ? '150%' : '0px'} at ${origin.x}px ${origin.y}px)`,
    };

    return (
        <>
            <button
                ref={bubbleRef}
                type="button"
                className={`posts-bubble${open ? ' is-open' : ''}`}
                onClick={() => onOpenChange(true)}
                aria-haspopup="dialog"
                aria-expanded={open}
            >
                {t('posts-title')}
            </button>

            {mounted && createPortal(
                <div className="posts-panel" style={panelStyle} role="dialog" aria-modal="true" aria-labelledby="posts-panel-title">
                    <header className="posts-panel-header">
                        <h2 id="posts-panel-title">{t('posts-title')}</h2>
                        <button ref={closeRef} type="button" className="posts-panel-close" aria-label={t('modal-close')}
                            onClick={() => onOpenChange(false)}>&times;</button>
                    </header>

                    <div className="posts-panel-scroll">
                        <div className="posts-panel-inner">
                            <PostsFeed />
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}
