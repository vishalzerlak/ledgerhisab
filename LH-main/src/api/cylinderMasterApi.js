// src/services/cylinderMasterApi.js
import api from "./axiosInstance"; // correct file name

/**
 * 🔹 Create Cylinder
 * POST /api/v1/cylinderMaster/create
 */
export const createCylinder = (data) => {
  return api.post("cylinderMaster/create", data);
};

/**
 * 🔹 Get Cylinder by ID
 * GET /api/v1/cylinderMaster/{id}
 */
export const getCylinderById = (id) => {
  return api.get(`cylinderMaster/${id}`);
};

/**
 * 🔹 Search Cylinders (Pagination + Filters)
 * GET /api/v1/cylinderMaster/cylinders
 */
export const getCylinders = (params = {}) => {
  return api.get("cylinderMaster/cylinders", { params });
};

/**
 * 🔹 Update Cylinder
 * PUT /api/v1/cylinderMaster/{id}
 */
export const updateCylinder = (id, data) => {
  return api.put(`cylinderMaster/${id}`, data);
};

/**
 * 🔹 Delete Cylinder
 * DELETE /api/v1/cylinderMaster/{id}
 * ⚠️ Your backend expects body also
 */
export const deleteCylinder = (id) => {
  return api.delete(`cylinderMaster/${id}`, {
    data: {}, // empty body required by your controller
  });
};

/**
 * 🔹 Get SR Numbers (Autocomplete)
 * GET /api/v1/cylinderMaster/srno
 */
export const getSrNos = (srnoPart) => {
  return api.get("cylinderMaster/srno", {
    params: { srnoPart },
  });
};
