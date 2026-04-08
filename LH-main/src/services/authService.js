import axios from "axios";

const API_URL = "http://154.61.76.108:9090/api/v1/auth/login";

export const loginUser = async (credentials) => {
  const response = await axios.post(API_URL, credentials, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};
