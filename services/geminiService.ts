import { GoogleGenAI, Type } from "@google/genai";
import { Product, SalesDataPoint } from '../types';

// Initialize with process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  /**
   * Generates a creative product description based on name and category.
   */
  generateProductDescription: async (name: string, category: string): Promise<string> => {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Write a compelling, SEO-friendly e-commerce product description for a "${name}" in the category "${category}". Keep it under 50 words. Tone: Professional yet persuasive.`;
      
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      return response.text || "Could not generate description.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  },

  /**
   * Analyzes sales data to provide executive insights.
   */
  generateSalesInsights: async (data: SalesDataPoint[]): Promise<{ title: string; insight: string; recommendation: string }[]> => {
     try {
       const model = 'gemini-2.5-flash';
       const dataStr = JSON.stringify(data);
       const prompt = `
         Analyze the following monthly sales data for an e-commerce store. 
         Data: ${dataStr}
         
         Provide 3 distinct, brief insights formatted as JSON.
         Each insight should have a 'title', 'insight' (explanation), and 'recommendation'.
         Focus on trends, dips, or growth opportunities.
       `;

       const response = await ai.models.generateContent({
         model,
         contents: prompt,
         config: {
           responseMimeType: "application/json",
           responseSchema: {
             type: Type.ARRAY,
             items: {
               type: Type.OBJECT,
               properties: {
                 title: { type: Type.STRING },
                 insight: { type: Type.STRING },
                 recommendation: { type: Type.STRING }
               }
             }
           }
         }
       });

       const text = response.text;
       if (!text) return [];
       return JSON.parse(text);
     } catch (error) {
       console.error("Gemini Insights Error:", error);
       return [{ title: "Error", insight: "Could not generate insights.", recommendation: "Check API connection." }];
     }
  },

  /**
   * Natural Language Search for Orders
   * Translates a user query like "Show me returned orders over $100" into a filter object.
   */
  parseOrderSearchQuery: async (query: string): Promise<{ status?: string; minAmount?: number; customerName?: string }> => {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `
        You are a search query parser for an order database.
        Translate the user's natural language query into a JSON filter object.
        
        Fields available:
        - status (enum: PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, RETURNED)
        - minAmount (number)
        - customerName (string)

        User Query: "${query}"

        Return strictly JSON. If a field is not mentioned, exclude it.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        }
      });

      const text = response.text;
      if (!text) return {};
      return JSON.parse(text);
    } catch (error) {
      console.error("Gemini Search Error:", error);
      return {};
    }
  }
};