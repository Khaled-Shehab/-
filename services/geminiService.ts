import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

type Base64Image = {
    data: string;
    mimeType: string;
}

export const generateEmbraceImage = async (
    youngerImage: Base64Image,
    olderImage: Base64Image
): Promise<string> => {
  const youngerImagePart = {
    inlineData: {
      data: youngerImage.data,
      mimeType: youngerImage.mimeType,
    },
  };

  const olderImagePart = {
    inlineData: {
      data: olderImage.data,
      mimeType: olderImage.mimeType,
    },
  };

  const prompt = `أرجوك ادمج هاتين الصورتين في صورة واحدة فنية ومؤثرة. الصورة الأولى لشخص في صغره، والثانية لنفس الشخص في كبره.
المطلوب: إنشاء صورة تُظهر الشخص في صورته الأكبر سنًا وهو يحتضن بحنان وعاطفة نفسه في صورته الأصغر سنًا.
- حافظ على ملامح الوجه الأصلية قدر الإمكان في كلا الشخصيتين.
- اجعل الخلفية بسيطة وغير مشتتة للتركيز على اللحظة العاطفية.
- يجب أن تكون النتيجة النهائية صورة واحدة متكاملة وواقعية.
- لا تضف أي نصوص أو علامات مائية على الصورة.`;

  const textPart = { text: prompt };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [youngerImagePart, olderImagePart, textPart],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
  }

  throw new Error("The API did not return an image.");
};
