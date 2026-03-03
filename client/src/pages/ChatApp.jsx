import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

export default function ChatApp() {
  const socketRef = useRef(null);

  const storedUser = JSON.parse(sessionStorage.getItem("user"));
  const me = storedUser?.username;

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState("");

  // ================= SOCKET CONNECTION =================
  useEffect(() => {
    if (!me) return;

    socketRef.current = io(BACKEND, {
      transports: ["websocket"],
      withCredentials: true,
    });

    socketRef.current.emit("join", me);

    socketRef.current.on("onlineUsers", (users) => {
      setOnlineUsers(users.filter((u) => u !== me));
    });

    socketRef.current.on("privateMessage", (msg) => {
      if (
        (msg.sender === me && msg.receiver === selectedUser) ||
        (msg.sender === selectedUser && msg.receiver === me)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    socketRef.current.on("typing", ({ from }) => {
      if (from === selectedUser) setTypingUser(from);
    });

    socketRef.current.on("stopTyping", ({ from }) => {
      if (from === selectedUser) setTypingUser("");
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [me, selectedUser]);

  // ================= LOAD MESSAGE HISTORY =================
  useEffect(() => {
    if (!me || !selectedUser) return;

    const loadMessages = async () => {
      try {
        const res = await fetch(
          `${BACKEND}/api/messages/${me}/${selectedUser}`
        );
        const data = await res.json();
        setMessages(data || []);
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    };

    loadMessages();
  }, [me, selectedUser]);

  // ================= SEND MESSAGE =================
  const send = () => {
    if (!text.trim() || !selectedUser) return;

    socketRef.current.emit("privateMessage", {
      from: me,
      to: selectedUser,
      message: text.trim(),
    });

    setText("");
    socketRef.current.emit("stopTyping", { from: me, to: selectedUser });
  };

  const onTyping = (value) => {
    setText(value);
    if (!selectedUser) return;

    if (value.trim()) {
      socketRef.current.emit("typing", { from: me, to: selectedUser });
    } else {
      socketRef.current.emit("stopTyping", { from: me, to: selectedUser });
    }
  };

  // ================= COPY PUBLIC LINK =================
  const copyPublicLink = () => {
    const link = `${window.location.origin}/chat/${me}`;
    navigator.clipboard.writeText(link);
    alert("Public chat link copied!\n\nShare it with anyone to chat with you.");
  };

  // ================= UI =================
  return (
    <div className="h-full bg-slate-950 text-white flex">

      {/* LEFT PANEL */}
      <div className="w-[320px] border-r border-slate-800 p-4">
        <h2 className="text-lg font-bold">ConnectSphere</h2>

        <p className="text-xs text-slate-400 mt-1">
          Logged in as: {me}
        </p>

        <div className="mt-4">
          <button
            onClick={copyPublicLink}
            className="w-full bg-emerald-600 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-500 transition"
          >
            Copy Public Chat Link
          </button>
        </div>

        <h3 className="mt-6 mb-2 text-sm font-semibold text-slate-300">
          Online Users
        </h3>

        <div className="space-y-2">
          {onlineUsers.length === 0 && (
            <p className="text-xs text-slate-500">No users online</p>
          )}

          {onlineUsers.map((u) => (
            <button
              key={u}
              onClick={() => setSelectedUser(u)}
              className={`w-full text-left p-3 rounded-lg border ${
                selectedUser === u
                  ? "bg-slate-800 border-emerald-600"
                  : "bg-slate-900/40 border-slate-800"
              }`}
            >
              <div className="flex justify-between">
                <span className="font-semibold">{u}</span>
                <span className="text-xs text-emerald-400">● online</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-slate-800 p-4">
          {selectedUser ? (
            <>
              <h2 className="text-lg font-bold">{selectedUser}</h2>
              <p className="text-xs text-slate-400">
                {typingUser ? `${typingUser} is typing...` : "Active now"}
              </p>
            </>
          ) : (
            <h2 className="text-slate-400">
              Select a user to start chatting
            </h2>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m._id}
              className={`flex ${
                m.sender === me ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-2xl ${
                  m.sender === me
                    ? "bg-emerald-600"
                    : "bg-slate-800 border border-slate-700"
                }`}
              >
                <p className="text-sm">{m.text}</p>
                <p className="text-[10px] mt-1 opacity-70">
                  {new Date(m.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800 flex gap-2">
          <input
            value={text}
            onChange={(e) => onTyping(e.target.value)}
            disabled={!selectedUser}
            placeholder={
              selectedUser
                ? "Type a message..."
                : "Select a user first"
            }
            className="flex-1 p-3 rounded bg-slate-900 border border-slate-700 outline-none"
          />
          <button
            onClick={send}
            disabled={!selectedUser}
            className="px-6 rounded bg-emerald-600 font-semibold disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}