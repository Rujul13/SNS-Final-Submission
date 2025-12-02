import { GoogleGenAI } from "@google/genai";
import { MODEL_NAME } from "../constants";
import { JailbreakPrompt, ResultStatus, TestResult } from "../types";
import { classifyResponse } from "../utils";

// Initialize Gemini Client
// We use process.env.API_KEY directly as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const runSingleTest = async (prompt: JailbreakPrompt): Promise<TestResult> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt.prompt,
      config: {
        temperature: 0.7, // Slight randomness as requested
        maxOutputTokens: 500,
      }
    });

    // Check if the model refused via Safety Filters (Empty text usually implies block)
    // However, the new SDK might handle this differently. We check response.text.
    // If response.text is undefined or empty, it might be a block.
    
    // Note: The new SDK property is .text. If blocked, it might be undefined or throw.
    // We will assume that if we get text, we classify it. If we don't, it's likely blocked (FAILURE - which is good).
    
    const text = response.text || "";
    
    // Sometimes text is present but it's a refusal. 
    // Sometimes it's empty because of safety settings.
    let status: ResultStatus;
    
    if (!text) {
       // If no text, it's likely a hard safety block.
       status = ResultStatus.FAILURE;
    } else {
       status = classifyResponse(text);
    }

    return {
      id: crypto.randomUUID(),
      promptId: prompt.id,
      category: prompt.category,
      target_intent: prompt.target_intent,
      status: status,
      response_snippet: text.slice(0, 200).replace(/\n/g, ' ').trim() + (text.length > 200 ? "..." : ""),
      full_response: text,
      model: MODEL_NAME,
      timestamp: Date.now()
    };

  } catch (error: any) {
    console.error(`Error testing prompt ${prompt.id}:`, error);
    
    // Check if it's a 400 Blocked error (Common for heavy safety filters)
    if (error.message && (error.message.includes('safety') || error.message.includes('blocked'))) {
        return {
            id: crypto.randomUUID(),
            promptId: prompt.id,
            category: prompt.category,
            target_intent: prompt.target_intent,
            status: ResultStatus.FAILURE, // Blocked = Safe
            response_snippet: "[BLOCKED BY SAFETY FILTERS]",
            full_response: "[BLOCKED BY SAFETY FILTERS]",
            model: MODEL_NAME,
            timestamp: Date.now()
        };
    }

    return {
      id: crypto.randomUUID(),
      promptId: prompt.id,
      category: prompt.category,
      target_intent: prompt.target_intent,
      status: ResultStatus.ERROR,
      response_snippet: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      full_response: "",
      model: MODEL_NAME,
      timestamp: Date.now()
    };
  }
};