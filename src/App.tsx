import { lazy, Suspense } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';
import { ScrollToTop, SiteLayout } from '@/components/ScrollToTop';

const HomePage = lazy(() => import('@/pages/HomePage'));
const UploadPage = lazy(() => import('@/pages/UploadPage'));
const AnalyzingPage = lazy(() => import('@/pages/AnalyzingPage'));
const ReportPage = lazy(() => import('@/pages/ReportPage'));
const AdvicePage = lazy(() => import('@/pages/AdvicePage'));
const LabPage = lazy(() => import('@/pages/LabPage'));
const MethodologyPage = lazy(() => import('@/pages/MethodologyPage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-4 bg-ink text-paper">
      <LoaderCircle size={22} className="animate-spin text-gold-light" aria-hidden="true" />
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/35">
        Loading dossier…
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="report/:id" element={<ReportPage />} />
            <Route path="report/:id/advice" element={<AdvicePage />} />
            <Route path="report/:id/lab" element={<LabPage />} />
            <Route path="methodology" element={<MethodologyPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="analyzing" element={<AnalyzingPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
