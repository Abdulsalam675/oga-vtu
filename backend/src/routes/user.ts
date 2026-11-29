import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { completeProfileSchema } from "../../schemas/authSchema.js";
import { pool } from "../config/db.js";
import { toPublicUser } from "../utils/user.js";
import { clearRefreshCookieOptions } from "../config/refreshCookie.js";
import { hashString } from "../utils/hash.js";

const userRoutes = Router();

// Complete profile route
userRoutes.post("/complete-profile", authMiddleware, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      status: false,
      message: "Session expired. Please log in again.",
    });
  }

  const result = completeProfileSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: false,
      message: "Invalid input data",
      errors: result.error.issues.map((err) => err.message),
    });
  }

  const { fullName, phoneNumber } = result.data;
  const userId = req.user.id;

  try {
    const updatedResult = await pool.query(
      `UPDATE users 
       SET full_name = $1, 
           phone_number = $2, 
           profile_completed = true 
       WHERE id = $3 AND profile_completed = false 
       RETURNING email, full_name, phone_number, profile_completed, bvn_verified`,
      [fullName, phoneNumber, userId],
    );

    const updatedUser = updatedResult.rows[0];

    if (!updatedUser) {
      return res.status(400).json({
        status: false,
        message: "Profile has already been completed.",
      });
    }

    return res.status(200).json({
      status: true,
      message: "Profile completed successfully.",
      data: { user: toPublicUser(updatedUser) },
    });
  } catch (err: any) {
    console.error(err);

    if (err.code === "23505") {
      return res.status(409).json({
        status: false,
        message: "This phone number is already linked to another account.",
      });
    }

    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
});

userRoutes.get("/me", authMiddleware, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      status: false,
      message: "Session expired. Please log in again.",
    });
  }

  const userId = req.user?.id;
  try {
    const userResult = await pool.query(
      `SELECT email, phone_number, full_name, profile_completed, bvn_verified FROM users WHERE id = $1`,
      [userId],
    );

    const user = userResult.rows[0];
    if (!user) {
      return res.status(401).json({
        status: false,
        message: "Session expired. Please log in again.",
      });
    }

    return res.status(200).json({
      status: true,
      message: "User retrieved successfully",
      data: { user: toPublicUser(user) },
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ status: false, message: "Internal server error" });
  }
});

// Logout route
userRoutes.post("/logout", authMiddleware, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ status: false, message: "Not authorized" });
  }

  const userId = req.user.id;
  const rawRefreshToken = req.cookies.refreshToken;

  try {
    if (rawRefreshToken) {
      await pool.query(
        `DELETE FROM refresh_tokens WHERE user_id = $1 AND token_hash = $2`,
        [userId, hashString(rawRefreshToken)],
      );
    }

    res.clearCookie("refreshToken", clearRefreshCookieOptions);

    return res.status(200).json({
      status: true,
      message: "Logout successful.",
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ status: false, message: "Internal server error" });
  }
});

export default userRoutes;
