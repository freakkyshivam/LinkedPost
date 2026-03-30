 
import {
  GoogleGenAI,
} from '@google/genai';
 

export default async function generateContentUsingGemini(prompt : string, key : string) {
  const ai = new GoogleGenAI({
    apiKey: key
  });
  const tools = [
    {
      googleSearch: {
      }
    },
  ];
 
  const model = 'gemini-3-flash-preview';
  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: prompt,
        },
      ],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    contents,
  });
  let fileIndex = 0;
  let arr=[]
  for await (const chunk of response) {
    console.log(chunk.text);
    arr.push(chunk.text)
  }
  return arr;
}

 
 