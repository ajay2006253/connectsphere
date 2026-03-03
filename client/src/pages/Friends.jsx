import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const BACKEND =
  process.env.NODE_ENV === "production"
    ? "https://connectsphere-1-cd9i.onrender.com"
    : "http://localhost:5000";

function Friends() {
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [friendName, setFriendName] = useState("");

  const user = JSON.parse(sessionStorage.getItem("user"));
  const username = user?.username;

  // ================= FETCH REQUESTS =================
  const fetchRequests = async () => {
    if (!username) return;

    try {
      const res = await fetch(
        `${BACKEND}/api/friends/${username}`
      );
      const data = await res.json();
      setRequests(data || []);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  // ================= SOCKET =================
  useEffect(() => {
    if (!username) return;

    socketRef.current = io(BACKEND, {
      transports: ["websocket"],
    });

    socketRef.current.emit("join", username);

    socketRef.current.on("onlineUsers", (users) => {
      setOnlineUsers(users.filter((u) => u !== username));
    });

    fetchRequests();

    const interval = setInterval(() => {
      fetchRequests();
    }, 5000);

    return () => {
      clearInterval(interval);
      socketRef.current?.disconnect();
    };
  }, [username]);

  // ================= SEND REQUEST =================
  const sendRequest = async () => {
    if (!friendName.trim()) return;

    try {
      const res = await fetch(`${BACKEND}/api/friends/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: username,
          to: friendName.trim(),
        }),
      });

      const data = await res.json();
      alert(data.message || "Request Sent");
      setFriendName("");
    } catch (err) {
      console.error("Send Error:", err);
    }
  };

  // ================= ACCEPT =================
  const acceptRequest = async (id) => {
    try {
      await fetch(`${BACKEND}/api/friends/accept`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      fetchRequests();
    } catch (err) {
      console.error("Accept Error:", err);
    }
  };

  // ================= DECLINE =================
  const declineRequest = async (id) => {
    try {
      await fetch(`${BACKEND}/api/friends/decline`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      fetchRequests();
    } catch (err) {
      console.error("Decline Error:", err);
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-black text-white">
      <div className="w-96 space-y-6">

        <h2 className="text-xl font-bold">Send Friend Request</h2>

        <input
          type="text"
          placeholder="Enter username"
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          className="w-full p-2 bg-gray-800 rounded"
        />

        <button
          onClick={sendRequest}
          className="w-full bg-blue-500 p-2 rounded"
        >
          Send Request
        </button>

        <hr />

        <h2 className="text-xl font-bold">Incoming Requests</h2>

        {requests.length === 0 && (
          <div className="text-gray-400 text-center">
            No pending requests
          </div>
        )}

        {requests.map((req) => (
          <div key={req._id} className="bg-gray-800 p-3 rounded">
            {req.from} wants to chat
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => acceptRequest(req._id)}
                className="bg-green-500 px-3 py-1 rounded"
              >
                Accept
              </button>
              <button
                onClick={() => declineRequest(req._id)}
                className="bg-red-500 px-3 py-1 rounded"
              >
                Decline
              </button>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}

export default Friends;