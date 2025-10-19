
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash-image';
const restorationPrompt = `Analyze this old photograph. Your task is to perform a complete restoration. This includes: 
1. Colorization: If the photo is black and white or sepia, apply realistic and historically appropriate colors. 
2. Noise & Blemish Removal: Eliminate scratches, dust, grain, and other age-related imperfections. 
3. Quality Enhancement: Improve sharpness, clarity, and overall resolution. 
The final output should be a clean, vibrant, and high-quality modern digital image that faithfully restores the original scene. Do not add any text, watermarks, or extra elements to the image.`;

export async function restorePhoto(base64Data: string, mimeType: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: restorationPrompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    if (firstPart && firstPart.inlineData) {
      const restoredBase64 = firstPart.inlineData.data;
      const restoredMimeType = firstPart.inlineData.mimeType;
      return `data:${restoredMimeType};base64,${restoredBase64}`;
    } else {
      throw new Error('No image data found in the API response.');
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to restore photo. The API call returned an error.");
  }
}
