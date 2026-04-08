import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../style/ViewUser.css";
import api from "../api/axiosInstance";
import { TokenManager } from "../utils/tokenManager";

const ViewUser = () => {

  const navigate = useNavigate();
  const user = TokenManager.getUser();
  const canManageSetting = user?.canManageSetting;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // FETCH USERS
  const fetchUsers = async () => {
    setLoading(true);

    try {
      const response = await api.get("settings/users/getAllUsers");
      setUsers(response.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // DELETE USER
  const deleteUser = async (id) => {
    const confirmDelete = window.confirm("Delete this user?");
    if (!confirmDelete) return;

    try {
      await api.delete(`settings/users/delete/${id}`);
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete user");
    }
  };

  // TOGGLE STATUS
  const toggleStatus = async (username, active) => {
    try {
      await api.put(`settings/users/${username}/status`, null, {
        params: { active: !active }
      });
      toast.success(`User ${!active ? "activated" : "deactivated"}`);
      fetchUsers();
    } catch (error) {
      console.error("Status update failed:", error);
      toast.error("Failed to update status");
    }
  };

  // SEARCH FILTER
  const filteredUsers = users.filter((user) =>
    user.username?.toLowerCase().includes(search.toLowerCase()) ||
    user.role?.toLowerCase().includes(search.toLowerCase())
  );

  const getPermissionSummary = (user) => {
    const permissions = [
      user.canCreateCustomer && "Customer",
      user.canManageChallan && "Challan",
      user.canManageCustomer && "Customer Mgmt",
      user.canManageGoodsItem && "Goods",
      user.canManagePassbook && "Passbook",
      user.canManageProfile && "Profile",
      user.canManageSetting && "Settings",
    ].filter(Boolean);

    return permissions.length > 0 ? permissions.join(" | ") : "None";
  };

  const getRoleClass = (role) => {
    if (!role) return "role-badge default";
    return role.toLowerCase() === "admin" ? "role-badge admin" : "role-badge employee";
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (

    <div className="view-user-container">

      <div className="view-user-card">

        {/* HEADER */}

        <div className="view-user-header">

          <h2>User Management</h2>

          {canManageSetting && (
            <button
              className="btn-add-user"
              onClick={() => navigate("/dashboard/create-user")}
            >
              Add User
            </button>
          )}

        </div>

        {/* SEARCH */}

        <div className="search-section">

          <input
            type="text"
            placeholder="Search by username or role..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* TABLE */}

        <div className="users-table-container table-container">

          <table className="users-table">

            <thead>

              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th>Permissions</th>
                <th>Actions</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="no-users">
                    <div className="loading-row">
                      <div className="spinner" /> Loading users...
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-users">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const permissions = getPermissionSummary(user);

                  return (
                    <tr key={user.id || user.username}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>
                        <span className={getRoleClass(user.role)}>
                          {user.role?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.active ? "active" : "inactive"}`}>
                          {user.active ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>
                      <td className="permissions-cell">{permissions}</td>
                      <td className="action-cell">
                        {canManageSetting && (
                          <>
                            <button
                              className="btn-edit"
                              onClick={() => navigate(`/dashboard/edit-user/${user.id}`)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => deleteUser(user.id)}
                            >
                              Delete
                            </button>
                            <button
                              className={`btn-toggle ${user.active ? "inactive" : "active"}`}
                              onClick={() => toggleStatus(user.username, user.active)}
                            >
                              {user.active ? "Deactivate" : "Activate"}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

};

export default ViewUser;