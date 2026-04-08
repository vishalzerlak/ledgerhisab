import axios from "axios";
import { TokenManager } from "../utils/tokenManager";

const api = axios.create({
  baseURL: "https://ledgerhisabapi.zerlak.com/api/v1/",
});

// Attach JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = TokenManager.getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
