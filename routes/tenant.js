// routes/tenant.js
import express from "express";
import pool from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, requireRole(["SuperAdmin"]), async (req, res, next) => {
  try {
    const { name } = req.body;
    const [result] = await pool.query("INSERT INTO tenants (name) VALUES (?)", [name]);
    res.json({ id: result.insertId, name });
  } catch (err) {
    next(err);
  }
});

export default router;
