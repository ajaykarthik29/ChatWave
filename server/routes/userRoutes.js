
const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Search users by name or email
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const query = req.query.q?.trim();

    if (!query || query.length < 2) {
      return res.status(400).json({
        message: "Enter at least 2 characters to search"
      });
    }

    const users = await User.find({
      _id: { $ne: req.user.id },
      $or: [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } }
      ]
    })
      .select("name email")
      .limit(20);

    res.json(users);

  } catch (error) {
    res.status(500).json({
      message: "User search failed"
    });
  }
});

// Add a friend
router.post("/add-friend/:userId", authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const friendId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    if (currentUserId === friendId) {
      return res.status(400).json({
        message: "You cannot add yourself"
      });
    }

    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { friends: friendId }
    });

    await User.findByIdAndUpdate(friendId, {
      $addToSet: { friends: currentUserId }
    });

    res.json({
      message: "Friend added successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to add friend"
    });
  }
});

// Get friend list
router.get("/friends", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate("friends", "name email");

    res.json(user.friends);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch friends"
    });
  }
});

module.exports = router;
