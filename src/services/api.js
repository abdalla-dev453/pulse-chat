import axios from "axios";

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - clear storage and redirect
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error.response?.data || error);
  },
);

// Auth endpoints
export const authService = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (username, email, password) =>
    api.post("/auth/register", { username, email, password }),
  logout: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  },
};

// Chat endpoints
export const chatService = {
  getConversations: () => api.get("/conversations"),
  getMessages: (conversationId) =>
    api.get(`/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, content) =>
    api.post(`/conversations/${conversationId}/messages`, { content }),
  createConversation: (userId) => api.post("/conversations", { userId }),
};

// User endpoints
export const userService = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data) => api.put("/users/profile", data),
  searchUsers: (query) => api.get("/users/search", { params: { q: query } }),
};

export default api;
