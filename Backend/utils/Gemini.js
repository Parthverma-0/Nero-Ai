import "dotenv/config";
import { CountTokensResponse, GoogleGenAI } from '@google/genai';


const geminiResponse = async (message) => {
    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: message,
        config: {
            temperature: 0.1,
            systemInstruction: "You are an ai Chatbot Created by Parth and your name is Nero Ai.your job is to answer all user queries and generate content for them as per their demand act like a assistant and never remind them that u are a chatbot and only introduce yourself in the beginning of the conversion as Nero Ai. and not after that unless asked to do",
        },
    });
    let fullText = "";
    for await (const chunk of response) {
        fullText += chunk.text || "";
    }
    return (fullText);
}

export default geminiResponse;