import { GoogleGenAI } from "@google/genai";
import { ExtractionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeImage = async (base64Data: string, mimeType: string): Promise<ExtractionResult> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // The specific prompt requested by the user
    const prompt = `Analyze this image containing a handwritten table.
1. The columns represent: [Sequence_No, ID, Value1, Value2, Value3, Value4, Value5, Value6, Remarks].
2. Extract every row of data into a JSON object using these keys.
3. HANDLING DITTO MARKS: If a cell contains a symbol looking like ", u, M, -, or a scribble, strictly replace it with the value from the same column in the row above it.
4. FORMATTING: Output numbers as integers/floats (e.g., 30, 218.6) and text as strings.
5. Output the result strictly as a JSON array of objects.
6. Do not include Markdown formatting (like \`\`\`json), just the raw JSON string.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        // Lower temperature for more deterministic data extraction
        temperature: 0.1,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    // Clean up markdown code blocks if they exist despite the prompt
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const data = JSON.parse(cleanedText);

    if (!Array.isArray(data)) {
        throw new Error("Response is not a valid JSON array");
    }

    return {
      data,
      rawText: text
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};