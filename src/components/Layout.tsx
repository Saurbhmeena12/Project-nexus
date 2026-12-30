import { ReactNode } from "react";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import ResearchAssistant from "./ResearchAssistant";

export default function Layout({ children }: { children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 relative">
      {/* Ambient backdrop: blueprint grid + accent glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-blueprint" />
        <div className="absolute -top-40 right-[-10%] w-[34rem] h-[34rem] rounded-full bg-teal-500/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[20%] w-[28rem] h-[28rem] rounded-full bg-cyan-500/[0.07] blur-[120px]" />
      </div>

      <Sidebar />

      <div className="relative z-10 lg:pl-72">
        <main className="pt-24 lg:pt-10 pb-16 min-h-screen">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 font-sans">{children}</div>
        </main>

        <footer className="border-t border-white/10 py-10 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-neutral-500 text-sm">
            <div className="flex flex-col items-center md:items-start gap-1.5">
              <span className="font-display font-bold text-neutral-200 tracking-tight">
                NEXUS <span className="text-teal-300">Research Portal</span>
              </span>
              <p className="text-xs">© {year} Nexus Institute for Advanced Sciences. All rights reserved.</p>
            </div>
            <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2" aria-label="Footer">
              <Link to="/analysis" className="hover:text-teal-300 transition-colors">Live Analysis</Link>
              <Link to="/methodology" className="hover:text-teal-300 transition-colors">Methodology</Link>
              <Link to="/publications" className="hover:text-teal-300 transition-colors">Publications</Link>
              <Link to="/team" className="hover:text-teal-300 transition-colors">Team</Link>
              <a href="mailto:contact@nexus-institute.example" className="hover:text-teal-300 transition-colors">Contact</a>
            </nav>
          </div>
        </footer>
      </div>

      <ResearchAssistant />
    </div>
  );
}
