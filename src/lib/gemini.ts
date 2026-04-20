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
