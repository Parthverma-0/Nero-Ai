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


