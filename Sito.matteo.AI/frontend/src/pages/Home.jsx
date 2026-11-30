import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import Hero from '../components/Hero.jsx';
import Navbar from '../components/Navbar.jsx';
import { CookieBanner, Footer } from '../components/PageChrome.jsx';
import Posts from '../components/posts/Posts.jsx';
import Projects from '../components/projects/Projects.jsx';
import { Certifications, Contact, Education, Experience, Skills } from '../components/Sections.jsx';
import { initScrollReveal } from '../effects/pageEffects.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { usePageMeta } from '../seo.js';

// Research deck: a blurred overlay on top of the home, loaded on first open
const ResearchOverlay = lazy(() => import('../components/research/ResearchOverlay.jsx'));

export default function Home() {
    const { pathname, hash } = useLocation();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const researchOpen = pathname === '/research';
    const closeResearch = useCallback(() => navigate('/'), [navigate]);

    usePageMeta(researchOpen
        ? { title: `${t('research-title')} | Matteo Augustinho Bertotti`, path: '/research' }
        : { title: 'Matteo Augustinho Bertotti | AI & Software Developer', path: '/' });
    const rootRef = useRef(null);
    const [postsOpen, setPostsOpen] = useState(() => window.location.hash === '#posts');

    // #posts in the address bar mirrors the open panel, so the link can be shared
    const setPosts = useCallback((open) => {
        setPostsOpen(open);
        const url = open ? '#posts' : window.location.pathname + window.location.search;
        window.history.replaceState(null, '', url);
    }, []);

    // In-app links to /#posts (e.g. from the Research overlay) open the panel too
    useEffect(() => { if (hash === '#posts') setPostsOpen(true); }, [hash]);

    useEffect(() => initScrollReveal(rootRef.current), []);

    // Deep links like /#projects: scroll once the sections exist
    useEffect(() => {
        const hash = window.location.hash;
        if (hash && hash !== '#posts') document.querySelector(hash)?.scrollIntoView();
    }, []);

    return (
        <div ref={rootRef}>
            <Navbar />
            <main>
                <Hero />
                <Experience />
                <Projects />
                <Education />
                <Skills />
                <Certifications />
                <Contact />
            </main>
            <Posts open={postsOpen} onOpenChange={setPosts} />
            {researchOpen && (
                <Suspense fallback={null}>
                    <ResearchOverlay onClose={closeResearch} />
                </Suspense>
            )}
            <CookieBanner />
            <Footer />
        </div>
    );
}
