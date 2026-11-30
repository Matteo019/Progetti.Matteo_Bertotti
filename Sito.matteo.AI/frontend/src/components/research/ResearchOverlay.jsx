import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

import { chapters } from '../../content/research.js';
import { lockScroll, unlockScroll } from '../../effects/scrollLock.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import ResearchDeck from './ResearchDeck.jsx';

const CLOSE_MS = 320;
const GROW_MS = 600;
const FOCUSABLE = 'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

// The research deck floats over the home page, which stays visible behind a blur.
// It is driven by the /research route: closing goes back to "/".
export default function ResearchOverlay({ onClose }) {
    const { t } = useLanguage();
    const [visible, setVisible] = useState(false);
    const overlayRef = useRef(null);
    const navigate = useNavigate();
    const [grow, setGrow] = useState(null); // { rect, color, full }

    // Like the Post bubble: the front card grows to fill the screen, fades into the page
    // background, and only then the paper opens underneath
    const openPaper = useCallback((slug, rect, color) => {
        const go = () => {
            navigate(`/research/${slug}`);
            window.scrollTo(0, 0);
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return; }
        setGrow({ rect, color, full: false });
        requestAnimationFrame(() => requestAnimationFrame(() => setGrow(g => g && { ...g, full: true })));
        setTimeout(go, GROW_MS);
    }, [navigate]);

    const close = useCallback(() => {
        setVisible(false);
        setTimeout(onClose, CLOSE_MS);
    }, [onClose]);

    useEffect(() => {
        lockScroll();
        const previous = document.activeElement;
        const frame = requestAnimationFrame(() => setVisible(true));
        const focus = setTimeout(() => {
            const target = overlayRef.current?.querySelector('.wallet-card.is-active, .research-overlay-close');
            target?.focus({ preventScroll: true });
        }, 80);
        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(focus);
            unlockScroll();
            previous?.focus?.({ preventScroll: true });
        };
    }, []);

    // Escape closes, Tab stays inside the dialog
    useEffect(() => {
        const onKey = event => {
            if (event.key === 'Escape') { close(); return; }
            if (event.key !== 'Tab' || !overlayRef.current) return;
            const items = [...overlayRef.current.querySelectorAll(FOCUSABLE)]
                .filter(el => el.getClientRects().length > 0);
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
            else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [close]);

    return createPortal(
        <div
            ref={overlayRef}
            className={`research-overlay${visible ? ' active' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="research-overlay-title"
            onClick={event => {
                // Empty space closes; the deck and its controls don't
                if (!event.target.closest('.research-deck, .research-deck-bar, .research-overlay-head, .research-empty')) close();
            }}
        >
            <div className="research-overlay-inner">
                <header className="research-overlay-head">
                    <div>
                        <p className="mono research-kicker">{t('research-kicker')}</p>
                        <h2 id="research-overlay-title">{t('research-title')}</h2>
                    </div>
                    <button type="button" className="research-overlay-close" onClick={close} aria-label={t('research-close')}>
                        <span aria-hidden="true">{'×'}</span>
                    </button>
                </header>

                <ResearchDeck chapters={chapters} onOpen={openPaper} />
            </div>

            {grow && (
                <div
                    className={`research-grow${grow.full ? ' is-full' : ''}`}
                    aria-hidden="true"
                    style={{
                        '--grow-color': grow.color,
                        clipPath: grow.full
                            ? 'inset(0 round 0px)'
                            : `inset(${grow.rect.top}px ${innerWidth - grow.rect.right}px ${innerHeight - grow.rect.bottom}px ${grow.rect.left}px round 26px)`,
                    }}
                />
            )}
        </div>,
        document.body,
    );
}
