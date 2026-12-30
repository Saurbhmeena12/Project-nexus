import type { GoogleGenAI } from "@google/genai";

/**
 * Gemini access layer.
 *
 * The previous default model (`gemini-3-flash-preview`) is deprecated;
 * its recommended replacement is `gemini-3.6-flash`. The model and API
 * key are configurable via `VITE_GEMINI_MODEL` / `VITE_GEMINI_API_KEY`
 * (or the AI-Studio-injected `GEMINI_API_KEY`).
 *
 * Every function degrades gracefully to a locally generated, data-driven
 * fallback when no key is configured, so the portal stays fully usable
 * (and previewable) without an API key.
 */

const MODEL = import.meta.env.VITE_GEMINI_MODEL || "gemini-3.6-flash";

const apiKey =
  import.meta.env.VITE_GEMINI_API_KEY ||
  (typeof process !== "undefined" ? process.env.GEMINI_API_KEY : undefined);

const hasApiKey = Boolean(apiKey) && apiKey !== "MY_GEMINI_API_KEY";

/** True when live Gemini calls will be attempted (vs. offline fallbacks). */
export const isAIEnabled = hasApiKey;

let client: GoogleGenAI | null = null;

/**
 * Lazily load the Gemini SDK: if no API key is configured the (large)
 * SDK chunk is never downloaded, and offline fallbacks answer instead.
 */
async function getClient(): Promise<GoogleGenAI | null> {
  if (!hasApiKey) return null;
  if (!client) {
    const { GoogleGenAI: GeminiClient } = await import("@google/genai");
    client = new GeminiClient({ apiKey });
  }
  return client;
}

export interface ResearchData {
  project: string;
  progress: number;
  activeNodes: number;
  dataThroughput: string;
  efficiencyGain: string;
  recentFindings: string[];
  missionStatement: string;
}

/* ------------------------------------------------------------------ */
/* Offline fallbacks (used when no API key is configured)             */
/* ------------------------------------------------------------------ */

function fallbackSummary(data: ResearchData): string {
  const findings = data.recentFindings
    .map((finding, i) => `${i + 1}. ${finding}`)
    .join("\n");
  return (
    `The Nexus programme — ${data.project} — is currently ${data.progress}% complete ` +
    `across ${data.activeNodes} active sensing/computation nodes, sustaining a data ` +
    `throughput of ${data.dataThroughput} and a measured efficiency gain of ` +
    `${data.efficiencyGain} over the baseline pipeline.\n\n` +
    `Mission: ${data.missionStatement}\n\n` +
    `Current findings:\n${findings}\n\n` +
    `Together these results indicate that coherence phenomena persist at biological ` +
    `temperatures and scales longer than classical models predict, and that the ` +
    `correlations now being resolved across the node network are reproducible rather ` +
    `than artefactual. The Analysis page tracks the primary signal against system ` +
    `entropy in near real time, while the Publications section archives the ` +
    `peer-reviewed record behind each finding.`
  );
}

const METHODOLOGY_FALLBACKS: Record<string, string> = {
  "Quantum Coherence Mapping":
    "Quantum coherence mapping tracks how long quantum phase relationships survive in a biological system before environmental noise destroys them (the coherence lifetime).\n\n" +
    "At Nexus we prepare candidate systems — cryptochrome proteins, enzymatic complexes, photosynthetic structures — in a controlled initial state, then probe them with ultrafast optical pulses while sweeping temperature, magnetic field, and hydration. Each measurement yields a coherence lifetime and a decay curve; stacking thousands of runs across our node network produces a spatial 'map' of where coherence persists longest.\n\n" +
    "The headline result of this programme is room-temperature coherence lifetimes exceeding 100 microseconds in avian cryptochrome — orders of magnitude beyond naive estimates — which suggests an intrinsic error-correction mechanism at the synaptic interface. Mapping where coherence survives tells us where biology may actually be exploiting quantum effects, rather than merely tolerating them.",
  "Neural Synchronization":
    "Neural synchronization studies how populations of neurons coordinate their firing in time, and whether quantum-scale processes participate in that coordination.\n\n" +
    "We record synaptic firing with sub-nanometre effective precision, then analyse phase relationships between sites: which regions oscillate in lock-step, which lag, and how those relationships rearrange under cognitive load. Recursive branching analysis (below) is applied to the same traces to expose the hierarchical structure of the synchronization.\n\n" +
    "Patterns in pre-frontal transitions mirror fractal geometry, hinting that synchronization is not a single rhythm but a cascade across scales. Understanding that cascade is central both to modelling cognition and to designing the sub-atomic computational models used elsewhere in the portal.",
  "Recursive Branching Analysis":
    "Recursive branching analysis treats a signal as a tree: each segment is compared against its own sub-segments, recursively, until stable motifs emerge at every scale.\n\n" +
    "Applied to neural firing traces, the method revealed branching patterns that mirror fractal geometry during high-demand cognitive tasks — the same statistical signature appearing at millisecond and at behavioural timescales. Applied to sensor-network data, it separates genuine branching dynamics from measurement noise that merely looks complex.\n\n" +
    "Because the analysis is scale-free, it gives one consistent vocabulary — depth, branching factor, motif recurrence — for comparing systems as different as mycelial networks and cortical columns.",
  "Sub-atomic Computational Modeling":
    "Sub-atomic computational modeling simulates the quantum behaviour of biological components directly, rather than approximating them with classical rate equations.\n\n" +
    "Models are built from first-principles Hamiltonians for the relevant proteins and complexes, then integrated on our high-throughput nodes against the measured coherence maps. Where a classical transition-state model predicts one reaction rate, the quantum model also captures heavy-atom tunnelling — which our enzymology work shows raises metabolic velocity by 15–20% over classical predictions.\n\n" +
    "Each model is validated against held-out experimental runs before it is trusted, and disagreements between model and measurement are treated as findings in their own right: they mark exactly where our current physics stops explaining the biology.",
};

function fallbackExplanation(concept: string): string {
  return (
    METHODOLOGY_FALLBACKS[concept] ??
    `${concept} is one of the core methods of the Nexus programme. It is applied across the sensor-node network, validated against held-out experimental runs, and documented in the Publications section of this portal. Enable the Gemini API (see README) for a live, on-demand explanation of this concept.`
  );
}

function fallbackChat(message: string): string {
  const text = message.toLowerCase();
  if (/(coherence|quantum)/.test(text))
    return "On quantum coherence: the portal's flagship result is room-temperature coherence lifetimes above 100 microseconds in avian cryptochrome proteins (see Publications, 2026). The Methodology page breaks down how coherence mapping works, and the Analysis page tracks live signal-vs-entropy behaviour.";
  if (/(publication|paper|journal|research)/.test(text))
    return "Recent publications include 'Quantum Entanglement in Avian Magnetoreception' (Nature Physics, 2026), 'Recursive Branching in Neural Networks' (2026), and 'Mycelial Signaling Protocols' (2026), plus a 2025 enzymology paper and the foundational Archive collection. The Publications page lets you search, read abstracts, and download citations.";
  if (/(team|who|people|lead|researcher)/.test(text))
    return "The Nexus team is led by Dr. Elena Vance (theoretical physics), with Prof. Julian Thorne (computational biology), Dr. Sarah Chen (ethics & policy), and Marcus Aris (systems architecture). Their profiles are on the Team page.";
  if (/(data|analysis|signal|entropy|node|dataset)/.test(text))
    return "The Analysis page charts primary signal strength against system entropy over time, and the sub-atomic distribution across protons, electrons, neutrons, bosons, and quarks. Current confidence is 98.4% (±0.02 error margin), and the full v4.2 dataset can be exported as CSV from that page.";
  if (/(methodolog|how do you|approach|experiment)/.test(text))
    return "Our lifecycle runs in three stages: hypothesis formulation from field data, massive parallel ingestion across the global sensor network, then automated plus human-in-the-loop peer verification. The Methodology page explores each core technique interactively.";
  if (/(hello|hi|hey|greetings)/.test(text))
    return "Hello. I can help with Nexus research questions — try asking about quantum coherence mapping, recent publications, the team, or the live signal analysis.";
  return "I can help with that from the portal's own material: the Overview summarises the programme (Quantum Synchronization in Biological Systems, 78% complete across 124 nodes), Methodology explains our four core techniques, Analysis holds the signal charts and downloadable dataset, and Publications archives the peer-reviewed record. Try a question about any of those — or configure a Gemini API key (see README) for open-ended answers.";
}

/* ------------------------------------------------------------------ */
/* Live Gemini calls (with offline fallback on any failure)           */
/* ------------------------------------------------------------------ */

export async function getResearchSummary(data: ResearchData): Promise<string> {
  const ai = await getClient();
  if (!ai) return fallbackSummary(data);
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Analyze the following research data and provide a concise, high-level scientific summary for a research portal dashboard.
      Data: ${JSON.stringify(data)}
      Format the response as a professional scientific insight.`,
    });
    return response.text ?? fallbackSummary(data);
  } catch (error) {
    console.error("Gemini API error:", error);
    return fallbackSummary(data);
  }
}

export async function explainMethodology(concept: string): Promise<string> {
  const ai = await getClient();
  if (!ai) return fallbackExplanation(concept);
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Explain the scientific methodology for: ${concept}. Provide a technical yet accessible explanation suitable for a high-level research analysis page.`,
    });
    return response.text ?? fallbackExplanation(concept);
  } catch (error) {
    console.error("Gemini API error:", error);
    return fallbackExplanation(concept);
  }
}

export async function chatWithAssistant(
  history: { role: string; text: string }[],
  message: string,
): Promise<string> {
  const ai = await getClient();
  if (!ai) return fallbackChat(message);
  try {
    const chat = ai.chats.create({
      model: MODEL,
      history: history.map((turn) => ({
        role: turn.role === "user" ? ("user" as const) : ("model" as const),
        parts: [{ text: turn.text }],
      })),
      config: {
        systemInstruction:
          "You are the Nexus Research AI Assistant. You specialize in high-level scientific research, quantum biology, and advanced physics. Answer user questions about research papers, methodologies, and data analysis with a professional, academic, yet helpful tone. Be concise but rigorous.",
      },
    });
    const response = await chat.sendMessage({ message });
    return response.text ?? fallbackChat(message);
  } catch (error) {
    console.error("Chat error:", error);
    return fallbackChat(message);
  }
}
