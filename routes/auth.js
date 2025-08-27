import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const router = express.Router();

// Login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Find user
    const [rows] = await pool.query(
      "SELECT u.id, u.name, u.email, u.password, r.name AS role, u.tenant_id " +
      "FROM users u JOIN roles r ON u.role_id = r.id WHERE email = ?",
      [email]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // 3. Generate tokens
    const payload = { id: user.id, role: user.role, tenant_id: user.tenant_id };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, role: user.role, tenant_id: user.tenant_id }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
