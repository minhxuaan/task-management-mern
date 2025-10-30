import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/userModel.js"; 


dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const demoEmail = "demo@gmail.com";
    const demoPassword = "demo";

    // Xoá user cũ nếu có
    await User.deleteOne({ email: demoEmail });

    // Tạo user demo mới
    const hashedPassword = await bcrypt.hash(demoPassword, 10);
    await User.create({
      name: "Demo User",
      email: demoEmail,
      password: hashedPassword,
    });

    console.log("🌱 Demo user created successfully!");
    console.log(`Email: ${demoEmail} | Password: ${demoPassword}`);

    process.exit();
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
