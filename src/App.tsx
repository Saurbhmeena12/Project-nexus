import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Analysis from "./pages/Analysis";
import Methodology from "./pages/Methodology";
import Publications from "./pages/Publications";
import Team from "./pages/Team";

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="/publications" element={<Publications />} />
          <Route path="/team" element={<Team />} />
          {/* Fallback to Home */}
          <Route path="*" element={<Home />} />
        </Routes>
      </Layout>
    </Router>
  );
}

