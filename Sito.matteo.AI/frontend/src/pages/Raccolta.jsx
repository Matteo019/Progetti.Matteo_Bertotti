import { Link } from 'react-router-dom';

import { Footer, PageHeader } from '../components/PageChrome.jsx';
import { chapters } from '../content/raccolta.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { usePageMeta } from '../seo.js';

// A little paper palette, used when a chapter has no `color` in its frontmatter
const CARD_COLORS = ['#b9532c', '#1a5c38', '#2d8c4e', '#b08a3e'];
const NAMED_COLORS = {
    clay: '#b9532c',
    green: '#1a5c38',
    sage: '#2d8c4e',
    ochre: '#b08a3e',
};

function cardColor(chapter, index) {
    const value = chapter.color?.toLowerCase();
    if (value) return NAMED_COLORS[value] || chapter.color;
    return CARD_COLORS[index % CARD_COLORS.length];
}

function ResearchIndex() {
    const { lang, t } = useLanguage();

    if (chapters.length === 0) {
        return (
            <div className="raccolta-empty">
                <p>{t('raccolta-empty')}</p>
                <Link to="/#posts" className="arrow-link">{t('raccolta-go-post')}</Link>
            </div>
        );
    }

    return (
        <div className="research-grid">
            {chapters.map((chapter, index) => {
                const content = chapter.langs[lang] || chapter.langs.it || chapter.langs.en;
                const color = cardColor(chapter, index);

                return (
                    <Link
                        key={chapter.slug}
                        to={`/raccolta/${chapter.slug}`}
                        className="research-card"
                        style={{ '--card-accent': color }}
                    >
                        <span className="research-card-layer layer-1" aria-hidden="true" />
                        <span className="research-card-layer layer-2" aria-hidden="true" />

                        <div className="research-card-body">
                            <header className="research-card-head">
                                <span className="research-card-num mono">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <span className={`research-status is-${chapter.status}`}>
                                    {t(`raccolta-status-${chapter.status}`)}
                                </span>
                            </header>

                            <h2 className="research-card-title">{content?.title || chapter.title}</h2>
                            <p className="research-card-desc">{content?.description || chapter.description}</p>

                            <div className="research-card-foot">
                                {chapter.result ? (
                                    <span className="research-card-result mono">{chapter.result}</span>
                                ) : <span />}
                                <span className="research-card-arrow" aria-hidden="true">{'\u2197'}</span>
                            </div>

                            {chapter.tags.length > 0 && (
                                <div className="research-card-tags mono">
                                    {chapter.tags.slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}
                                </div>
                            )}
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}

export default function Raccolta() {
    const { t } = useLanguage();

    usePageMeta({
        title: `${t('raccolta-title')} | Matteo Augustinho Bertotti`,
        path: '/raccolta',
    });

    return (
        <>
            <PageHeader />

            <main className="raccolta-page">
                <div className="page">
                    <Link to="/" className="back-link">&larr; {t('raccolta-back')}</Link>

                    <header className="raccolta-head">
                        <p className="mono raccolta-kicker">{t('raccolta-kicker')}</p>
                        <h1>{t('raccolta-title')}</h1>
                        <p className="raccolta-lead">{t('raccolta-lead')}</p>
                    </header>

                    <section aria-label={t('raccolta-title')}>
                        <ResearchIndex />
                    </section>
                </div>
            </main>

            <Footer />
        </>
    );
}
