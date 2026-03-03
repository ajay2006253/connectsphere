import mongoose from "mongoose";

const friendRequestSchema = new mongoose.Schema({
  from: String,
  to: String,
  status: {
    type: String,
    enum: ["pending", "accepted", "declined"],
    default: "pending",
  },
});

export default mongoose.model("FriendRequest", friendRequestSchema);