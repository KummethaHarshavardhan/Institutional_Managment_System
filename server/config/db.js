import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDb = async () => {
    try {
        const mongoUrl = process.env.Mongo_URL;
        if (!mongoUrl) {
            throw new Error("Mongo_URL is missing from .env file");
        }
        console.log("MongoDB URL found:", mongoUrl.startsWith("mongodb"));
        await mongoose.connect(mongoUrl);
        console.log("MongoDB connected successfully");

    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        throw error;
    }
};

export default connectDb;