import { ReactNode } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import ResearchAssistant from "./ResearchAssistant";

export default function Layout({ children }: { children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200">
      <Navbar />
      <main className="pt-24 pb-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          {children}
        </div>
      </main>
      <ResearchAssistant />
      <footer className="border-t border-neutral-900 py-12 bg-neutral-950 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-neutral-500 text-sm">
          <div className="flex flex-col gap-2">
            <span className="font-mono font-bold text-neutral-300 uppercase tracking-tighter">Nexus Research Portal</span>
            <p>© {year} Nexus Institute for Advanced Sciences. All rights reserved.</p>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2" aria-label="Footer">
            <Link to="/methodology" className="hover:text-emerald-400 transition-colors">Methodology</Link>
            <Link to="/publications" className="hover:text-emerald-400 transition-colors">Publications</Link>
            <Link to="/team" className="hover:text-emerald-400 transition-colors">Team</Link>
            <a href="mailto:contact@nexus-institute.example" className="hover:text-emerald-400 transition-colors">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
