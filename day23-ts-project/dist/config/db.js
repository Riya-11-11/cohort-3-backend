import mongoose from "mongoose";
import ENV from "./env.js";
export async function connectToDB() {
    try {
        await mongoose.connect(ENV.MONGO_URI);
        console.log("Connected to the database successfully!");
    }
    catch (error) {
        console.error("Failed to connect to database", error);
        process.exit(1);
    }
}
