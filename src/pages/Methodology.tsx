import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { explainMethodology } from "../lib/gemini";
import { Microscope, Brain, GitBranch, Cpu, Search, Sparkles } from "lucide-react";

export default function Methodology() {
  const [activeConcept, setActiveConcept] = useState("Quantum Coherence Mapping");
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const concepts = [
    { title: "Quantum Coherence Mapping", icon: Microscope },
    { title: "Neural Synchronization", icon: Brain },
    { title: "Recursive Branching Analysis", icon: GitBranch },
    { title: "Sub-atomic Computational Modeling", icon: Cpu },
  ];

  useEffect(() => {
    async function loadExplanation() {
      setLoading(true);
      const result = await explainMethodology(activeConcept);
      setExplanation(result);
      setLoading(false);
    }
    loadExplanation();
  }, [activeConcept]);

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">Our Methodology</h1>
        <p className="text-neutral-500 text-lg">Pioneering ethical research through advanced computational heuristics.</p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {concepts.map((concept) => (
          <button
            key={concept.title}
            onClick={() => setActiveConcept(concept.title)}
            aria-pressed={activeConcept === concept.title}
            className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 text-center ${
              activeConcept === concept.title
                ? "bg-gradient-to-r from-teal-400 to-cyan-400 border-teal-300 text-black shadow-[0_0_24px_rgba(45,212,191,0.35)]"
                : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700"
            }`}
          >
            <concept.icon size={24} />
            <span className="text-xs font-bold uppercase tracking-tighter leading-tight">{concept.title}</span>
          </button>
        ))}
      </div>

      {/* AI Explanation Pane */}
      <motion.div
        key={activeConcept}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden p-8 md:p-12 rounded-3xl bg-neutral-900 border border-neutral-800"
      >
        <div className="absolute top-0 right-0 p-4">
          <Sparkles className="text-teal-500/20" size={60} />
        </div>

        <div className="relative space-y-6">
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Search className="text-teal-500" size={24} />
            Understanding {activeConcept}
          </h2>
          
          <div className="prose prose-invert max-w-none text-neutral-400 leading-relaxed space-y-4">
            {loading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-neutral-800 rounded w-full"></div>
                <div className="h-4 bg-neutral-800 rounded w-11/12"></div>
                <div className="h-4 bg-neutral-800 rounded w-10/12"></div>
                <div className="h-4 bg-neutral-800 rounded w-full"></div>
              </div>
            ) : (
              <div className="whitespace-pre-wrap font-sans">
                {explanation}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Static Workflow Steps */}
      <section className="space-y-8">
        <h3 className="text-2xl font-bold text-white tracking-tight">The Research Lifecycle</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Hypothesis Phase", desc: "Formulation of initial quantum biological queries based on previous field data." },
            { step: "02", title: "Data Ingestion", desc: "Massive parallel ingestion of observational data across global sensor networks." },
            { step: "03", title: "Peer Verification", desc: "Automated and human-in-the-loop verification of derived insights and patterns." },
          ].map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="text-4xl font-black text-teal-500/20 font-mono">{item.step}</div>
              <h4 className="text-lg font-bold text-white">{item.title}</h4>
              <p className="text-sm text-neutral-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
