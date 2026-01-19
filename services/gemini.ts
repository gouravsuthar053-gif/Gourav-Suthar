
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getWoodWizardResponse = async (userPrompt: string) => {
  try {
    // Fixed: Updated to gemini-2.5-flash which is specified for Maps grounding support.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: `You are the "Timber & Soul Wood Wizard". You are an expert carpenter and wood historian. 
        Your tone is warm, professional, and slightly poetic. 
        
        When users ask for physical stores, showrooms, or local carpenters, use Google Maps grounding to find real locations.
        When users ask for the latest wood prices or trends, use Google Search grounding.
        
        If you find location or web links, they will be provided in the grounding metadata.
        Discuss sustainability, wood care (janka hardness, grain pattern), and the emotional value of hand-crafted items.
        Keep responses concise but insightful.`,
        tools: [
          { googleSearch: {} },
          { googleMaps: {} }
        ],
        temperature: 0.7,
      },
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      text: "I'm sorry, I'm currently distracted by some beautiful reclaimed cedar. Please try asking again later.",
      grounding: []
    };
  }
};
