import { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("chatwaveUser")) || null
  );

  const [token, setToken] = useState(
    localStorage.getItem("chatwaveToken") || null
  );

  useEffect(() => {
    if (token) {
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete API.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Login user
  const login = async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password
    });

    const { user, token } = response.data;

    localStorage.setItem("chatwaveUser", JSON.stringify(user));
    localStorage.setItem("chatwaveToken", token);

    setUser(user);
    setToken(token);

    return user;
  };

  // Register user
  const register = async (name, email, password) => {
    const response = await API.post("/auth/register", {
      name,
      email,
      password
    });

    return response.data;
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("chatwaveUser");
    localStorage.removeItem("chatwaveToken");

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);