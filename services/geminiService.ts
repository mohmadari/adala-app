
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, AIDecisionAnalysis } from "../types";

// Always use the API key directly from process.env.API_KEY without fallback
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCaseDescription = async (description: string): Promise<AIAnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `قم بتحليل تفاصيل هذه القضية القانونية باللغة العربية: "${description}"`,
    config: {
      systemInstruction: "أنت خبير قانوني ومحلل قضايا. قم بتصنيف القضية وتحديد تخصص المحامي المناسب والأولوية.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestedSpecialty: {
            type: Type.STRING,
            enum: ['جنائي', 'مدني', 'تجاري', 'عمالي', 'أحوال شخصية', 'إداري', 'تنفيذ'],
          },
          suggestedPriority: {
            type: Type.STRING,
            enum: ['low', 'medium', 'high'],
          },
          summary: { type: Type.STRING },
          recommendedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          }
        },
        required: ["suggestedSpecialty", "suggestedPriority", "summary", "recommendedActions"]
      }
    }
  });

  return JSON.parse(response.text) as AIAnalysisResult;
};

export const analyzeHearingDecision = async (decisionText: string): Promise<AIDecisionAnalysis> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `قم بتحليل منطوق قرار المحكمة التالي واستخرج الخلاصة والخطوة القادمة وتاريخ التأجيل إن وجد: "${decisionText}"`,
    config: {
      systemInstruction: "أنت مساعد قانوني ذكي. مهمتك تبسيط قرارات المحكمة المعقدة وتحديد المواعيد القادمة بدقة من النص.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "ملخص القرار بلهجة مهنية" },
          nextStep: { type: Type.STRING, description: "ماذا يجب على المحامي فعله الآن؟" },
          suggestedNextDate: { type: Type.STRING, description: "تاريخ الجلسة القادمة بصيغة YYYY-MM-DD إذا ذكر" }
        },
        required: ["summary", "nextStep"]
      }
    }
  });
  return JSON.parse(response.text) as AIDecisionAnalysis;
};
