import mongoose from "mongoose";

/** Throws when the database cannot be reached, so the calling route can answer with an error. */
export const connectMongoDB = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local and restart the dev server.");
    await mongoose.connect(uri);
};
