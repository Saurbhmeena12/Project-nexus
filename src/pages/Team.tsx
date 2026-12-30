import { motion } from "motion/react";
import { Mail, ArrowRight } from "lucide-react";
import team from "../data/team.json";

/** "Dr. Elena Vance" -> "EV" (title prefixes dropped). */
function initials(name: string): string {
  return name
    .replace(/^(Dr|Prof)\.\s*/, "")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Team() {
  return (
    <div className="space-y-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">The Minds of Nexus</h1>
        <p className="text-neutral-500 mt-4 text-lg">A multidisciplinary collective dedicated to uncovering the fundamental structures of existence.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {team.map((member, i) => (
          <motion.div
            key={member.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="group p-8 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/40 transition-all flex flex-col"
          >
            <div className="flex items-center gap-4 mb-6">
              {/* Initials avatar: no external stock-photo dependency. */}
              <div
                aria-hidden="true"
                className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center text-xl font-bold font-mono ring-2 ring-neutral-800 group-hover:ring-teal-500/50 transition-all"
              >
                {initials(member.name)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{member.name}</h3>
                <p className="text-teal-500 text-xs font-mono uppercase font-bold tracking-widest">{member.role}</p>
              </div>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6 italic">
              &ldquo;{member.bio}&rdquo;
            </p>
            <div className="mt-auto pt-4 border-t border-neutral-800">
              <a
                href={`mailto:${member.email}`}
                className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-teal-400 transition-colors"
                aria-label={`Email ${member.name}`}
              >
                <Mail size={16} />
                <span className="font-mono text-xs">{member.email}</span>
              </a>
            </div>
          </motion.div>
        ))}
      </div>

      <section className="p-12 rounded-3xl bg-teal-500/5 border border-teal-500/10 text-center space-y-6">
        <h3 className="text-2xl font-bold text-white">Want to join the mission?</h3>
        <p className="text-neutral-400 max-w-xl mx-auto">We are always looking for exceptional physicists, engineers, and philosophers to join our research efforts.</p>
        <a
          href="mailto:careers@nexus-institute.example?subject=Research%20Role%20Application"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-400 to-cyan-400 text-black px-8 py-3 rounded-xl font-bold shadow-[0_0_24px_rgba(45,212,191,0.3)] hover:opacity-95 transition-opacity"
        >
          View Openings <ArrowRight size={18} />
        </a>
      </section>
    </div>
  );
}
