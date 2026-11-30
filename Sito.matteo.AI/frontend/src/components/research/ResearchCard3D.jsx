import { forwardRef, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useLanguage } from '../../i18n/LanguageContext.jsx';

const NAMED_COLORS = {
    clay: '#b9532c',
    green: '#1a5c38',
    sage: '#2d8c4e',
    ochre: '#b08a3e',
};
const FALLBACK = ['#1a5c38', '#b9532c', '#2d8c4e', '#b08a3e'];

export function cardColor(chapter, index) {
    const value = chapter.color?.toLowerCase();
    if (value && NAMED_COLORS[value]) return NAMED_COLORS[value];
    if (value && /^#[0-9a-f]{3,8}$/i.test(value)) return value;
    return FALLBACK[index % FALLBACK.length];
}

// Light card colors get dark ink, dark ones get cream
function isLight(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = [...h].map(c => c + c).join('');
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
        .map(c => (c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));
    return .2126 * r + .7152 * g + .0722 * b > .4;
}

function formatDate(value, lang) {
    if (!value) return '';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'it-IT', { month: 'short', year: 'numeric' });
}

const ResearchCard3D = forwardRef(function ResearchCard3D(
    { chapter, index, total, offset, isActive, onSelect, onOpen, shouldIgnoreClick },
    ref,
) {
    const { lang, t } = useLanguage();
    const tiltFrame = useRef(0);
    const content = chapter.langs[lang] || chapter.langs.it || chapter.langs.en;
    const title = content?.title || chapter.title;
    const description = content?.description || chapter.description;
    const color = cardColor(chapter, index);
    const number = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const status = t(`research-status-${chapter.status}`);

    const style = {
        '--card-color': color,
        '--offset': offset,
        '--depth': Math.abs(offset),
        zIndex: 100 - Math.abs(offset),
        ...(chapter.cover ? { '--card-cover': `url("${chapter.cover}")` } : {}),
    };
    const className = [
        'wallet-card',
        isActive ? 'is-active' : 'is-behind',
        offset > 0 && offset <= 4 ? 'is-visible' : '',
        offset < 0 ? 'is-gone' : '',
        offset > 4 ? 'is-hidden' : '',
        // A cover sits under a dark overlay, so its ink is always light
        !chapter.cover && isLight(color) ? 'ink-dark' : 'ink-light',
        chapter.cover ? 'has-cover' : '',
    ].filter(Boolean).join(' ');

    // Small pointer tilt on the front card, one style write per frame
    const onPointerMove = event => {
        if (!isActive || event.pointerType !== 'mouse') return;
        const el = event.currentTarget;
        const { left, top, width, height } = el.getBoundingClientRect();
        const x = (event.clientX - left) / width - .5;
        const y = (event.clientY - top) / height - .5;
        cancelAnimationFrame(tiltFrame.current);
        tiltFrame.current = requestAnimationFrame(() => {
            el.style.setProperty('--tilt-x', `${(-y * 8).toFixed(2)}deg`);
            el.style.setProperty('--tilt-y', `${(x * 8).toFixed(2)}deg`);
            el.style.setProperty('--sheen-x', `${((x + .5) * 100).toFixed(1)}%`);
        });
    };
    const onPointerLeave = event => {
        cancelAnimationFrame(tiltFrame.current);
        const el = event.currentTarget;
        el.style.removeProperty('--tilt-x');
        el.style.removeProperty('--tilt-y');
        el.style.removeProperty('--sheen-x');
    };

    const face = (
        <>
            <span className="wallet-sheen" aria-hidden="true" />

            <span className="wallet-top">
                <span className="wallet-brand mono">RESEARCH</span>
                <span className={`wallet-status mono is-${chapter.status}`}>
                    <span className="wallet-status-dot" aria-hidden="true" />
                    {status}
                </span>
            </span>

            <span className="wallet-title">{title}</span>

            <span className="wallet-fields">
                {description && <span className="wallet-desc">{description}</span>}
                {chapter.result && <span className="wallet-result mono">{chapter.result}</span>}
                {chapter.tags.length > 0 && (
                    <span className="wallet-tags mono">
                        {chapter.tags.slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}
                    </span>
                )}
            </span>

            <span className="wallet-bottom">
                <span className="wallet-meta mono">
                    <span>{number}</span>
                    {chapter.date && <span>{formatDate(chapter.date, lang)}</span>}
                </span>
                <span className="wallet-stripes" aria-hidden="true">
                    {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
                </span>
                {isActive && <span className="wallet-open mono">{t('research-open')} {'↗'}</span>}
            </span>
        </>
    );

    const label = `${title}. ${status}${chapter.result ? `. ${chapter.result}` : ''}`;

    if (isActive) {
        return (
            <Link
                ref={ref}
                to={`/research/${chapter.slug}`}
                className={className}
                style={style}
                aria-current="true"
                aria-label={`${t('research-open')}: ${label}`}
                onClick={event => {
                    if (shouldIgnoreClick()) { event.preventDefault(); return; }
                    if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    onOpen(chapter.slug, event.currentTarget.getBoundingClientRect(), color);
                }}
                onPointerMove={onPointerMove}
                onPointerLeave={onPointerLeave}
                draggable={false}
            >
                {face}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={className}
            style={style}
            tabIndex={-1}
            aria-hidden={offset < 0 || offset > 4 ? 'true' : undefined}
            aria-label={`${t('research-select')}: ${label}`}
            onClick={() => { if (!shouldIgnoreClick()) onSelect(index); }}
        >
            {face}
        </button>
    );
});

export default ResearchCard3D;
