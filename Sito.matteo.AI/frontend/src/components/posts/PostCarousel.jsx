import { useCallback, useRef, useState } from 'react';

import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { ImageLightbox } from './ZoomImage.jsx';

export default function PostCarousel({ images }) {
    const { t } = useLanguage();
    const [index, setIndex] = useState(0);
    const [open, setOpen] = useState(false);
    const drag = useRef(null);
    const moved = useRef(false);
    const total = images.length;
    const current = images[index];
    const close = useCallback(() => setOpen(false), []);

    const prev = () => setIndex(i => Math.max(0, i - 1));
    const next = () => setIndex(i => Math.min(total - 1, i + 1));

    const onPointerDown = event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        drag.current = { x: event.clientX, y: event.clientY };
        moved.current = false;
    };

    const onPointerUp = event => {
        const start = drag.current;
        drag.current = null;
        if (!start) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            moved.current = true;
            if (dx < 0) next();
            else prev();
            setTimeout(() => { moved.current = false; }, 0);
        }
    };

    const onPointerCancel = () => {
        drag.current = null;
        moved.current = false;
    };

    const openImage = () => {
        if (moved.current) {
            moved.current = false;
            return;
        }
        setOpen(true);
    };

    return (
        <div
            className="post-carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label={t('image-gallery')}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
        >
            <button
                type="button"
                className="post-carousel-open"
                onClick={openImage}
                aria-label={t('image-open')}
                aria-haspopup="dialog"
            >
                <img
                    key={`${current.src}-${index}`}
                    className="post-carousel-image"
                    src={current.src}
                    alt={current.alt || ''}
                    loading="lazy"
                    draggable={false}
                />
            </button>

            {total > 1 && (
                <>
                    <button
                        type="button"
                        className="post-carousel-arrow is-prev"
                        onClick={prev}
                        disabled={index === 0}
                        aria-label={t('image-prev')}
                    >{'‹'}</button>
                    <button
                        type="button"
                        className="post-carousel-arrow is-next"
                        onClick={next}
                        disabled={index === total - 1}
                        aria-label={t('image-next')}
                    >{'›'}</button>

                    <div className="post-carousel-dots">
                        {images.map((image, i) => (
                            <button
                                key={`${image.src}-${i}`}
                                type="button"
                                className={`post-carousel-dot${i === index ? ' is-active' : ''}`}
                                aria-current={i === index ? 'true' : undefined}
                                aria-label={t('image-go-to').replace('{n}', i + 1)}
                                onClick={() => setIndex(i)}
                            />
                        ))}
                    </div>
                </>
            )}

            {open && <ImageLightbox src={current.src} alt={current.alt} onClose={close} />}
        </div>
    );
}
