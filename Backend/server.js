import "dotenv/config";
import express from "express";
import cors from "cors";
import { CountTokensResponse, GoogleGenAI } from '@google/genai';
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js"

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(cors());

app.use("/api",chatRoutes);

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
    connectDb();
});


const connectDb = async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected to db");
    }catch(err){
        console.log("unable to connect to database")
        console.log(err);
    };
};

// const ai = new GoogleGenAI({});

// async function main() {
//   const response = await ai.models.generateContentStream({
//     model: "gemini-2.5-flash",
//     contents: "Explain how AI works",
//   });

//   for await (const chunk of response) {
//     console.log(chunk.text);
//   }
// }
// await main();

// async function main() {
//     const response = await ai.models.generateContentStream({
//         model: "gemini-2.5-flash",
//         contents: " Hi,am a full stack developer how re u ",
//         config: {
//             temperature: 0.1,
//             systemInstruction: "You are an ai Chatbot Created by Parth and your name is Nero Ai.your job is to answer all user queries and generate content for them as per their demand act like a assistant and never remind them that u are a chatbot and always introduce yourself in the beginning ",
//         },
//     });
//     let fullText = "";
//     for await (const chunk of response) {
//         console.log(chunk.text);
//         fullText += chunk.text || "";
//     }
// }

// await main();

