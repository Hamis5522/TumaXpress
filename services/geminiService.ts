

import { GoogleGenAI, Type } from "@google/genai";
import { AnalyzedPackageDetails, PackageSize, Shipment, FoundItemReport, MatchResult } from '../types';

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


export const findBestMatches = async (lostShipment: Shipment, foundItems: FoundItemReport[]): Promise<MatchResult[]> => {
  if (foundItems.length === 0) return [];
  
  const contents: any[] = [{
      text: `You are a lost and found logistics expert for a package delivery company. Your task is to match a lost package report with items that have been found by drivers or staff.
      
      A package has been reported lost. Here is the sender's original description of its contents:
      "${lostShipment.packageDetails.description}"
      
      Below are the descriptions and photos of several items that have been found. Analyze them carefully and compare each one to the lost package description.
      
      For each found item, provide a confidence score from 0 to 100 indicating how likely it is to be the lost package, and brief reasoning for your score. Consider details like item type, color, size, and any other distinctive features mentioned or visible.
      
      Return your analysis as a JSON array of objects. Each object must contain "foundItemId", "confidenceScore" (as a number), and "reasoning" (as a string). Only include items with a confidence score greater than 10. Rank the array from the highest confidence score to the lowest.`
  }];

  for (const item of foundItems) {
      // The photoUrl is a base64 string like "data:image/jpeg;base64,..."
      // We need to extract just the data part.
      const base64Data = item.photoUrl.split(',')[1];
      contents.push({
          inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg, adjust if other types are used
              data: base64Data
          }
      });
      contents.push({
          text: `Found Item ID: ${item.id}\nDescription: "${item.description}"`
      });
  }

  try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: contents },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        foundItemId: { type: Type.STRING },
                        confidenceScore: { type: Type.NUMBER },
                        reasoning: { type: Type.STRING }
                    },
                    required: ["foundItemId", "confidenceScore", "reasoning"]
                }
            }
        }
      });
      
      const parsedJson = JSON.parse(response.text);
      return parsedJson as MatchResult[];

  } catch (error) {
      console.error("Error finding matches with Gemini:", error);
      throw new Error("Could not find matches. Please try again.");
  }
};
