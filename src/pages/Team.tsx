import { motion } from "motion/react";
import { Linkedin, Mail, Twitter, Globe } from "lucide-react";

const team = [
  {
    name: "Dr. Elena Vance",
    role: "Lead Theoretical Physicist",
    bio: "Pioneer in quantum field theory and its applications in biological synchronization.",
    avatar: "https://picsum.photos/seed/vance/100/100"
  },
  {
    name: "Prof. Julian Thorne",
    role: "Senior Computational Biologist",
    bio: "Expressed expertise in mapping neural firing patterns to quantum state decay.",
    avatar: "https://picsum.photos/seed/thorne/100/100"
  },
  {
    name: "Dr. Sarah Chen",
    role: "Ethics & Policy Director",
    bio: "Ensuring the responsible development of sub-atomic research protocols.",
    avatar: "https://picsum.photos/seed/chen/100/100"
  }
];

export default function Team() {
  return (
    <div className="space-y-16">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold text-white tracking-tight">The Minds of Nexus</h1>
        <p className="text-neutral-500 mt-4 text-lg">A multidisciplinary collective dedicated to uncovering the fundamental structures of existence.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {team.map((member, i) => (
          <motion.div
            key={member.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="group p-8 rounded-3xl bg-neutral-900 border border-neutral-800 hover:border-emerald-500/30 transition-all hover:bg-neutral-900/50"
          >
            <div className="flex items-center gap-4 mb-6">
              <img 
                src={member.avatar} 
                alt={member.name} 
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-neutral-800 group-hover:ring-emerald-500/50 transition-all"
                referrerPolicy="no-referrer"
              />
              <div>
                <h3 className="text-xl font-bold text-white">{member.name}</h3>
                <p className="text-emerald-500 text-xs font-mono uppercase font-bold tracking-widest">{member.role}</p>
              </div>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6 italic">
              "{member.bio}"
            </p>
            <div className="flex gap-4 text-neutral-500 mt-auto">
              <Linkedin size={18} className="hover:text-white cursor-pointer transition-colors" />
              <Twitter size={18} className="hover:text-white cursor-pointer transition-colors" />
              <Globe size={18} className="hover:text-white cursor-pointer transition-colors" />
              <Mail size={18} className="hover:text-white cursor-pointer transition-colors ml-auto" />
            </div>
          </motion.div>
        ))}
      </div>

      <section className="p-12 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 text-center space-y-6">
        <h3 className="text-2xl font-bold text-white">Want to join the mission?</h3>
        <p className="text-neutral-400 max-w-xl mx-auto">We are always looking for exceptional physicists, engineers, and philosophers to join our research efforts.</p>
        <button className="bg-emerald-500 text-black px-8 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-all">View Openings</button>
      </section>
    </div>
  );
}
