import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import Spinner from './components/common/Spinner';

// Lazy-loaded pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'));
const GALandingPage = lazy(() => import('./pages/GALandingPage'));
const GAVisualizationPage = lazy(() => import('./pages/GAVisualizationPage'));
const ISALandingPage = lazy(() => import('./pages/ISALandingPage'));
const ISAVisualizationPage = lazy(() => import('./pages/ISAVisualizationPage'));
const ComparisonPage = lazy(() => import('./pages/ComparisonPage'));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const TutorialPage = lazy(() => import('./pages/TutorialPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <Spinner size="lg" />
  </div>
);

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            color: '#e0e0ff',
            border: '1px solid #2d2d5e',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <HomePage />
              </Suspense>
            }
          />
          <Route
            path="genetic-algorithms"
            element={
              <Suspense fallback={<PageLoader />}>
                <GALandingPage />
              </Suspense>
            }
          />
          <Route
            path="genetic-algorithms/:algorithmId"
            element={
              <Suspense fallback={<PageLoader />}>
                <GAVisualizationPage />
              </Suspense>
            }
          />
          <Route
            path="informed-search"
            element={
              <Suspense fallback={<PageLoader />}>
                <ISALandingPage />
              </Suspense>
            }
          />
          <Route
            path="informed-search/:algorithmId"
            element={
              <Suspense fallback={<PageLoader />}>
                <ISAVisualizationPage />
              </Suspense>
            }
          />
          <Route
            path="comparison"
            element={
              <Suspense fallback={<PageLoader />}>
                <ComparisonPage />
              </Suspense>
            }
          />
          <Route
            path="playground"
            element={
              <Suspense fallback={<PageLoader />}>
                <PlaygroundPage />
              </Suspense>
            }
          />
          <Route
            path="learn"
            element={
              <Suspense fallback={<PageLoader />}>
                <LearnPage />
              </Suspense>
            }
          />
          <Route
            path="learn/:tutorialId"
            element={
              <Suspense fallback={<PageLoader />}>
                <TutorialPage />
              </Suspense>
            }
          />
          <Route
            path="about"
            element={
              <Suspense fallback={<PageLoader />}>
                <AboutPage />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={<PageLoader />}>
                <NotFoundPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
