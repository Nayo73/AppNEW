
import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptItem } from "../types";

export const parseReceiptImage = async (base64Image: string): Promise<ReceiptItem[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analiza esta imagen de un ticket de restaurante. 
    Extrae todos los productos individuales, su cantidad y el precio unitario.
    Ignora el total final, impuestos o propinas. 
    Asegúrate de capturar nombres legibles.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: 'Nombre del producto' },
              quantity: { type: Type.NUMBER, description: 'Cantidad consumida según el ticket' },
              pricePerUnit: { type: Type.NUMBER, description: 'Precio de una sola unidad' },
              totalPrice: { type: Type.NUMBER, description: 'Precio total de esa línea (cantidad * precio unitario)' },
            },
            required: ["name", "quantity", "pricePerUnit", "totalPrice"],
          },
        },
      },
    });

    const jsonStr = response.text.trim();
    const items = JSON.parse(jsonStr);
    
    // Add unique IDs to the items
    return items.map((item: any, index: number) => ({
      ...item,
      id: `item-${index}-${Date.now()}`
    }));
  } catch (error) {
    console.error("Error parsing receipt:", error);
    throw new Error("No se pudo procesar el ticket correctamente. Intenta de nuevo o sube una foto más clara.");
  }
};
