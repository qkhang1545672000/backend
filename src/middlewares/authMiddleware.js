import jwt from "jsonwebtoken";
import User from "../models/User.js";
export const protectedRoutes = (req, res, next) => {
  try {
    // lấy token từ header
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>
    if (!token) {
      return res
        .status(401)
        .json({ message: "Không tìm thấy access token" });
    }
    // xác nhận token hợp lệ
    jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET,
      async (err, decodedUser) => {
        if (err) {
          console.log(err);
          return res.status(403).json({
            message: "Access token hết hạn hoặc không đúng",
          });
        }
        // tìm user

        const user = await User.findById(decodedUser.userId).select(
          "-hashedPassword"
        ); // lấy thông tin user từ database

        if (!user) {
          return res
            .status(404)
            .json({ message: "User không tồn tại" });
        }
        // trả user về trong req
        // gán user vào req
        req.user = user;
        next();
      }
    );
  } catch (error) {
    console.error("lỗi khi xác minh JWT trong authMiddleware", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
