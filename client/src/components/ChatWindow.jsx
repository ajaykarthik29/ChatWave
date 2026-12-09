
import { useEffect, useState } from "react";
import { Send, MessageCircle } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function ChatWindow({ selectedFriend, socket }) {
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedFriend || !socket || !currentUserId) return;

    setMessages([]);
    setError("");
    setLoading(true);

    const friendId = selectedFriend._id;

    // Listen for incoming messages
    const handleReceiveMessage = (message) => {
      const senderId =
        typeof message.sender === "object"
          ? message.sender?._id
          : message.sender;

      const receiverId =
        typeof message.receiver === "object"
          ? message.receiver?._id
          : message.receiver;

      const isCurrentConversation =
        (senderId?.toString() === friendId?.toString() &&
          receiverId?.toString() === currentUserId?.toString()) ||
        (senderId?.toString() === currentUserId?.toString() &&
          receiverId?.toString() === friendId?.toString());

      if (isCurrentConversation) {
        setMessages((previous) => {
          if (previous.some((item) => item._id === message._id)) {
            return previous;
          }

          return [...previous, message];
        });
      }
    };

    socket.on("receiveMsg", handleReceiveMessage);

    // Join private conversation
    socket.emit("joinConversation", friendId);

    // Load previous messages
    const fetchMessages = async () => {
      try {
        const response = await API.get(
          `/messages/conversation/${friendId}`
        );

        setMessages(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    return () => {
      socket.off("receiveMsg", handleReceiveMessage);
    };
  }, [selectedFriend, socket, currentUserId]);

  // Send message
  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!newMessage.trim() || !selectedFriend || !socket?.connected || sending) {
      if (!socket?.connected) {
        setError("Not connected to chat server. Please wait or refresh.");
      }
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "sendMsg",
      {
        receiverId: selectedFriend._id,
        content: newMessage.trim()
      },
      (response) => {
        setSending(false);

        if (response?.success) {
          setNewMessage("");
        } else {
          setError(response?.message || "Message could not be sent.");
        }
      }
    );
  };

  if (!selectedFriend) {
    return (
      <div className="empty-chat">
        <div className="empty-chat-icon">
          <MessageCircle size={45} />
        </div>

        <h2>Welcome to ChatWave</h2>
        <p>Select a friend to start a conversation.</p>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="user-avatar">
          {selectedFriend.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h3>{selectedFriend.name}</h3>
          <span>{selectedFriend.email}</span>
        </div>
      </div>

      <div className="messages-container">
        {loading ? (
          <p className="chat-status">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="chat-status">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((message) => {
            const senderId =
              typeof message.sender === "object"
                ? message.sender?._id
                : message.sender;

            const isOwnMessage =
              senderId?.toString() === currentUserId?.toString();

            return (
              <div
                key={message._id}
                className={`message-row ${
                  isOwnMessage ? "sent" : "received"
                }`}
              >
                <div className="message-bubble">
                  <p>{message.content}</p>

                  <span>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && <p className="chat-error">{error}</p>}

      <form className="message-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />

        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
        >
          <Send size={19} />
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
