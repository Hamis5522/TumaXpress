

import { GoogleGenAI, Type } from "@google/genai";
import { AnalyzedPackageDetails, PackageSize } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePackageDetails = async (description: string): Promise<AnalyzedPackageDetails> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following package description and return a JSON object with the package's size, fragility, category, and a packaging suggestion.
      
      Description: "${description}"
      
      Guidelines for the output JSON object:
      - "size": Should be one of 'small', 'medium', or 'large'.
      - "isFragile": Should be a boolean (true if the description implies breakable items).
      - "category": Should be a short, descriptive noun (e.g., 'Electronics', 'Clothing', 'Documents').
      - "packagingSuggestion": This should be a brief, helpful tip for the user, following these specific rules:
          - If "isFragile" is true, the suggestion MUST include advice on using ample cushioning material (e.g., bubble wrap, foam peanuts) and reinforcing the box seams with tape.
          - If "category" is 'Electronics', the suggestion MUST recommend using anti-static packaging. This is in addition to any fragility advice.
          - For all other items, provide a sensible, general packaging tip.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            size: {
              type: Type.STRING,
              enum: [PackageSize.SMALL, PackageSize.MEDIUM, PackageSize.LARGE],
              description: "The estimated size of the package."
            },
            isFragile: {
              type: Type.BOOLEAN,
              description: "Whether the package contains fragile items."
            },
            category: {
              type: Type.STRING,
              description: "A single-word category for the item."
            },
            packagingSuggestion: {
              type: Type.STRING,
              description: "A brief suggestion for how to package the item safely."
            }
          },
          required: ["size", "isFragile", "category", "packagingSuggestion"]
        }
      }
    });

    const parsedJson = JSON.parse(response.text);
    return parsedJson as AnalyzedPackageDetails;

  } catch (error) {
    console.error("Error analyzing package with Gemini:", error);
    throw new Error("Could not analyze package details. Please try again.");
  }
};