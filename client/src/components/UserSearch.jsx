import { useState } from "react";
import API from "../services/api";
import { Search, UserPlus, Loader2 } from "lucide-react";

function UserSearch({ onFriendAdded }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    if (query.trim().length < 2) {
      setError("Enter at least 2 characters.");
      setResults([]);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await API.get("/users/search", {
        params: { q: query.trim() }
      });

      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (userId) => {
    setAddingId(userId);
    setError("");
    setSuccess("");

    try {
      await API.post(`/users/add-friend/${userId}`);

      setSuccess("Friend added successfully!");
      setResults((previous) =>
        previous.filter((user) => user._id !== userId)
      );

      if (onFriendAdded) {
        onFriendAdded();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add friend.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="user-search">
      <h3>Find People</h3>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? <Loader2 size={18} /> : <Search size={18} />}
        </button>
      </form>

      {error && <p className="search-error">{error}</p>}
      {success && <p className="search-success">{success}</p>}

      <div className="search-results">
        {results.map((person) => (
          <div className="search-user" key={person._id}>
            <div className="user-avatar">
              {person.name.charAt(0).toUpperCase()}
            </div>

            <div className="search-user-info">
              <strong>{person.name}</strong>
              <span>{person.email}</span>
            </div>

            <button
              className="add-friend-btn"
              onClick={() => handleAddFriend(person._id)}
              disabled={addingId === person._id}
              title="Add friend"
            >
              {addingId === person._id ? (
                <Loader2 size={18} />
              ) : (
                <UserPlus size={18} />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default UserSearch;