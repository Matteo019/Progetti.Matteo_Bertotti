import { Link } from 'react-router-dom';

import { Footer, PageHeader } from '../components/PageChrome.jsx';
import PostsFeed from '../components/posts/PostsFeed.jsx';
import { chapters } from '../content/raccolta.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { usePageMeta } from '../seo.js';

function ResearchIndex() {
    const { lang, t } = useLanguage();

    if (chapters.length === 0) {
        return (
            <div className="raccolta-empty">
                <p>{t('raccolta-empty')}</p>
                <Link to="/raccolta/post" className="arrow-link">{t('raccolta-go-post')}</Link>
            </div>
        );
    }

    return (
        <div className="research-list">
            {chapters.map((chapter, index) => {
                const content = chapter.langs[lang] || chapter.langs.it || chapter.langs.en;
                return (
                    <Link key={chapter.slug} to={`/raccolta/${chapter.slug}`} className="work-item research-item">
                        <span className="work-num mono">{String(index + 1).padStart(2, '0')}</span>
                        <div className="work-main">
                            <h2 className="work-title">
                                {content?.title || chapter.title}
                                <span className="arrow" aria-hidden="true">{' \u2197'}</span>
                            </h2>
                            <p className="work-desc">{content?.description || chapter.description}</p>
                            {chapter.result && (
                                <p className="research-result mono">{t('raccolta-result')}: {chapter.result}</p>
                            )}
                        </div>
                        <div className="research-meta">
                            <span className={`research-status is-${chapter.status}`}>
                                {t(`raccolta-status-${chapter.status}`)}
                            </span>
                            {chapter.tags.length > 0 && (
                                <span className="work-tags mono">{chapter.tags.slice(0, 3).join(' \u00b7 ')}</span>
                            )}
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}

export default function Raccolta({ tab = 'research' }) {
    const { t } = useLanguage();
    const isPost = tab === 'post';
    const path = isPost ? '/raccolta/post' : '/raccolta';

    usePageMeta({
        title: `${isPost ? t('raccolta-tab-post') : t('raccolta-title')} | Matteo Augustinho Bertotti`,
        path,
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

                    <nav className="raccolta-tabs" aria-label={t('raccolta-title')}>
                        <Link
                            to="/raccolta"
                            className={!isPost ? 'is-active' : undefined}
                            aria-current={!isPost ? 'page' : undefined}
                        >
                            {t('raccolta-tab-research')}
                        </Link>
                        <Link
                            to="/raccolta/post"
                            className={isPost ? 'is-active' : undefined}
                            aria-current={isPost ? 'page' : undefined}
                        >
                            {t('raccolta-tab-post')}
                        </Link>
                    </nav>

                    {isPost ? (
                        <section className="raccolta-posts" aria-label={t('raccolta-tab-post')}>
                            <PostsFeed />
                        </section>
                    ) : (
                        <section aria-label={t('raccolta-tab-research')}>
                            <ResearchIndex />
                        </section>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}
