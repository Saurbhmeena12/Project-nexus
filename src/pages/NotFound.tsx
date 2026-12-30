import { Link } from "react-router-dom";
import { Compass, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="py-20 text-center space-y-8">
      <div className="flex justify-center">
        <div className="w-16 h-16 rounded-2xl bg-teal-400/10 border border-teal-400/25 flex items-center justify-center text-teal-300 shadow-[0_0_32px_rgba(45,212,191,0.25)]">
          <Compass size={28} />
        </div>
      </div>
      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal-300">Error 404</p>
        <h1 className="font-display text-5xl font-bold text-white tracking-tight">Signal lost</h1>
        <p className="text-neutral-500 max-w-md mx-auto">
          The coordinates you followed don&apos;t correspond to any node in this portal.
          Return to the overview to re-establish contact.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-400 to-cyan-400 text-black px-6 py-3 rounded-xl font-bold shadow-[0_0_28px_rgba(45,212,191,0.35)] hover:opacity-95 transition-opacity"
      >
        Back to Overview <ArrowRight size={18} />
      </Link>
    </div>
  );
}
