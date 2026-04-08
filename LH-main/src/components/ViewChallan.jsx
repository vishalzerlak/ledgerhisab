import React, { useEffect, useState } from "react";
import "../style/ViewChallan.css";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash, FaEye, FaFilter } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";

function ViewChallan() {

  const [challans, setChallans] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const [filters, setFilters] = useState({
    name: "",
    challanType: "",
    fromDate: "",
    toDate: ""
  });

  const [showFilters, setShowFilters] = useState(false);

  const navigate = useNavigate();

  /* ================= LOAD DATA ================= */

  const fetchChallans = async (pageNumber = 0) => {
    setLoading(true);

    try {
      const params = {
        page: pageNumber,
        size,
      };

      if (filters.name) params.name = filters.name;
      if (filters.challanType) params.challanType = filters.challanType;
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;

      const response = await api.get("challans/searchChallans", { params });
      const data = response.data || {};

      setChallans(data.content || []);
      setTotalPages(typeof data.totalPages === "number" ? data.totalPages : 0);
      setPage(typeof data.number === "number" ? data.number : pageNumber);
    } catch (error) {
      console.error("Failed to load challans:", error);
      toast.error("Failed to load challans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallans(page);
  }, [page]);

  /* ================= AUTO SEARCH ================= */

  useEffect(() => {

    const delay = setTimeout(() => {

      setPage(0);
      fetchChallans(0);

    }, 500);

    return () => clearTimeout(delay);

  }, [filters]);

  /* ================= RESET ================= */

  const resetFilters = () => {

    const reset = {
      name: "",
      challanType: "",
      fromDate: "",
      toDate: ""
    };

    setFilters(reset);
    setPage(0);
    fetchChallans(0);

  };

  /* ================= HANDLE INPUT ================= */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFilters(prev => ({
      ...prev,
      [name]: value
    }));

  };

  /* ================= PAGINATION ================= */

  const nextPage = () => {
    if (page < totalPages - 1) {
      setPage(prev => prev + 1);
    }
  };

  const prevPage = () => {
    if (page > 0) {
      setPage(prev => prev - 1);
    }
  };

  /* ================= ACTIONS ================= */

  const editChallan = (id) => {
    navigate(`/dashboard/challan/edit/${id}`);
  };

  const deleteChallan = async (id) => {

    if (!window.confirm("Delete this challan?")) return;

    try {

      const token = localStorage.getItem("token");

      await fetch(
        `https://ledgerhisabapi.zerlak.com/api/v1//challans/deleteChallanById/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Challan deleted successfully");

      fetchChallans(page);

    } catch {

      toast.error("Delete failed");

    }

  };

  const viewPdf = async (id) => {
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(
        `https://ledgerhisabapi.zerlak.com/api/v1/challans/download/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }

      // Check if response has content
      const contentType = response.headers.get('content-type');
      console.log('Content-Type:', contentType);
      
      // Try array buffer approach first
      const arrayBuffer = await response.arrayBuffer();
      console.log('ArrayBuffer size:', arrayBuffer.byteLength);
      
      if (arrayBuffer.byteLength === 0) {
        throw new Error('PDF is empty');
      }

      const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `challan_${id}.pdf`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("PDF download error:", error);
      toast.error("Failed to download PDF");
    }
  };

  const sharePdf = async (id) => {
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(
        `https://ledgerhisabapi.zerlak.com/api/v1/challans/download/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get PDF URL');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      await navigator.clipboard.writeText(url);
      toast.success("PDF link copied to clipboard");
      
      // Clean up the object URL after a short delay
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
      
    } catch (error) {
      console.error("Share PDF error:", error);
      toast.error("Failed to copy PDF link");
    }
  };

  const viewGoods = (challan) => {

    navigate(`/dashboard/customers/goods/${challan.customerId}`);

  };

  /* ================= QTY CALC ================= */

  const getTotalQty = (items) => {
    if (!Array.isArray(items)) return 0;

    return items.reduce((sum, item) => {
      const delivered = Number(item.deliveredQty || 0);
      const received = Number(item.receivedQty || 0);
      return sum + delivered + received;
    }, 0);
  };

  /* ================= UI ================= */

  return (
    <div className="viewchallan-container">
      <div className="page-header">
        <h2 className="page-title">View Challan</h2>
        <button
          className="filter-toggle-btn"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FaFilter />
        </button>
      </div>

      {/* FILTER CARD */}
      {showFilters && (
        <div className="filter-card">
          <div className="filter-row">
            <div>
              <label>Customer Name</label>
              <input
                type="text"
                name="name"
                value={filters.name}
                onChange={handleChange}
                placeholder="Search customer..."
              />
            </div>
            <div>
              <label>Type</label>
              <select
                name="challanType"
                value={filters.challanType}
                onChange={handleChange}
              >
                <option value="">All</option>
                <option value="DELIVERED">Delivered</option>
                <option value="RECEIVED">Received</option>
              </select>
            </div>
            <div>
              <label>From Date</label>
              <input
                type="date"
                name="fromDate"
                value={filters.fromDate}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>To Date</label>
              <input
                type="date"
                name="toDate"
                value={filters.toDate}
                onChange={handleChange}
              />
            </div>
            <div className="filter-actions">
              <button onClick={() => fetchChallans(0)}>Apply</button>
              <button onClick={resetFilters} className="reset-btn">
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Challan No</th>
              <th>Type</th>
              <th>Location</th>
              <th>Total Qty</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="no-data">
                  Loading challans...
                </td>
              </tr>
            ) : challans.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">
                  No challans found
                </td>
              </tr>
            ) : (
              challans.map((c) => (
                <tr key={c.id || c.challanNumber} className="responsive-row">
                  <td data-label="Customer">
                    <div className="customer-name">{c.customerName}</div>
                  </td>
                  <td data-label="Challan No">{c.challanNumber}</td>
                  <td
                    data-label="Type"
                    className={
                      c.challanType?.toUpperCase() === "DELIVERED"
                        ? "type-delivered"
                        : "type-received"
                    }
                  >
                    {c.challanType}
                  </td>
                  <td data-label="Location">{c.siteLocation}</td>
                  <td data-label="Total Qty">{getTotalQty(c.items)}</td>
                  <td data-label="Date">{c.date}</td>
                  <td data-label="Actions" className="actions">
                    <button
                      className="btn-view"
                      onClick={() => viewPdf(c.id)}
                      title="View"
                    >
                      <FaEye />
                    </button>
                    <button
                      className="btn-edit"
                      onClick={() => editChallan(c.id)}
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => deleteChallan(c.id)}
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}

      <div className="pagination">
        <button
          onClick={prevPage}
          disabled={page === 0}
        >
          Previous
        </button>

        <span>
          Page {page + 1} of {totalPages}
        </span>

        <button
          onClick={nextPage}
          disabled={page === totalPages - 1}
        >
          Next
        </button>
      </div>

    </div>
  );
}

export default ViewChallan;