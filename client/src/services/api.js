import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5002/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Attach the latest JWT to every API request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("chatwaveToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;