import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import AIChat from "./pages/AIChat";
import Login from "./pages/Login";
import ChatApp from "./pages/ChatApp";
import PublicChat from "./pages/PublicChat";

function App() {
  const [active, setActive] = useState("dashboard");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Chat Link */}
        <Route path="/chat/:username" element={<PublicChat />} />

        {/* Main App */}
        <Route
          path="/*"
          element={
            !user ? (
              <Login onLogin={setUser} />
            ) : (
              <div className="min-h-screen bg-slate-950 text-white flex">
                <Sidebar active={active} setActive={setActive} />
                <div className="flex-1">
                  {active === "dashboard" && <Dashboard />}
                  {active === "ai" && <AIChat />}
                  {active === "friends" && <ChatApp />}
                </div>
              </div>
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;