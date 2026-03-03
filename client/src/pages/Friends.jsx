import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

function Friends() {
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [friendName, setFriendName] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  // Fetch friend requests
  const fetchRequests = async () => {
    if (!user?.username) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/friends/${user.username}`
      );
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  useEffect(() => {
    if (!user?.username) return;

    // Connect socket
    socketRef.current = io("http://localhost:5000");

    socketRef.current.emit("join", user.username);

    socketRef.current.on("onlineUsers", (users) => {
      setOnlineUsers(users.filter((u) => u !== user.username));
    });

    // Initial fetch
    fetchRequests();

    // Auto refresh every 3 seconds
    const interval = setInterval(() => {
      fetchRequests();
    }, 3000);

    return () => {
      clearInterval(interval);
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const sendRequest = async () => {
    if (!friendName.trim()) return;

    try {
      await fetch("http://localhost:5000/api/friends/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: user.username,
          to: friendName,
        }),
      });

      alert("Request Sent");
      setFriendName("");
    } catch (err) {
      console.error("Error sending request:", err);
    }
  };

  const acceptRequest = async (id) => {
    try {
      await fetch("http://localhost:5000/api/friends/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      fetchRequests();
    } catch (err) {
      console.error("Error accepting request:", err);
    }
  };

  const declineRequest = async (id) => {
    try {
      await fetch("http://localhost:5000/api/friends/decline", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      fetchRequests();
    } catch (err) {
      console.error("Error declining request:", err);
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
const sendRequest = async () => {
  if (!friendName.trim()) return;

  try {
    const res = await fetch("http://localhost:5000/api/friends/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: user.username,
        to: friendName,
      }),
    });

    const data = await res.json();
    console.log(data);

    alert(data.message);

    setFriendName("");
  } catch (err) {
    console.error("Send Error:", err);
  }
};