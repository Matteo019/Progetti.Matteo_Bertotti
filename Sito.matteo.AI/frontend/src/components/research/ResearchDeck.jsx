import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useLanguage } from '../../i18n/LanguageContext.jsx';
import ResearchCard3D from './ResearchCard3D.jsx';
import { useDeckNavigation } from './useDeckNavigation.js';

function EmptyDeck() {
    const { t } = useLanguage();
    return (
        <div className="research-deck is-empty">
            <div className="wallet-card wallet-ghost is-active" aria-hidden="true">
                <span className="wallet-top">
                    <span className="wallet-brand mono">RESEARCH</span>
                    <span className="mono">00 / 00</span>
                </span>
                <span className="wallet-stripes"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>
            </div>
            <div className="research-empty">
                <p>{t('research-empty')}</p>
                <Link to="/#posts" className="arrow-link">{t('research-go-post')}</Link>
            </div>
        </div>
    );
}

export default function ResearchDeck({ chapters, onOpen }) {
    const { t } = useLanguage();
    const { active, go, deckRef, moved, handlers } = useDeckNavigation(chapters.length);
    const frontRef = useRef(null);
    const keepFocus = useRef(false);
    const total = chapters.length;

    // The front card swaps between <button> and <Link>, so React remounts it and focus
    // would drop to <body>: after any change (keys, wheel, drag) put it on the new front card
    useEffect(() => {
        const lost = document.activeElement === document.body || !document.activeElement;
        if (!keepFocus.current && !lost) return;
        keepFocus.current = false;
        frontRef.current?.focus({ preventScroll: true });
    }, [active]);

    const onKeyDown = event => {
        handlers.onKeyDown(event);
        keepFocus.current = event.defaultPrevented;
    };

    // Warm up the front card's cover, if it has one
    useEffect(() => {
        const cover = chapters[active]?.cover;
        if (cover) new Image().src = cover;
    }, [active, chapters]);

    if (total === 0) return <EmptyDeck />;

    return (
        <div className="research-deck-wrap">
            <div
                ref={deckRef}
                className="research-deck"
                style={{ '--stack': Math.min(total - 1, 4) }}
                role="group"
                aria-roledescription="deck"
                aria-label={t('research-deck-label')}
                {...handlers}
                onKeyDown={onKeyDown}
            >
                {chapters.map((chapter, index) => (
                    <ResearchCard3D
                        key={chapter.slug}
                        ref={index === active ? frontRef : undefined}
                        chapter={chapter}
                        index={index}
                        total={total}
                        offset={index - active}
                        isActive={index === active}
                        onSelect={go}
                        onOpen={onOpen}
                        shouldIgnoreClick={moved}
                    />
                ))}
            </div>

            <div className="research-deck-bar mono">
                <span className="research-counter" aria-live="polite">
                    {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                {total > 1 && <span className="research-hint">{t('research-hint')}</span>}
                {total > 1 && (
                    <span className="research-deck-arrows">
                        <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label={t('notebook-prev')}>{'↑'}</button>
                        <button type="button" onClick={() => go(active + 1)} disabled={active === total - 1} aria-label={t('notebook-next')}>{'↓'}</button>
                    </span>
                )}
            </div>
        </div>
    );
}
