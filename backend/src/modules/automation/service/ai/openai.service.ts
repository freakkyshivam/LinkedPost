 
 import OpenAI from "openai";

export default async function generateContentUsingOpenai(prompt : string, key : string) {

    console.log("OPEN ai key ",key);
    

  const client = new OpenAI({
    apiKey : key
  });
    const response = await client.responses.create({
    model: "gpt-5.4",
    input: prompt
});

console.log(response.output_text);
  
}

 
 