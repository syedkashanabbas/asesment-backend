import express from "express";
import pool from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// get all notifications for logged-in user
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// mark as read
router.put("/:id/read", authMiddleware, async (req, res, next) => {
  try {
    await pool.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    res.json({ message: "Marked as read" });
  } catch (err) {
    next(err);
  }
});

// mark as unread
router.put("/:id/unread", authMiddleware, async (req, res, next) => {
  try {
    await pool.query(
      "UPDATE notifications SET is_read = FALSE WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    res.json({ message: "Marked as unread" });
  } catch (err) {
    next(err);
  }
});

export default router;
