
import { useEffect, useState } from "react";
import {
  MessageCircle,
  LogOut,
  Users,
  UserPlus
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import UserSearch from "./UserSearch";

function Sidebar({ selectedFriend, onSelectFriend, socket }) {
  const { user, logout } = useAuth();

  const [friends, setFriends] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unreadCounts, setUnreadCounts] = useState({});

  // Fetch friends
  const fetchFriends = async () => {
    try {
      const response = await API.get("/users/friends");
      setFriends(response.data);
    } catch (error) {
      console.error("Failed to load friends:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket || !user) return;

    const currentUserId = (user._id || user.id)?.toString();

    const handleNotification = (message) => {
      const senderId =
        typeof message.sender === "object"
          ? message.sender?._id
          : message.sender;

      if (!senderId || senderId.toString() === currentUserId) {
        return;
      }

      const friendId = senderId.toString();
      const activeFriendId = selectedFriend?._id?.toString();

      if (activeFriendId !== friendId) {
        setUnreadCounts((previous) => ({
          ...previous,
          [friendId]: (previous[friendId] || 0) + 1
        }));
      }
    };

    socket.on("messageNotification", handleNotification);

    return () => {
      socket.off("messageNotification", handleNotification);
    };
  }, [socket, user, selectedFriend]);

  // Select friend and clear notification
  const handleSelectFriend = (friend) => {
    onSelectFriend(friend);

    setUnreadCounts((previous) => ({
      ...previous,
      [friend._id]: 0
    }));
  };

  return (
    <aside className="sidebar">

      {/* Header */}
      <div className="sidebar-header">
        <div className="brand-icon">
          <MessageCircle size={25} />
        </div>

        <h2>ChatWave</h2>
      </div>

      {/* User Profile */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>

        <div className="sidebar-user-info">
          <strong>{user?.name}</strong>
          <span>Online</span>
        </div>

        <button
          className="logout-btn"
          onClick={logout}
          title="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>

      {/* Friends Heading */}
      <div className="friends-heading">
        <h3>Messages</h3>

        <button
          onClick={() => setShowSearch(!showSearch)}
          title="Find friends"
        >
          <UserPlus size={19} />
        </button>
      </div>

      {/* User Search */}
      {showSearch && (
        <UserSearch onFriendAdded={fetchFriends} />
      )}

      {/* Friends List */}
      <div className="friends-list">

        {loading ? (
          <p className="sidebar-message">
            Loading friends...
          </p>
        ) : friends.length === 0 ? (
          <div className="empty-friends">
            <Users size={30} />
            <p>No friends yet</p>
            <span>Find people to start chatting.</span>
          </div>
        ) : (
          friends.map((friend) => (
            <button
              key={friend._id}
              className={`friend-item ${
                selectedFriend?._id === friend._id ? "active" : ""
              }`}
              onClick={() => handleSelectFriend(friend)}
            >
              <div className="user-avatar">
                {friend.name.charAt(0).toUpperCase()}
              </div>

              <div className="friend-info">
                <strong>{friend.name}</strong>
                <span>{friend.email}</span>
              </div>

              {unreadCounts[friend._id] > 0 && (
                <span className="unread-badge">
                  {unreadCounts[friend._id]}
                </span>
              )}
            </button>
          ))
        )}

      </div>

    </aside>
  );
}

export default Sidebar;
