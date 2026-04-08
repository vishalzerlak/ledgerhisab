import axios from "axios";

const API_URL = "https://ledgerhisabapi.zerlak.com/api/v1/auth/login";

export const loginApi = async (username, password) => {
  try {
    const response = await axios.post(API_URL, {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
