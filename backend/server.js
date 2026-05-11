import express from 'express';
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import urlRoutes from "./routes/Url.js";
dotenv.config();
const app=express();
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({
    origin: FRONTEND_URL,
    methods: ["GET","POST","OPTIONS"],
}));
app.use(express.json());
app.use("/",urlRoutes);
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("Connected to MongoDB");
    const port = process.env.PORT || 5000;
    app.listen(port,()=>{
        console.log(`Server running on port ${port}`);
    })
})
.catch((err)=>{
    console.error("Error connecting to mongodb",err);

});