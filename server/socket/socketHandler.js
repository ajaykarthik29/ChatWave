
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");

const onlineUsers = new Map();

const socketHandler = (io) => {

  // Authenticate every socket connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.userId;

    console.log("Authenticated user connected:", userId);

    // Join personal room
    socket.join(userId);

    onlineUsers.set(userId, socket.id);

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));

    // Join a private conversation
    socket.on("joinConversation", async (friendId) => {
      try {
        const user = await User.findById(userId);

        if (!user || !user.friends.some(
          (friend) => friend.toString() === friendId
        )) {
          return socket.emit("chatError", {
            message: "You can only chat with your friends"
          });
        }

        const roomId = [userId, friendId].sort().join("_");

        socket.join(roomId);
      } catch (error) {
        socket.emit("chatError", {
          message: "Unable to join conversation"
        });
      }
    });

    // Send and save a message
    socket.on("sendMsg", async (data, callback) => {
      try {
        const { receiverId, content } = data;

        if (!receiverId || typeof content !== "string" || !content.trim()) {
          throw new Error("Receiver and message are required");
        }

        const user = await User.findById(userId);

        const isFriend = user?.friends.some(
          (friend) => friend.toString() === receiverId
        );

        if (!isFriend) {
          throw new Error("You can only message your friends");
        }

        const message = await Message.create({
          sender: userId,
          receiver: receiverId,
          content: content.trim()
        });

        const roomId = [userId, receiverId].sort().join("_");

        const messageData = {
          _id: message._id,
          sender: userId,
          receiver: receiverId,
          content: message.content,
          createdAt: message.createdAt
        };

        // Send message to active conversation
        io.to(roomId).emit("receiveMsg", messageData);

        // Send notification to receiver's personal room
        io.to(receiverId).emit("messageNotification", messageData);

        if (callback) {
          callback({ success: true });
        }

      } catch (error) {
        if (callback) {
          callback({
            success: false,
            message: error.message
          });
        }
      }
    });

    socket.on("disconnect", () => {
      if (onlineUsers.get(userId) === socket.id) {
        onlineUsers.delete(userId);
      }

      io.emit("onlineUsers", Array.from(onlineUsers.keys()));

      console.log("User disconnected:", userId);
    });
  });
};

module.exports = socketHandler;
