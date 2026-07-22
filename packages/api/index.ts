import axios from "axios";

const API_URL = "http://localhost:8088/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const keys = [
        "aegis_auth",
        "aegis_investigator",
        "aegis_admin",
        "aegis_bank",
      ];
      for (const key of keys) {
        const userStr = localStorage.getItem(key);
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
            break;
          }
        }
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
