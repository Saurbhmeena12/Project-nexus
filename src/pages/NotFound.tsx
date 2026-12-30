import { Link } from "react-router-dom";
import { Compass, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="py-20 text-center space-y-8">
      <div className="flex justify-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <Compass size={28} />
        </div>
      </div>
      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-emerald-500">Error 404</p>
        <h1 className="text-4xl font-bold text-white tracking-tight">Signal lost</h1>
        <p className="text-neutral-500 max-w-md mx-auto">
          The coordinates you followed don&apos;t correspond to any node in this portal.
          Return to the overview to re-establish contact.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all"
      >
        Back to Overview <ArrowRight size={18} />
      </Link>
    </div>
  );
}
