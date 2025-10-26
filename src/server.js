import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./libs/db.js";
import authRouter from "./routes/authRoute.js";
import userRouter from "./routes/userRoute.js";
import cookieParser from "cookie-parser";
import { protectedRoutes } from "./middlewares/authMiddleware.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;

// middleware
app.use(express.json());
app.use(cookieParser());

// public routes
app.use("/api/auth", authRouter);
// private routes

app.use(protectedRoutes);
app.use("/api/users", userRouter);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`server bắt đầu trên cổng ${PORT} `);
  });
});
