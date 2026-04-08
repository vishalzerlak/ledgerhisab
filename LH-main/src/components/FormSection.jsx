import React from "react";

function FormSection({ title, children, className }) {
  return (
    <div className={className ? `${className}` : "form-section"}>
      <div className="form-section-title">{title}</div>
      {children}
    </div>
  );
}

export default FormSection;
