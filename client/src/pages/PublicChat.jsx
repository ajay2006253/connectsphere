import { useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

export default function PublicChat() {
  const { username } = useParams();
  const socketRef = useRef(null);

  const [guestName, setGuestName] = useState("");
  const [me, setMe] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // ================= SOCKET CONNECT =================
  useEffect(() => {
    if (!me) return;

    socketRef.current = io(BACKEND, {
      transports: ["websocket"],
    });

    socketRef.current.emit("join", me);

    socketRef.current.on("privateMessage", (msg) => {
      if (
        (msg.sender === me && msg.receiver === username) ||
        (msg.sender === username && msg.receiver === me)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [me, username]);

  // ================= LOAD HISTORY =================
  useEffect(() => {
    if (!me) return;

    const loadMessages = async () => {
      try {
        const res = await fetch(
          `${BACKEND}/api/messages/${me}/${username}`
        );
        const data = await res.json();
        setMessages(data || []);
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    };

    loadMessages();
  }, [me, username]);

  const startChat = () => {
    if (!guestName.trim()) return;
    setMe(guestName.trim());
  };

  const send = () => {
    if (!text.trim() || !socketRef.current) return;

    socketRef.current.emit("privateMessage", {
      from: me,
      to: username,
      message: text.trim(),
    });

    setText("");
  };

  // ================= FIRST SCREEN =================
  if (!me) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="bg-slate-900 p-6 rounded-2xl w-80 border border-slate-700">
          <h2 className="text-lg font-bold mb-2 text-center">
            Chat with ConnectSphere Admin
          </h2>

          <p className="text-center text-emerald-400 mb-4">
            {username}
          </p>

          <input
            placeholder="Enter your name"
            className="w-full p-3 bg-slate-800 rounded mb-3 outline-none"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
          />

          <button
            onClick={startChat}
            className="w-full bg-emerald-600 p-3 rounded font-semibold"
          >
            Start Chat
          </button>
        </div>
      </div>
    );
  }

  // ================= CHAT SCREEN =================
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-800 text-center">
        <h2 className="text-lg font-bold">
          ConnectSphere Admin
        </h2>
        <p className="text-emerald-400 text-sm">{username}</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m._id}
            className={`flex ${
              m.sender === me ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] p-3 rounded-2xl ${
                m.sender === me
                  ? "bg-emerald-600"
                  : "bg-slate-800 border border-slate-700"
              }`}
            >
              <p className="text-sm">{m.text}</p>
              <p className="text-[10px] opacity-60 mt-1">
                {m.createdAt
                  ? new Date(m.createdAt).toLocaleTimeString()
                  : ""}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-slate-800 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 p-3 rounded bg-slate-900 border border-slate-700 outline-none"
          placeholder="Type message..."
        />
        <button
          onClick={send}
          className="px-5 rounded bg-emerald-600 font-semibold"
        >
          Send
        </button>
      </div>
    </div>
  );
}