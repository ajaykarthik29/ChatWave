import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";

import { useAuth } from "./context/AuthContext";
import { createSocketConnection } from "./socket/socket";

import "./App.css";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}

function ChatDashboard() {
  const { token } = useAuth();

  const [selectedFriend, setSelectedFriend] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) return;

    const newSocket = createSocketConnection(token);

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  return (
    <div className="dashboard-layout">
      <Sidebar
        selectedFriend={selectedFriend}
        onSelectFriend={setSelectedFriend}
        socket={socket}
      />

      <ChatWindow
        selectedFriend={selectedFriend}
        socket={socket}
      />
    </div>
  );
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={user ? "/chat" : "/login"} replace />
        }
      />

      <Route
        path="/login"
        element={
          user ? <Navigate to="/chat" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user ? <Navigate to="/chat" replace /> : <Register />
        }
      />

      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;