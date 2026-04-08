import React, { useEffect, useState } from "react";
import {
  getCylinders,
  deleteCylinder,
  createCylinder,
  updateCylinder,
} from "../api/cylinderMasterApi";
import "../style/CylinderMaster.css";
import CylinderModal from "./CylinderModal";
import { FiFilter, FiEdit, FiTrash2 } from "react-icons/fi";

const CylinderMaster = () => {
  const [cylinders, setCylinders] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const [showFilters, setShowFilters] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    cylinderName: "",
    srno: "",
    manufacturingDate: "",
    testingDate: "",
    cylinderCapacity: "",
  });

  const [searchFilters, setSearchFilters] = useState({
    cylinderName: "",
    srno: "",
    cylinderCapacity: "",
    fromManufacturingDate: "",
    toManufacturingDate: "",
    testingDate: "",
  });

  // ────────────────────────────────────────────────
  // Fetch cylinders (runs when page or filters change)
  // ────────────────────────────────────────────────
  const fetchCylinders = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size,
      };

      // Only add filters that have values
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value) {
          params[key] = value;
        }
      });

      const response = await getCylinders(params);
      const data = response.data;

      setCylinders(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(data.number || 0);
    } catch (error) {
      console.error("Error fetching cylinders:", error);
      setCylinders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCylinders();
  }, [page, searchFilters]); // Important: re-fetch on filter change too

  // ────────────────────────────────────────────────
  // Reset filters
  // ────────────────────────────────────────────────
  const clearSearchFilters = () => {
    setSearchFilters({
      cylinderName: "",
      srno: "",
      cylinderCapacity: "",
      fromManufacturingDate: "",
      toManufacturingDate: "",
      testingDate: "",
    });
    setPage(0);
  };

  // ────────────────────────────────────────────────
  // Search / Apply filters
  // ────────────────────────────────────────────────
  const handleApplyFilters = () => {
    setPage(0); // reset to first page when filters change
    // fetchCylinders() will be triggered by useEffect because searchFilters changed
  };

  const handleSearchChange = (field, value) => {
    setSearchFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ────────────────────────────────────────────────
  // CRUD – Delete
  // ────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this cylinder?")) return;

    try {
      await deleteCylinder(id);
      fetchCylinders();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete cylinder.");
    }
  };

  // ────────────────────────────────────────────────
  // CRUD – Edit / Create
  // ────────────────────────────────────────────────
  const handleOpenModalForEdit = (cylinder) => {
    setFormData({
      cylinderName: cylinder.cylinderName || "",
      srno: cylinder.srno || "",
      manufacturingDate: cylinder.manufacturingDate || "",
      testingDate: cylinder.testingDate || "",
      cylinderCapacity: cylinder.cylinderCapacity || "",
    });
    setEditingId(cylinder.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleOpenModalForCreate = () => {
    setFormData({
      cylinderName: "",
      srno: "",
      manufacturingDate: "",
      testingDate: "",
      cylinderCapacity: "",
    });
    setIsEditing(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleSaveCylinder = async () => {
    try {
      if (isEditing) {
        await updateCylinder(editingId, formData);
      } else {
        await createCylinder(formData);
      }

      setIsModalOpen(false);
      fetchCylinders();
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save cylinder. Please check the data.");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setEditingId(null);
  };

  // ────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────
  return (
    <div className="viewchallan-container">

      {/* Header */}
      <div className="header-bar">
        <h2 className="page-title">Cylinder Master</h2>

        <div className="header-actions">
          <button
            className={`filter-toggle-btn ${showFilters ? "active" : ""}`}
            onClick={() => setShowFilters(!showFilters)}
            title={showFilters ? "Hide Filters" : "Show Filters"}
          >
            <FiFilter size={22} />
          </button>

          <button className="add-btn" onClick={handleOpenModalForCreate}>
            + Add Cylinder
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="filter-card">
          <div className="filter-grid">

            <div className="filter-field">
              <label>Cylinder Name</label>
              <input
                type="text"
                placeholder="Enter name..."
                value={searchFilters.cylinderName}
                onChange={(e) => handleSearchChange("cylinderName", e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Serial Number</label>
              <input
                type="text"
                placeholder="SR no..."
                value={searchFilters.srno}
                onChange={(e) => handleSearchChange("srno", e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Capacity</label>
              <input
                type="text"
                placeholder="e.g. 14.2 kg"
                value={searchFilters.cylinderCapacity}
                onChange={(e) => handleSearchChange("cylinderCapacity", e.target.value)}
              />
            </div>

            <div className="filter-group date-range">
              <div className="filter-field">
                <label>Manufactured From</label>
                <input
                  type="date"
                  value={searchFilters.fromManufacturingDate}
                  onChange={(e) => handleSearchChange("fromManufacturingDate", e.target.value)}
                />
              </div>

              <div className="filter-field">
                <label>To</label>
                <input
                  type="date"
                  value={searchFilters.toManufacturingDate}
                  onChange={(e) => handleSearchChange("toManufacturingDate", e.target.value)}
                />
              </div>
            </div>

            <div className="filter-field">
              <label>Tested On</label>
              <input
                type="date"
                value={searchFilters.testingDate}
                onChange={(e) => handleSearchChange("testingDate", e.target.value)}
              />
            </div>

            <div className="filter-actions">
              <button className="filter-btn reset-btn" onClick={clearSearchFilters}>
                Reset
              </button>
              <button className="filter-btn apply-btn" onClick={handleApplyFilters}>
                Apply
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <p className="no-data">Loading cylinders...</p>
        ) : cylinders.length === 0 ? (
          <p className="no-data">No cylinders found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Cylinder Name</th>
                <th>SR No</th>
                <th>Manufacturing Date</th>
                <th>Testing Date</th>
                <th>Capacity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cylinders.map((cylinder) => (
                <tr key={cylinder.id}>
                  <td>{cylinder.cylinderName || "—"}</td>
                  <td>{cylinder.srno || "—"}</td>
                  <td>{cylinder.manufacturingDate || "—"}</td>
                  <td>{cylinder.testingDate || "—"}</td>
                  <td>{cylinder.cylinderCapacity || "—"}</td>
                  <td className="action-buttons">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleOpenModalForEdit(cylinder)}
                      title="Edit"
                    >
                      <FiEdit size={18} />
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(cylinder.id)}
                      title="Delete"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={page === 0}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </button>

          <span className="page-info">
            Page {page + 1} of {totalPages}
          </span>

          <button
            className="page-btn"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      <CylinderModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSaveCylinder}
        formData={formData}
        setFormData={setFormData}
        isEditing={isEditing}
      />

    </div>
  );
};

export default CylinderMaster;