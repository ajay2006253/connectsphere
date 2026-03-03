import { useState } from "react";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

function AIChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input;
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND}/api/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: data.reply || "AI returned empty response.",
        },
      ]);
    } catch (error) {
      console.error("AI Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: "⚠️ AI connection failed. Check backend.",
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0b1120] via-[#0f172a] to-[#020617]">
      <div className="w-full max-w-4xl h-[600px] bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 flex flex-col p-6 shadow-2xl">

        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-3 rounded-2xl max-w-md text-sm shadow-md ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-br-none"
                    : "bg-white/10 border border-white/20 text-gray-200 rounded-bl-none"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-gray-300">
                AI is thinking...
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 p-3 rounded-xl bg-white/10 border border-white/20 outline-none focus:border-cyan-400 transition"
            placeholder="Ask AI anything..."
          />

          <button
            onClick={sendMessage}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-xl shadow-lg hover:scale-105 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default AIChat;