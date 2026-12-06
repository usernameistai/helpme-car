import mongoose from "mongoose";
// import dotenv from "dotenv";
// dotenv.config();
// Load environment variables from .env

// MongoDB connection
export const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/helpme-car';
export const PORT = Number(process.env.PORT) || 5000; // Added Number

export const connectDB = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log("💚 MongoDB connected");
  }
   catch (err) {
    console.error("❌ MongoDB connection error", err);
    process.exit(1);
   }
};