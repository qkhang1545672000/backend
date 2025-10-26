import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.log("lỗi khi kết nối csdl", error);
    process.exit(1);
  }
};
