
require("dotenv").config();
const socketHandler = require("./socket/socketHandler");
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const messageRoutes = require("./routes/messageRoutes");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL
  ].filter(Boolean);

  app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"]
    }));


app.use(express.json());

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

// API routes
app.get("/", (req, res) => {
  res.json({
    message: "ChatWave API is running!",
    socket: "Enabled",
    database: "Connected"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

// Socket connection
socketHandler(io);

// Start server after MongoDB connects
const PORT = process.env.PORT || 5002;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`ChatWave server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
