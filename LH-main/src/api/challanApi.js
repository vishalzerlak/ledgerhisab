import api from "./axiosInstance";
import { toast } from "react-toastify";

export async function createChallan(payload, options = { showToast: true }) {
  try {
    const response = await api.post("challans/create", payload);
    if (options.showToast) {
      toast.success("Challan created successfully");
    }
    return response.data;
  } catch (error) {
    if (options.showToast) {
      toast.error("Failed to create challan");
    }
    console.error("createChallan error:", error);
    throw error;
  }
}

export async function saveProducts(products) {
  try {
    const payload = { products };
    const response = await api.post("products/save", payload);
    toast.success("Product list saved successfully");
    return response.data;
  } catch (error) {
    console.warn("saveProducts warning:", error);
    return null;
  }
}
