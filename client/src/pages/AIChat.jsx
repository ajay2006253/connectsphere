import { useState } from "react";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

function AIChat() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const askAI = async () => {
    if (!question.trim()) return;

    try {
      const res = await fetch(`${BACKEND}/api/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      setAnswer(data.reply);
    } catch (error) {
      setAnswer("AI not responding.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">

      <h2 className="text-3xl font-bold">ConnectSphere AI</h2>

      <input
        type="text"
        placeholder="Ask anything..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="p-3 w-96 rounded bg-slate-800 text-white"
      />

      <button
        onClick={askAI}
        className="bg-emerald-600 px-6 py-2 rounded"
      >
        Ask AI
      </button>

      {answer && (
        <div className="bg-slate-800 p-4 rounded w-96">
          {answer}
        </div>
      )}

    </div>
  );
}

export default AIChat;