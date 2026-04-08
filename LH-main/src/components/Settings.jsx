import React, { useEffect, useState } from "react";
import "../style/settings.css";
import { TokenManager } from "../utils/tokenManager";
import {
  FaCog,
  FaSave,
  FaUpload,
  FaFileInvoice,
  FaHashtag,
  FaFileAlt,
  FaSignature,
} from "react-icons/fa";

const Settings = () => {

  const [settings, setSettings] = useState({
    invoicePrefix: "",
    challanFormat: "",
    challanSequence: "",
    terms: "",
    signature: null,
    defaultFormat: false,
  });

  const [signaturePreview, setSignaturePreview] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= LOAD SETTINGS ================= */

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    setError("");

    try {
      const token = TokenManager.getToken();
      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      console.log("Fetching settings from API...");

      const res = await fetch(
        "https://ledgerhisabapi.zerlak.com/api/v1/settings/getSettings",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 204) {
        console.log("No settings found (204 No Content)");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error("API Error Response:", errorData);
        throw new Error(errorData.message || `HTTP ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      console.log("Settings fetched successfully:", data);

      // Map API response fields to component state
      setSettings({
        invoicePrefix: data.invoicePrefix || data.invoicePrefixSetting || "",
        challanFormat: data.challanNumberFormat || data.challanFormat || "",
        challanSequence: data.challanSequence || data.sequence || "",
        terms: data.termsAndConditions || data.terms || "",
        defaultFormat: data.defaultFormat || false,
        signature: null,
      });

      if (data.signatureBase64 || data.signature) {
        setSignaturePreview(data.signatureBase64 || data.signature);
      }

    } catch (err) {
      console.error("Failed to load settings:", err);
      setError(`Error loading settings: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  /* ================= HANDLE INPUT ================= */

  const handleChange = (field, value) => {

    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));

  };

  /* ================= FILE UPLOAD ================= */

  const handleFileUpload = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload image only");
      return;
    }

    setSettings(prev => ({
      ...prev,
      signature: file,
    }));

    const reader = new FileReader();

    reader.onloadend = () => {
      setSignaturePreview(reader.result);
    };

    reader.readAsDataURL(file);

  };

  /* ================= FILE TO BASE64 ================= */

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });

  /* ================= SAVE SETTINGS ================= */

  const handleUpdate = async () => {
    try {
      const token = TokenManager.getToken();
      if (!token) {
        setError("Authentication token not found. Please login again.");
        return;
      }

      let signatureBase64 = signaturePreview;

      if (settings.signature) {
        signatureBase64 = await fileToBase64(settings.signature);
      }

      const payload = {
        invoicePrefix: settings.invoicePrefix,
        challanNumberFormat: settings.challanFormat,
        challanSequence: Number(settings.challanSequence) || 0,
        termsAndConditions: settings.terms,
        defaultFormat: settings.defaultFormat,
        signatureBase64: signatureBase64,
      };

      console.log("Updating settings with payload:", payload);

      const res = await fetch(
        "https://ledgerhisabapi.zerlak.com/api/v1/settings/update",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const responseData = await res.json().catch(() => ({}));
      console.log("Update response:", responseData);

      if (!res.ok) {
        throw new Error(responseData.message || `HTTP ${res.status}: ${res.statusText}`);
      }

      setShowSuccess(true);
      setError("");

      setTimeout(() => setShowSuccess(false), 3000);

    } catch (err) {
      console.error("Error updating settings:", err);
      setError(`Failed to update settings: ${err.message}`);
    }
  };

  return (
    <div className="settings-page">

      <div className="settings-container">

        {showSuccess && (
          <div className="alert alert-success">
            Settings updated successfully!
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError("")} className="alert-close">×</button>
          </div>
        )}

        {loading && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading settings...</p>
          </div>
        )}

        <div className="settings-card">

          <div className="settings-header">

            <div className="settings-header-left">

              <div className="settings-avatar">
                <FaCog />
              </div>

              <div className="settings-details">
                <h2 className="settings-title">System Settings</h2>
              </div>

            </div>

            <div className="settings-header-right">

              <button className="update-btn" onClick={handleUpdate}>
                <FaSave />
                <span>Save Settings</span>
              </button>

            </div>

          </div>

          <div className="settings-grid">

            {/* Invoice Prefix */}

            <div className="settings-field">

              <label className="settings-label">
                <FaFileInvoice /> Invoice Prefix
              </label>

              <input
                type="text"
                className="settings-input"
                value={settings.invoicePrefix}
                onChange={(e) =>
                  handleChange("invoicePrefix", e.target.value)
                }
              />

            </div>

            {/* Challan Format */}

            <div className="settings-field">

              <label className="settings-label">
                <FaHashtag /> Challan Number Format
              </label>

              <div className="input-container">

                <input
                  type="text"
                  className="settings-input"
                  value={settings.challanFormat}
                  onChange={(e) =>
                    handleChange("challanFormat", e.target.value)
                  }
                />

                <label className="inline-checkbox">

                  <input
                    type="checkbox"
                    checked={settings.defaultFormat}
                    onChange={(e) =>
                      handleChange("defaultFormat", e.target.checked)
                    }
                  />

                  Default

                </label>

              </div>

            </div>

            {/* Challan Sequence */}

            <div className="settings-field">

              <label className="settings-label">
                <FaHashtag /> Challan Sequence
              </label>

              <input
                type="number"
                className="settings-input"
                value={settings.challanSequence}
                onChange={(e) =>
                  handleChange("challanSequence", e.target.value)
                }
              />

            </div>

            {/* Terms */}

            <div className="settings-field">

              <label className="settings-label">
                <FaFileAlt /> Terms & Conditions
              </label>

              <textarea
                className="settings-input textarea"
                value={settings.terms}
                onChange={(e) =>
                  handleChange("terms", e.target.value)
                }
              />

            </div>

            {/* Signature */}

            <div className="settings-field signature-field">

              <label className="settings-label">
                <FaSignature /> Authorized Signature
              </label>

              <div
                className="signature-upload-box"
                onClick={() =>
                  document.getElementById("signatureInput").click()
                }
              >

                {signaturePreview ? (
                  <img
                    src={signaturePreview}
                    alt="Signature"
                    className="signature-image"
                  />
                ) : (
                  <div className="signature-placeholder">
                    <FaUpload />
                    <span>Upload Signature</span>
                  </div>
                )}

              </div>

              <input
                type="file"
                id="signatureInput"
                hidden
                accept="image/*"
                onChange={handleFileUpload}
              />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Settings;