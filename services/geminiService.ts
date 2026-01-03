
import { GoogleGenAI } from "@google/genai";
import { Sale } from "../types";

export const getSalesInsight = async (sales: Sale[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const salesSummary = sales.map(s => `Venda #${s.id}: R$ ${s.total.toFixed(2)} por ${s.vendor}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analise as seguintes vendas recentes e forneça um breve resumo executivo em português (máximo 3 frases) sobre o desempenho e uma sugestão para aumentar as vendas:\n\n${salesSummary}`,
    config: {
      systemInstruction: "Você é um consultor de vendas experiente focado em pequenos negócios."
    }
  });

  return response.text || "Não foi possível gerar análise no momento.";
};
