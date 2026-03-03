import { useState } from "react";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim()) return;
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      const userObj = { username: data.username || username.trim() };

      sessionStorage.setItem("user", JSON.stringify(userObj));
      onLogin(userObj);

    } catch (error) {
      console.error("Login Error:", error);
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#020617] to-black">
      <div className="bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 w-96 text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">
          ConnectSphere Login
        </h2>

        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full p-3 rounded-lg bg-white/10 border border-white/20 outline-none mb-4"
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-lg font-semibold hover:scale-105 transition disabled:opacity-50"
        >
          {loading ? "Loading..." : "Login"}
        </button>
      </div>
    </div>
  );
}

export default Login;