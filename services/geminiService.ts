
import { GoogleGenAI, Type } from "@google/genai";

export const analyzeTeamChat = async (messages: string) => {
  if (!process.env.API_KEY) return null;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `أنت مساعد ذكي لفريق أركان العسكري. قم بتحليل هذه المحادثة واقترح أهم 3 مهام عاجلة.
      المحادثة: ${messages}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING, description: "High, Medium, Low" }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (err) {
    console.error("AI Analysis Error", err);
    return null;
  }
};
