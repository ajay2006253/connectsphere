import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";
import fetch from "node-fetch";
import Message from "./models/Message.js";
import authRoutes from "./routes/auth.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

app.use(cors({
  origin: "*",   // allow frontend from Vercel
}));
app.use(express.json());

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

// ================= MONGODB =================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) =>
    console.error("❌ Mongo connection error:", err.message)
  );

// ================= AI ROUTE =================
app.post("/api/ai", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ reply: "No message provided." });
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: message }],
        }),
      }
    );

    const data = await response.json();

    if (!data.choices) {
      console.log("OpenAI Error:", data);
      return res.status(500).json({ reply: "AI failed." });
    }

    res.json({
      reply: data.choices[0].message.content,
    });

  } catch (error) {
    console.error("AI ERROR:", error);
    res.status(500).json({ reply: "AI server error." });
  }
});

// ================= SOCKET.IO =================
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

let onlineUsers = {};

io.on("connection", (socket) => {
  console.log("🟢 User Connected:", socket.id);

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
      console.log("Message error:", err.message);
    }
  });

  socket.on("typing", ({ from, to }) => {
    const receiverSocket = onlineUsers[to];
    if (receiverSocket) {
      io.to(receiverSocket).emit("typing", { from });
    }
  });

  socket.on("stopTyping", ({ from, to }) => {
    const receiverSocket = onlineUsers[to];
    if (receiverSocket) {
      io.to(receiverSocket).emit("stopTyping", { from });
    }
  });

  socket.on("disconnect", () => {
    if (socket.username) {
      delete onlineUsers[socket.username];
      io.emit("onlineUsers", Object.keys(onlineUsers));
    }
  });
});

// ================= MESSAGE HISTORY API =================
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

// ================= START SERVER =================
httpServer.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});