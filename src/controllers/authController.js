import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Session from "../models/Session.js";
const ACCESS_TOKEN_TTL = "30m"; // thường là duois 15m
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000; // 14 ngày
export const signUp = async (req, res) => {
  try {
    const { username, password, email, firstName, lastName } =
      req.body;
    if (!username || !password || !email || !firstName || !lastName) {
      return res
        .status(400)
        .json({ message: "All fields are required" });
    }
    // kiểm tra username đã tồn tại hay chưa
    const duplicate = await User.findOne({ username });
    if (duplicate) {
      return res
        .status(409)
        .json({ message: "Username already exists" });
    }
    // mã hóa password
    const hashedPassword = await bcrypt.hash(password, 10); //salt =10
    //tạo user mới
    await User.create({
      username,
      hashedPassword,
      email,
      displayName: `${firstName} ${lastName}`,
    });
    //return
    return res.sendStatus(204);
  } catch (error) {
    console.log("lỗi khi gọi signUp", error);
    return res.status(500).json({ message: "lỗi hệ thống" });
  }
};

export const signIn = async (req, res) => {
  try {
    //lấy input
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Thiếu username hoặc password" });
    }

    // lấy hashedPassword từ database để so với password nhập vào
    const user = await User.findOne({ username });

    if (!user) {
      return res
        .status(401)
        .json({ message: "Username hoặc password không đúng" });
    }

    //kiểm tra password
    const passwordCorrect = await bcrypt.compare(
      password,
      user.hashedPassword
    );

    if (!passwordCorrect) {
      return res
        .status(401)
        .json({ message: "Username hoặc password không đúng" });
    }
    //nếu khớp, tạo accessToken với JWT
    const accessToken = jwt.sign(
      { userId: user.id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: ACCESS_TOKEN_TTL }
    );
    // tạo refresh token
    const refreshToken = crypto.randomBytes(64).toString("hex");
    //tạo session mới để lưu refresh token
    await Session.create({
      userId: user._id,
      refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
    });
    // trả refresh token về trong cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none", //backend, frontend deploy rieng
      maxAge: REFRESH_TOKEN_TTL, //14 ngày
    });
    // trả access token về trong res
    return res.status(200).json({
      message: `User ${user.displayName} đã logged i`,
      accessToken,
    });
  } catch (error) {
    console.log("lỗi khi gọi signIn", error);
    return res.status(500).json({ message: "lỗi hệ thống" });
  }
};

export const signOut = async (req, res) => {
  try {
    // lấy refresh Token từ cookie
    const token = req.cookies?.refreshToken;
    if (token) {
      // xóa refresh token trong session
      await Session.deleteOne({ refreshToken: token });
      // xóa cookie
      res.clearCookie("refreshToken");
    }
    return res.sendStatus(204);
  } catch (error) {
    console.error("lỗi khi gọi signOut", error);
    return res.status(500).json({ message: "lỗi hệ thống" });
  }
};
