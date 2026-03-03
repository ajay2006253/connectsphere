import express from "express";
import FriendRequest from "../models/FriendRequest.js";

const router = express.Router();

// Send Friend Request
router.post("/send", async (req, res) => {
  try {
    const { from, to } = req.body;

    if (!from || !to) {
      return res.status(400).json({ message: "Missing data" });
    }

    const existing = await FriendRequest.findOne({
      from,
      to,
      status: "pending",
    });

    if (existing) {
      return res.json({ message: "Already Sent" });
    }

    const request = new FriendRequest({ from, to });
    await request.save();

    res.json({ message: "Request Sent Successfully" });
  } catch (err) {
    console.error("Send Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Get Pending Requests
router.get("/:username", async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      to: req.params.username,
      status: "pending",
    });

    res.json(requests);
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Accept Request
router.post("/accept", async (req, res) => {
  try {
    const { id } = req.body;

    await FriendRequest.findByIdAndUpdate(id, {
      status: "accepted",
    });

    res.json({ message: "Accepted" });
  } catch (err) {
    console.error("Accept Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Decline Request
router.post("/decline", async (req, res) => {
  try {
    const { id } = req.body;

    await FriendRequest.findByIdAndUpdate(id, {
      status: "declined",
    });

    res.json({ message: "Declined" });
  } catch (err) {
    console.error("Decline Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;