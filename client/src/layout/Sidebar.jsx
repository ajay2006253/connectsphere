import { Bot, Users, Globe } from "lucide-react";

function Sidebar({ active, setActive }) {
  return (
    <div className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col justify-between">
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
          ConnectSphere
        </h1>

        <div className="mt-10 space-y-6">

          <button
            onClick={() => setActive("ai")}
            className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all duration-300 ${
              active === "ai"
                ? "bg-cyan-500/20 text-cyan-400"
                : "hover:bg-white/10"
            }`}
          >
            <Bot size={20} /> AI Chat
          </button>

          <button
            onClick={() => setActive("friends")}
            className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all duration-300 ${
              active === "friends"
                ? "bg-purple-500/20 text-purple-400"
                : "hover:bg-white/10"
            }`}
          >
            <Users size={20} /> Friends
          </button>

          <button
            onClick={() => setActive("rooms")}
            className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all duration-300 ${
              active === "rooms"
                ? "bg-emerald-500/20 text-emerald-400"
                : "hover:bg-white/10"
            }`}
          >
            <Globe size={20} /> Public Rooms
          </button>
          <button
  onClick={() => {
    localStorage.removeItem("user");
    window.location.reload();
  }}
  className="mt-6 text-sm text-red-400 hover:text-red-300"
>
  Logout
</button>

        </div>
      </div>

      <div className="text-sm text-gray-500">
        v2.0 Premium
      </div>
    </div>
  );
}

export default Sidebar;
<button
  onClick={() => {
    sessionStorage.removeItem("user");
    window.location.reload();
  }}
  className="mt-6 text-sm text-red-400 hover:text-red-300"
>
  Logout
</button>