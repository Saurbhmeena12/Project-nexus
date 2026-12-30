import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "./lib/theme";

// Route-level code splitting: each page loads on demand instead of one
// ~1 MB bundle up front.
const Home = lazy(() => import("./pages/Home"));
const Analysis = lazy(() => import("./pages/Analysis"));
const Methodology = lazy(() => import("./pages/Methodology"));
const Publications = lazy(() => import("./pages/Publications"));
const Team = lazy(() => import("./pages/Team"));
const Notebook = lazy(() => import("./pages/Notebook"));
const Lab = lazy(() => import("./pages/Lab"));
const Projects = lazy(() => import("./pages/Projects"));
const Resources = lazy(() => import("./pages/Resources"));

/** Reset scroll position on navigation (SPA default keeps old offset). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="py-24 flex flex-col items-center gap-4" aria-label="Loading page">
      <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-teal-300 animate-spin" />
      <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">
        Establishing uplink…
      </p>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <Layout>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/methodology" element={<Methodology />} />
              <Route path="/publications" element={<Publications />} />
              <Route path="/notebook" element={<Notebook />} />
              <Route path="/lab" element={<Lab />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/team" element={<Team />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}
