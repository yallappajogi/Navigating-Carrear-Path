
import axios from "axios";
import { auth } from "./firebase";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// Attach Firebase ID token to every backend request
api.interceptors.request.use(async (config) => {
  const currentUser = auth.currentUser;

  if (currentUser) {
    // Firebase automatically refreshes the ID token when required
    const firebaseToken = await currentUser.getIdToken();

    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${firebaseToken}`;
  }

  return config;
});

// Handle unauthorized API responses
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      console.warn("Unauthorized API request:", err.response.data);
    }

    return Promise.reject(err);
  }
);

export const errMsg = (err, fallback) =>
  err?.response?.data?.message ||
  (err?.request && !err?.response
    ? "Cannot reach the server. Check that the backend is running."
    : fallback || err?.message || "Something went wrong");

export default api;
