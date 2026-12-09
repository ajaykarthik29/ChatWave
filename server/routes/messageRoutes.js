const express = require("express");
const mongoose = require("mongoose");

const Message = require("../models/Message");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get conversation history
router.get("/conversation/:friendId", authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({
        message: "Invalid friend ID"
      });
    }

    const user = await User.findById(userId);

    if (!user || !user.friends.some(
      (friend) => friend.toString() === friendId
    )) {
      return res.status(403).json({
        message: "You can only view conversations with your friends"
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: friendId },
        { sender: friendId, receiver: userId }
      ]
    })
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json(messages);

  } catch (error) {
    res.status(500).json({
      message: "Failed to load messages",
      error: error.message
    });
  }
});

module.exports = router;