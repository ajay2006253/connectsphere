import express from "express";

const router = express.Router();

// Simple login route
router.post("/login", (req, res) => {
  const { username } = req.body;

  if (!username || username.trim() === "") {
    return res.status(400).json({ message: "Username required" });
  }

  res.json({
    username: username.trim(),
  });
});

export default router;