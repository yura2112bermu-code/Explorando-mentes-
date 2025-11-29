import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../contextData";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  try {
    const model = "gemini-3-pro-preview";
    
    // Transform history to match expected format if needed, 
    // but the simple chat.sendMessage usually manages context.
    // For this implementation we will use a fresh generateContent 
    // with history injected as context if we are not using chat session persistence.
    // However, best practice for chat is chat.sendMessage.
    
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text || "Lo siento, no pude generar una respuesta.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Hubo un error al comunicarse con el asistente. Por favor verifica tu conexión o intenta más tarde.";
  }
};

export const generatePlan = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.5, // Lower temperature for more structured plans
      }
    });
    return response.text || "No se pudo generar el plan.";
  } catch (error) {
    console.error("Error generating plan:", error);
    throw error;
  }
};
