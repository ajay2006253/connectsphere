import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";
import Message from "./models/Message.js";
import authRoutes from "./routes/auth.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: "*" }));
app.use(express.json());

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

/* ================= MONGODB ================= */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("Mongo Error:", err.message));

/* ================= GEMINI AI ROUTE ================= */

app.post("/api/ai", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.json({ reply: "Please type something first." });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: message }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "AI could not generate a response.";

    res.json({ reply });

  } catch (error) {
    console.log("AI Error:", error);
    res.json({ reply: "AI server error." });
  }
});

/* ================= SOCKET.IO ================= */

const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

let onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (username) => {
    onlineUsers[username] = socket.id;
    socket.username = username;

    io.emit("onlineUsers", Object.keys(onlineUsers));
  });

  socket.on("privateMessage", async ({ from, to, message }) => {
    try {
      const newMessage = await Message.create({
        sender: from,
        receiver: to,
        text: message,
      });

      const receiverSocket = onlineUsers[to];

      if (receiverSocket) {
        io.to(receiverSocket).emit("privateMessage", newMessage);
      }

      socket.emit("privateMessage", newMessage);

    } catch (err) {
      console.log(err);
    }
  });

  socket.on("disconnect", () => {
    if (socket.username) {
      delete onlineUsers[socket.username];
      io.emit("onlineUsers", Object.keys(onlineUsers));
    }
  });
});

/* ================= MESSAGE HISTORY ================= */

app.get("/api/messages/:user1/:user2", async (req, res) => {
  const { user1, user2 } = req.params;

  try {
    const messages = await Message.find({
      $or: [
        { sender: user1, receiver: user2 },
        { sender: user2, receiver: user1 },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ================= START SERVER ================= */

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});