// routes/user.js
import express from "express";
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, requireRole(["SuperAdmin", "Admin"]), async (req, res, next) => {
  try {
    const { name, email, password, role_id, tenant_id } = req.body;

    // If Admin → force their tenant_id
    let finalTenantId = tenant_id;
    if (req.user.role === "Admin") {
      finalTenantId = req.user.tenant_id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (tenant_id, role_id, name, email, password) VALUES (?,?,?,?,?)",
      [finalTenantId, role_id, name, email, hashedPassword]
    );

    res.json({ id: result.insertId, name, email, role_id, tenant_id: finalTenantId });
  } catch (err) {
    next(err);
  }
});

export default router;
