
import { GoogleGenAI } from "@google/genai";
import { Transaction, UserRole } from "../types";

const getAI = () => {
  const apiKey = (process.env.API_KEY && process.env.API_KEY !== '""')
    ? process.env.API_KEY
    : (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== '""')
      ? process.env.GEMINI_API_KEY
      : null;

  if (!apiKey || apiKey === 'undefined') {
    return null;
  }
  try {
    return new GoogleGenAI({ apiKey });
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI:", e);
    return null;
  }
};

export const getFinancialInsights = async (transactions: Transaction[], userRole: UserRole) => {
  const ai = getAI();
  if (!ai) {
    return "AI Insights are currently unavailable because no Gemini API Key is configured. Please set the GEMINI_API_KEY environment variable.";
  }
  const summaryData = transactions.slice(0, 50).map(t => ({
    date: t.date,
    amount: t.amount,
    type: t.type,
    category: t.categoryId, // Ideally map to name, but for brief prompt this works
    desc: t.description
  }));

  const prompt = `
    You are a professional Church Financial Advisor. 
    Analyze the following recent transactions for the church. 
    The current user is a ${userRole}.
    
    Data: ${JSON.stringify(summaryData)}
    
    Provide a concise (3-4 bullet points) summary focusing on:
    1. Overall financial health and cash flow trends.
    2. Notable spending patterns or high-income peaks.
    3. Suggested actions for financial stewardship or savings.
    4. Compliance or transparency observations.

    Be encouraging and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Unable to generate AI insights at this time. Please check your connectivity.";
  }
};
