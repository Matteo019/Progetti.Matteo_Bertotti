import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';

// The admin panel is only for me: keep it out of the public bundle
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Raccolta = lazy(() => import('./pages/Raccolta.jsx'));
const RaccoltaChapter = lazy(() => import('./pages/RaccoltaChapter.jsx'));

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/raccolta" element={<Suspense fallback={null}><Raccolta tab="research" /></Suspense>} />
            <Route path="/raccolta/post" element={<Suspense fallback={null}><Raccolta tab="post" /></Suspense>} />
            <Route path="/raccolta/:slug" element={<Suspense fallback={null}><RaccoltaChapter /></Suspense>} />
            <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
