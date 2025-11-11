import mongoose from "mongoose";
import dotenv from "dotenv";
import Task from "../models/taskModel.js";

dotenv.config();
async function migrate(){
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for migration");  

    const res = await Task.updateMany(
        {
            $or: [
                { priority: { $exists: false } },
                { deadline: { $exists: false } },
                { tags: { $exists: false } },
                { subtasks: { $exists: false } }
            ],
        },
        {
            $set: {
                priority: "Low",
                deadline: null,
                tags: [],
                subtasks: [],
            },
        }
    );
    console.log('Migration result:', res);
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB after migration");
    }
migrate().catch((err) => {
    console.error("Migration failed", err);
    process.exit(1);
});