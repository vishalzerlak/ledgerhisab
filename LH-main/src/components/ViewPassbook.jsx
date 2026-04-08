import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { FaChartBar, FaFilePdf, FaFilter } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import "../style/viewpassbook.css";

const BASE_URL = "https://ledgerhisabapi.zerlak.com/api/v1//challans";

const ViewPassbook = () => {
  const location = useLocation();
  const passedState = location.state || {};
  
  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState({
    name: passedState.customerName || "",
    itemName: passedState.productName || "",
    fromDate: "",
    toDate: "",
    site: "",
    status: ""
  });

  const [summary, setSummary] = useState({
    totalDelivered: 0,
    totalReceived: 0,
    totalBalance: 0
  });

  /* ---------------- FETCH PASSBOOK ---------------- */
  const fetchPassbook = useCallback(async () => {
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      setError("From date cannot be greater than To date");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${BASE_URL}/passbook`, {
        params: {
          ...filters,
          page,
          size: 10
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = response.data.content || [];
      setRecords(data);
      setTotalPages(response.data.totalPages || 0);

      // Calculate summary
      const delivered = data.reduce((sum, item) => sum + (parseFloat(item.deliveredQty) || 0), 0);
      const received = data.reduce((sum, item) => sum + (parseFloat(item.receivedQty) || 0), 0);
      const balance = data.length > 0 ? data[data.length - 1].balance : 0;
      
      setSummary({
        totalDelivered: delivered,
        totalReceived: received,
        totalBalance: balance
      });
    } catch (err) {
      console.error(err);
      setError("Failed to fetch passbook records");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchPassbook();
  }, [fetchPassbook]);

  /* ---------------- DOWNLOAD PDF ---------------- */
  const handleDownloadPDF = async (record) => {
    try {
      const token = localStorage.getItem("token");
      
      // Create PDF download URL - adjust based on your API
      const pdfUrl = `${BASE_URL}/download/${record.id}`;
      
      const response = await axios.get(pdfUrl, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob' // Important for file downloads
      });
      
      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `challan_${record.challanNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error("Error downloading PDF:", error);
      alert("Failed to download PDF. Please try again.");
    }
  };

  /* ---------------- HANDLERS ---------------- */
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleReset = () => {
    setFilters({ 
      name: "", 
      itemName: "", 
      fromDate: "", 
      toDate: "",
      siteLocatio: "",
      status: ""
    });
    setPage(0);
  };

  const handleExport = () => {
    if (records.length === 0) {
      alert("No data to export");
      return;
    }

    // Create CSV content
    const headers = ["Challan No.", "Date", "Sr No.", "PO No.", "SiteLocation", "Opening", "Delivered", "Received", "Balance"];
    const csvContent = [
      headers.join(","),
      ...records.map(row => [
        row.challanNumber || '',
        row.date || '',
        row.srNo || '',
        row.poNumber || '',
        row.siteLocation || '',
        row.openingBalance || '0',
        row.deliveredQty || '0',
        row.receivedQty || '0',
        row.balance || '0'
      ].join(","))
    ].join("\n");

    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `passbook_${passedState.customerName || 'unknown'}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="view-passbook">
      {/* Header with Summary */}
      <div className="vp-header">
        <div>
          <h2><FaChartBar /> Passbook Details</h2>
          <div className="context-info">
            {passedState.customerName && (
              <span className="context-badge">Customer: {passedState.customerName}</span>
            )}
            {passedState.productName && (
              <span className="context-badge">Product: {passedState.productName}</span>
            )}
          </div>
          <span className="record-count">
            {records.length} Records
          </span>
        </div>
        <div className="vp-summary">
          <div className="summary-card">
            <div className="summary-label">Total Delivered</div>
            <div className="summary-value negative">{(summary.totalDelivered || 0).toFixed(2)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Total Received</div>
            <div className="summary-value positive">{(summary.totalReceived || 0).toFixed(2)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Current Balance</div>
            <div className={`summary-value ${summary.totalBalance < 0 ? "negative" : "positive"}`}>
              {(summary.totalBalance || 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="vp-info">
          <input name="name" placeholder="Customer Name" value={filters.name} onChange={handleChange} />
          <input name="itemName" placeholder="Product Name" value={filters.itemName} onChange={handleChange} />
          <input type="date" name="fromDate" value={filters.fromDate} onChange={handleChange} />
          <input type="date" name="toDate" value={filters.toDate} onChange={handleChange} />
          
          <select name="site" value={filters.site} onChange={handleChange}>
            <option value="">All Sites</option>
            <option value="site1">Site 1</option>
            <option value="site2">Site 2</option>
            <option value="site3">Site 3</option>
            <option value="site4">Site 4</option>
            <option value="site5">Site 5</option>
          </select>
          
          <select name="status" value={filters.status} onChange={handleChange}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="processing">Processing</option>
          </select>

          <button className="search-btn" onClick={() => { setPage(0); fetchPassbook(); }}>
            Search
          </button>
          <button className="reset-btn" onClick={handleReset}>
            Reset
          </button>
          <button className="export-btn" onClick={handleExport} title="Export to CSV">
            📥 Export
          </button>
        </div>
      )}

      {error && <p className="error-text">{error}</p>}

      {/* Table */}
      <div className="vp-table">
        <div className="table-header">
          <h3>Passbook Records</h3>
          <button 
            className="filter-toggle-btn" 
            onClick={() => setShowFilters(!showFilters)}
            title="Toggle Filters"
          >
            <FaFilter />
          </button>
        </div>
        
        {loading ? (
          <div className="no-data">
            <div className="no-data-icon">⏳</div>
            <div className="no-data-text">Loading passbook...</div>
          </div>
        ) : records.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <div className="no-data-text">No records found</div>
            <div className="no-data-subtitle">Try adjusting your filters or add new records</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Challan No.</th>
                <th>Date</th>
                <th>Sr No.</th>
                <th>PO No.</th>
                <th>Site</th>
                <th className="right">Opening</th>
                <th className="right">Delivered</th>
                <th className="right">Received</th>
                <th className="right">Balance</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {records.map((row, i) => (
                <tr key={i}>
                  <td>{row.challanNumber || ''}</td>
                  <td>{row.date || ''}</td>
                  {/* <td>{row.srNo || ''}</td>

                  <td>{row.poNumber || ''}</td> */}
                  <td>{row.sr_no}</td>  {/* if this is your SR No */}
        <td>{row.purchaseOrderNo}</td>
                  <td>{row.siteLocation || ''}</td>
                  <td className="right">{row.openingBalance || '0'}</td>
                  <td className="right negative">{row.deliveredQty || '0'}</td>
                  <td className="right positive">{row.receivedQty || '0'}</td>
                  <td className={`right ${(row.balance || 0) < 0 ? "negative" : "positive"}`}>
                    {row.balance || '0'}
                  </td>
                  <td className="action-cell">
                    <button 
                      className="pdf-btn" 
                      onClick={() => handleDownloadPDF(row)}
                      title="Download PDF"
                    >
                      <FaFilePdf />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>
          ◀
        </button>
        <span>
          Page {page + 1} of {totalPages}
        </span>
        <button disabled={page === totalPages - 1} onClick={() => setPage(page + 1)}>
          ▶
        </button>
      </div>
    </div>
  );
};

export default ViewPassbook;
