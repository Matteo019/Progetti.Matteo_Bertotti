import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { Footer, PageHeader } from '../components/PageChrome.jsx';
import { chapterForLang, getChapter } from '../content/research.js';
import { extractToc } from '../content/toc.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { usePageMeta } from '../seo.js';
import NotFound from './NotFound.jsx';

const markdownComponents = {
    a({ node, href, children, ...props }) {
        const external = typeof href === 'string' && /^https?:\/\//.test(href);
        return (
            <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...props}
            >
                {children}
            </a>
        );
    },
    img({ node, ...props }) {
        return <img loading="lazy" {...props} />;
    },
};

export default function ResearchChapter() {
    const { slug } = useParams();
    const { lang, t } = useLanguage();
    const chapter = getChapter(slug);
    const content = chapter ? chapterForLang(chapter, lang) : null;
    const toc = useMemo(() => (content ? extractToc(content.body) : []), [content]);

    usePageMeta({
        title: chapter ? `${content?.title || chapter.title} | Matteo Augustinho Bertotti` : t('research-not-found'),
        path: `/research/${slug}`,
        noindex: !chapter,
    });

    if (!chapter || !content) return <NotFound />;

    const missingEnglish = lang === 'en' && !chapter.langs.en;
    const links = [
        ['repo', 'research-repo', content.repo],
        ['code', 'research-code', content.code],
        ['commit', 'research-commit', content.commit],
    ].filter(([, , href]) => href);

    return (
        <>
            <PageHeader />

            <main className="research-page chapter-page">
                <div className="page">
                    <Link to="/research" className="back-link">&larr; {t('research-back')}</Link>

                    <header className="chapter-head">
                        <p className="mono research-kicker">{t('research-kicker')} / {chapter.slug}</p>
                        <h1>{content.title || chapter.title}</h1>
                        {(content.description || chapter.description) && (
                            <p className="chapter-lead">{content.description || chapter.description}</p>
                        )}
                        <div className="chapter-meta">
                            <span className={`research-status is-${chapter.status}`}>
                                {t(`research-status-${chapter.status}`)}
                            </span>
                            {chapter.result && (
                                <span className="research-result mono">{t('research-result')}: {chapter.result}</span>
                            )}
                        </div>
                        {links.length > 0 && (
                            <div className="chapter-links">
                                {links.map(([key, label, href]) => (
                                    <a key={key} className="btn btn-secondary" href={href} target="_blank" rel="noopener noreferrer">
                                        {t(label)}
                                    </a>
                                ))}
                            </div>
                        )}
                        {missingEnglish && <p className="chapter-note">{t('research-en-missing')}</p>}
                    </header>

                    <div className="chapter-layout">
                        <article className="post-body chapter-body">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeSlug]}
                                components={markdownComponents}
                            >
                                {content.body}
                            </ReactMarkdown>
                        </article>

                        {toc.length > 0 && (
                            <aside className="chapter-toc">
                                <p className="mono">{t('research-toc')}</p>
                                <ol>
                                    {toc.map(item => (
                                        <li key={item.id} className={`toc-level-${item.level}`}>
                                            <a href={`#${item.id}`}>{item.text}</a>
                                        </li>
                                    ))}
                                </ol>
                            </aside>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
