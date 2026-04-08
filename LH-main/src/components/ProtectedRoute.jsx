import React from "react";
import { Navigate } from "react-router-dom";
import { TokenManager } from "../utils/tokenManager";

const ProtectedRoute = ({ children, permission }) => {
  const user = JSON.parse(localStorage.getItem("user") || "null") || TokenManager.getUser();

  if (!user) {
    console.log("ProtectedRoute: No user found, redirecting to /login");
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user?.role?.toString().toLowerCase() === "admin";
  const hasPermission = (key) => {
    if (isAdmin) return true;
    const value = user?.[key];
    return value === true || value === "true";
  };

  console.log("ProtectedRoute Debug:", {
    user,
    permission,
    isAdmin,
    hasPermission: permission ? hasPermission(permission) : true,
  });

  if (permission && !hasPermission(permission)) {
    console.log(`ProtectedRoute: Permission '${permission}' denied`, { value: user?.[permission] });
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
