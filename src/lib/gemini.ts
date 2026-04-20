import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getResearchSummary(data: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following research data and provide a concise, high-level scientific summary for a research portal dashboard. 
      Data: ${JSON.stringify(data)}
      Format the response as a professional scientific insight.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API error:", error);
    return "Unable to generate AI insights at this time.";
  }
}

export async function explainMethodology(concept: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explain the scientific methodology for: ${concept}. Provide a technical yet accessible explanation suitable for a high-level research analysis page.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API error:", error);
    return "Methodology explanation currently unavailable.";
  }
}

export async function chatWithAssistant(history: { role: string; text: string }[], message: string) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are the Nexus Research AI Assistant. You specialize in high-level scientific research, quantum biology, and advanced physics. Answer user questions about research papers, methodologies, and data analysis with a professional, academic, yet helpful tone. Be concise but rigorous.",
      }
    });

    // We don't use full history in SDK chat create yet in this simplified version, 
    // but we can send the message.
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm experiencing interference in my neural network. Please try asking your question again.";
  }
}
