import React from "react";
import "../style/settings.css";

const SettingsField = ({
  label,
  type = "text",
  value,
  onChange,
  children,
  placeholder,
}) => {
  return (
    <div className="settings-field">
      {/* Label */}
      <label className="settings-label">{label}</label>

      {/* Input Area */}
      <div className="input-container">
        {type === "textarea" ? (
          <textarea
            className="settings-input textarea"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
          />
        ) : (
          <input
            className="settings-input"
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
          />
        )}

        {/* Extra Elements (Reset / Checkbox / Icon etc.) */}
        {children && (
          <div className="field-actions">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsField;
