import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useLanguage } from '../i18n/LanguageContext.jsx';

// Informative notice only: the public site sets no cookies, so there is nothing to accept
export function CookieBanner() {
    const { t, html } = useLanguage();
    const [show, setShow] = useState(false);

    useEffect(() => {
        let dismissed = null;
        try { dismissed = localStorage.getItem('cookie-consent'); } catch { /* storage unavailable */ }
        if (dismissed) return undefined;
        const timer = setTimeout(() => setShow(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    const dismiss = () => {
        try { localStorage.setItem('cookie-consent', 'dismissed'); } catch { /* storage unavailable */ }
        setShow(false);
    };

    return (
        <div id="cookie-banner" className={`cookie-banner${show ? ' show' : ''}`}>
            <div className="cookie-container">
                <div className="cookie-text"><p dangerouslySetInnerHTML={html('cookie-text')} /></div>
                <div className="cookie-actions">
                    <button id="cookie-accept" className="cookie-btn btn-accept" onClick={dismiss}>{t('cookie-accept')}</button>
                </div>
            </div>
        </div>
    );
}

export function Footer() {
    const { t } = useLanguage();
    return (
        <footer className="site-footer">
            <div className="page mono">
                <span>{t('footer-rights')}</span>
                <Link to="/privacy">{t('footer-privacy')}</Link>
            </div>
        </footer>
    );
}

// Simple header for standalone pages: site name + language switch
export function PageHeader() {
    const { lang, setLang } = useLanguage();
    return (
        <header className="site-header scrolled">
            <div className="page">
                <Link to="/" className="site-name is-full">Matteo Bertotti</Link>
                <div className="lang-switcher">
                    <button
                        type="button"
                        className={`lang-btn${lang === 'it' ? ' active' : ''}`}
                        onClick={() => setLang('it')}
                        aria-pressed={lang === 'it'}
                    >IT</button>
                    <span className="lang-divider">/</span>
                    <button
                        type="button"
                        className={`lang-btn${lang === 'en' ? ' active' : ''}`}
                        onClick={() => setLang('en')}
                        aria-pressed={lang === 'en'}
                    >EN</button>
                </div>
            </div>
        </header>
    );
}
