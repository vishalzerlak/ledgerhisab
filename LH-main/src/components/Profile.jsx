import React, { useState, useEffect } from "react";
import ProfileField from "./ProfileField";
import "../style/profile.css";
import { FaEdit, FaSave, FaUser, FaBuilding, FaEnvelope, FaPhone, FaMapMarkerAlt } from "react-icons/fa";
import { TokenManager } from "../utils/tokenManager";

const API_URL = "https://ledgerhisabapi.zerlak.com/api/v1/profiles";
const PROFILE_ID = 1; // Change if needed

const Profile = () => {
  const [profile, setProfile] = useState({
    businessName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [originalProfile, setOriginalProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Load Profile From Backend
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = TokenManager.getToken();
      if (!token) {
        setError("Authentication token not found. Please login again.");
        return;
      }

      console.log("Fetching profile from:", `${API_URL}/getById/${PROFILE_ID}`);

      const response = await fetch(`${API_URL}/getById/${PROFILE_ID}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Profile API Response Status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Profile API Error Response:", errorData);
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Profile API Success Response:", data);

      // Map API response fields to UI fields
      const mappedProfile = {
        businessName: data.name || data.businessName || "",
        email: data.email || "",
        phone: data.phone || data.contactNumber || "",
        address: data.address || "",
      };

      setProfile(mappedProfile);
      setOriginalProfile(mappedProfile);

    } catch (error) {
      console.error("Error fetching profile:", error);
      setError(`Failed to load profile: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Update Profile
  const handleEditSave = async () => {
    if (isEditing) {
      try {
        const token = TokenManager.getToken();
        if (!token) {
          setError("Authentication token not found. Please login again.");
          return;
        }

        // Map UI fields back to API fields for update
        const updatePayload = {
          name: profile.businessName,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
        };

        console.log("Updating profile with payload:", updatePayload);

        const response = await fetch(`${API_URL}/updateById/${PROFILE_ID}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatePayload),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Profile update error:", errorData);
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const responseData = await response.json();
        console.log("Profile update success:", responseData);

        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
        setOriginalProfile(profile);
      } catch (error) {
        console.error("Update failed:", error);
        setError(`Update failed: ${error.message}`);
      }
    }
    setIsEditing(!isEditing);
  };

  // ✅ Cancel Edit
  const handleCancel = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        {showSuccess && (
          <div className="alert alert-success">
            Profile updated successfully!
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError("")} className="alert-close">×</button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading profile...</p>
          </div>
        ) : (
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-header-left">
                <div className="profile-avatar">
                  <FaUser />
                </div>
                <div className="profile-details">
                  <h2 className="profile-title">Business Profile</h2>
                </div>
              </div>

              <div className="profile-header-right">
                {isEditing && (
                  <button
                    className="edit-btn cancel-mode"
                    onClick={handleCancel}
                  >
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  className={`edit-btn ${isEditing ? "save-mode" : "edit-mode"}`}
                  onClick={handleEditSave}
                >
                  {isEditing ? <FaSave /> : <FaEdit />}
                  <span>{isEditing ? "Save" : "Edit"}</span>
                </button>
              </div>
            </div>

            <div className="profile-grid">
              <ProfileField
                label="Business Name"
                name="businessName"
                value={profile.businessName}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Enter your business name"
                icon={<FaBuilding />}
              />
              <ProfileField
                label="Email Address"
                name="email"
                value={profile.email}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="business@example.com"
                icon={<FaEnvelope />}
              />
              <ProfileField
                label="Phone Number"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="+91 9876543210"
                icon={<FaPhone />}
              />
              <ProfileField
                label="Business Address"
                name="address"
                value={profile.address}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Enter address"
                icon={<FaMapMarkerAlt />}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
