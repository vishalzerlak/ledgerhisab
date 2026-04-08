import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import EditUser from "./components/EditUser";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Settings from "./components/Settings";
import DashboardLayout from "./components/DashboardLayout";
import DashboardHome from "./components/DashboardHome";
import Passbook from "./components/Passbook";
import CylinderMaster from "./components/CylinderMaster"; 
import DeliveredChallan from "./components/DeliveredChallan";
import ReceivedChallan from "./components/ReceivedChallan";
import ViewChallan from "./components/ViewChallan";
import CreateCustomer from "./components/CreateCustomer";
import ViewCustomer from "./components/ViewCustomer";
import CustomerDetails from "./components/CustomerDetails";
import CreateUser from "./components/CreateUser";
import ViewUser from "./components/ViewUser";
import GoodsDetails from "./components/GoodsDetails";
import ViewPassbook from "./components/ViewPassbook";
import Goods from "./components/Goods";
import Unauthorized from "./components/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";
import { TokenManager } from "./utils/tokenManager";
import "./style/global-theme.css";

const isAuthenticated = () => {
  return TokenManager.isLoggedIn();
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated() ? "/dashboard" : "/login"} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/dashboard"
          element={isAuthenticated() ? <DashboardLayout /> : <Navigate to="/login" />}
        >
          <Route index element={<DashboardHome />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="passbook" element={
            <ProtectedRoute permission="canManagePassbook">
              <Passbook />
            </ProtectedRoute>
          } />
          <Route path="viewpassbook" element={
            <ProtectedRoute permission="canManagePassbook">
              <ViewPassbook />
            </ProtectedRoute>
          } />
          <Route path="goods" element={
            <ProtectedRoute permission="canManageGoodsItem">
              <Goods />
            </ProtectedRoute>
          } />
          <Route path="cylinders" element={
            <ProtectedRoute permission="canManageGoodsItem">
              <CylinderMaster />
            </ProtectedRoute>
          } />
          <Route path="challan/delivered" element={
            <ProtectedRoute permission="canManageChallan">
              <DeliveredChallan />
            </ProtectedRoute>
          } />
          <Route path="challan/received" element={
            <ProtectedRoute permission="canManageChallan">
              <ReceivedChallan />
            </ProtectedRoute>
          } />
          <Route path="view-challan" element={
            <ProtectedRoute permission="canManageChallan">
              <ViewChallan />
            </ProtectedRoute>
          } />
          <Route path="customers/create" element={
            <ProtectedRoute permission="canManageCustomer">
              <CreateCustomer />
            </ProtectedRoute>
          } />
          <Route path="customers/view" element={
            <ProtectedRoute permission="canManageCustomer">
              <ViewCustomer />
            </ProtectedRoute>
          } />
          <Route path="customers/goods/:id" element={
            <ProtectedRoute permission="canManageCustomer">
              <GoodsDetails />
            </ProtectedRoute>
          } />
          <Route path="customers/:id" element={
            <ProtectedRoute permission="canManageCustomer">
              <CustomerDetails />
            </ProtectedRoute>
          } />
          <Route path="create-user" element={
            <ProtectedRoute permission="canManageSetting">
              <CreateUser />
            </ProtectedRoute>
          } />
          <Route path="view-users" element={
            <ProtectedRoute permission="canManageSetting">
              <ViewUser />
            </ProtectedRoute>
          } />
          <Route path="edit-user/:id" element={
            <ProtectedRoute permission="canManageSetting">
              <EditUser />
            </ProtectedRoute>
          } />
        </Route>

        <Route path="*" element={<Navigate to={isAuthenticated() ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
