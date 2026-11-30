import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';

import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';

// The admin panel is only for me: keep it out of the public bundle
const Admin = lazy(() => import('./pages/Admin.jsx'));
const ResearchChapter = lazy(() => import('./pages/ResearchChapter.jsx'));

// Old section name: nginx answers 301, this covers client-side navigation and dev
function LegacyChapter() {
    const { slug } = useParams();
    return <Navigate to={`/research/${slug}`} replace />;
}

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/research" element={<Home />} />
            <Route path="/research/:slug" element={<Suspense fallback={null}><ResearchChapter /></Suspense>} />
            <Route path="/raccolta" element={<Navigate to="/research" replace />} />
            <Route path="/raccolta/:slug" element={<LegacyChapter />} />
            <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
