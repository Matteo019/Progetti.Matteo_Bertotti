import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { lockScroll, unlockScroll } from '../../effects/scrollLock.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export function ImageLightbox({ src, alt, onClose }) {
    const { t } = useLanguage();
    const closeRef = useRef(null);

    useEffect(() => {
        const previous = document.activeElement;
        lockScroll();
        closeRef.current?.focus({ preventScroll: true });

        // Capture phase: Esc closes only the lightbox, not the post panel behind it
        const onKey = event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopImmediatePropagation();
                onClose();
                return;
            }
            if (event.key === 'Tab') {
                event.preventDefault();
                closeRef.current?.focus();
            }
        };
        document.addEventListener('keydown', onKey, true);

        return () => {
            document.removeEventListener('keydown', onKey, true);
            unlockScroll();
            previous?.focus?.({ preventScroll: true });
        };
    }, [onClose]);

    return createPortal(
        <div
            className="image-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={t('image-viewer')}
            onClick={event => { if (event.target === event.currentTarget) onClose(); }}
        >
            <button
                ref={closeRef}
                type="button"
                className="image-lightbox-close"
                onClick={onClose}
                aria-label={t('image-close')}
            >{'×'}</button>
            <img src={src} alt={alt || ''} draggable={false} />
        </div>,
        document.body,
    );
}

// Wraps an image in a button: click/tap opens it full screen.
export default function ZoomImage({ src, alt = '', className = '', loading = 'lazy', ...props }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);

    return (
        <>
            <button
                type="button"
                className="zoom-image-button"
                onClick={() => setOpen(true)}
                aria-label={t('image-open')}
                aria-haspopup="dialog"
            >
                <img {...props} src={src} alt={alt} className={className} loading={loading} />
                <span className="zoom-image-hint" aria-hidden="true">{'\u2922'}</span>
            </button>
            {open && <ImageLightbox src={src} alt={alt} onClose={close} />}
        </>
    );
}
