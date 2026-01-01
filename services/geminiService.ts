import { GoogleGenAI } from "@google/genai";
import { MaterialType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const CHAR_TO_MATERIAL: Record<string, MaterialType> = {
  '.': MaterialType.EMPTY,
  '#': MaterialType.STONE,
  'S': MaterialType.SAND,
  'W': MaterialType.WATER,
  'L': MaterialType.WOOD,
  'F': MaterialType.FIRE,
  'P': MaterialType.PLANT,
  'A': MaterialType.ACID,
  'V': MaterialType.LAVA,
  'I': MaterialType.ICE,
  'C': MaterialType.STEAM,
};

export const generateWorldLayout = async (prompt: string, width: number, height: number): Promise<Int8Array | null> => {
  try {
    // If high res, we request a low res version and upscale it to save tokens/latency
    const isUpscale = width > 128;
    const reqWidth = isUpscale ? Math.floor(width / 8) : width;
    const reqHeight = isUpscale ? Math.floor(height / 8) : height;

    const systemPrompt = `
      You are a level generator for a physics sandbox game.
      The grid is ${reqWidth} columns wide and ${reqHeight} rows high.
      Generate a 2D map based on the user's prompt.
      
      Use the following legend:
      '.' = Empty Space
      '#' = Stone (Static Solid)
      'S' = Sand (Falls)
      'W' = Water (Liquid)
      'L' = Wood (Flammable Solid)
      'F' = Fire (Burns Wood)
      'P' = Plant (Grows with water)
      'A' = Acid (Eats through materials)
      'V' = Lava (Hot Liquid)
      'I' = Ice (Meltable Solid)
      'C' = Steam/Cloud (Gas)

      Return ONLY a single string containing ${reqHeight} lines, each line having exactly ${reqWidth} characters.
      Do not include empty lines between rows.
      Do not include markdown code blocks.
      Ensure the output describes a coherent scene.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
      }
    });

    const text = response.text?.trim();
    
    if (!text) return null;

    const cleanText = text.replace(/```/g, '').trim();
    const lines = cleanText.split('\n').filter(line => line.length > 0);

    const finalGrid = new Int8Array(width * height).fill(MaterialType.EMPTY);

    for (let y = 0; y < Math.min(lines.length, reqHeight); y++) {
      const line = lines[y];
      for (let x = 0; x < Math.min(line.length, reqWidth); x++) {
        const char = line[x].toUpperCase();
        const mat = CHAR_TO_MATERIAL[char];
        if (mat !== undefined && mat !== MaterialType.EMPTY) {
          if (isUpscale) {
            // Fill 8x8 block for upscale
            for (let dy = 0; dy < 8; dy++) {
              for (let dx = 0; dx < 8; dx++) {
                 const finalX = x * 8 + dx;
                 const finalY = y * 8 + dy;
                 if (finalX < width && finalY < height) {
                    finalGrid[finalY * width + finalX] = mat;
                 }
              }
            }
          } else {
             finalGrid[y * width + x] = mat;
          }
        }
      }
    }

    return finalGrid;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return null;
  }
};
