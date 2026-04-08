import React, { useState, useEffect } from "react";
import "../style/Login.css";
import { ToastContainer, toast } from "react-toastify";
import { TokenManager } from "../utils/tokenManager";
import { loginApi } from "../api/authApi";
import { useNavigate } from "react-router-dom";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (TokenManager.isLoggedIn()) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("Username and password are required");
      return;
    }

    try {
      setLoading(true);
      const response = await loginApi(username, password);
      const authData = response?.token || response?.accessToken ? response : response?.data ? response.data : response;
      const token = authData.token || authData.accessToken || authData.authToken;
      const role = authData.role || authData.user?.role;
      const permissions = authData.permissions || authData.user?.permissions || [];

      if (!token) {
        throw new Error("Login failed: token missing");
      }

      TokenManager.setToken(token);
      localStorage.setItem("token", token);

      const userData = {
        token,
        role: role || authData?.user?.role || "Employee",
        username: authData.username || authData.user?.username || username,
        canCreateCustomer: authData.canCreateCustomer === true || authData.user?.canCreateCustomer === true,
        canManageChallan: authData.canManageChallan === true || authData.user?.canManageChallan === true,
        canManageCustomer: authData.canManageCustomer === true || authData.user?.canManageCustomer === true,
        canManageGoodsItem: authData.canManageGoodsItem === true || authData.user?.canManageGoodsItem === true,
        canManagePassbook: authData.canManagePassbook === true || authData.user?.canManagePassbook === true,
        canManageProfile: authData.canManageProfile === true || authData.user?.canManageProfile === true,
        canManageSetting: authData.canManageSetting === true || authData.user?.canManageSetting === true,
        permissions,
        rawResponse: authData,
      };

      localStorage.setItem("user", JSON.stringify(userData));
      TokenManager.setUser(userData);

      if (role) TokenManager.setRole(role);
      if (permissions) TokenManager.setPermissions(permissions);

      console.log("LOGIN USER:", userData);

      toast.success("Login successful");
      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Invalid username or password";
      toast.error(errorMessage);
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sc-login-wrapper">
      <div className="sc-login-card">
        <h2 className="sc-login-title">CTM Login</h2>

        <form onSubmit={handleSubmit} className="sc-login-form">
          {/* Username */}
          <div className="sc-field-group">
            <label className="sc-label">Username</label>
            <div className="sc-input-box">
              <FontAwesomeIcon icon={faUser} className="sc-left-icon" />
              <input
                type="text"
                className="sc-input"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div className="sc-field-group">
            <label className="sc-label">Password</label>
            <div className="sc-input-box">
              <FontAwesomeIcon icon={faLock} className="sc-left-icon" />
              <input
                type={showPassword ? "text" : "password"}
                className="sc-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <FontAwesomeIcon
                icon={showPassword ? faEyeSlash : faEye}
                className="sc-right-icon"
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="sc-login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Login;