import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import "../style/passbook.css";
import CustomerSearch from "./CustomerSearch";
import { FaEye } from "react-icons/fa";
import { useLocation } from "react-router-dom";

const Passbook = () => {
  const location = useLocation();
  const [selectedCustomer, setSelectedCustomer] = useState();

  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
  });

  const [passbookList, setPassbookList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Details section states
  const [details, setDetails] = useState([]);
  const [detailsFilters, setDetailsFilters] = useState({
    srNo: "",
    poNo: "",
    siteLocation: "",
    fromDate: "",
    toDate: ""
  });
  const [selectedProduct, setSelectedProduct] = useState(null);

  /* ---------------- AUTO LOAD FROM NAVIGATION STATE ---------------- */
  useEffect(() => {
    if (location.state?.customerName) {
      const customer = {
        id: location.state.customerId,
        name: location.state.customerName
      };
      setSelectedCustomer(customer);
      
      // Auto-load passbook summary for the selected customer
      fetchPassbookSummaryForCustomer(customer.id);
    }
  }, [location.state]);

  /* ---------------- FETCH PASSBOOK SUMMARY FOR SPECIFIC CUSTOMER ---------------- */
  const fetchPassbookSummaryForCustomer = async (customerId) => {
    if (!customerId) return;
    
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      const response = await api.get(
        "challans/getPassbookSummary",
        {
          params: {
            id: customerId,
            fromDate: filters.fromDate || null,
            toDate: filters.toDate || null,
          },
        }
      );
      
      setPassbookList(response.data || []);
    } catch (error) {
      console.error("Error fetching passbook summary:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FETCH PASSBOOK SUMMARY ---------------- */
  const fetchPassbookSummary = async () => {
    // 🔥 VERY IMPORTANT CHECK
    if (!selectedCustomer) {
      alert("Please select a customer first");
      return;
    }
    try {
      
      setLoading(true);

      const token = localStorage.getItem("token");
     
       console.log("JWT token:", `Bearer ${token}`);

      const response = await api.get(
  "challans/getPassbookSummary",
  {
    params: {
      id: selectedCustomer.id, // Assuming you want to fetch for all customers. Replace with specific ID if needed.
      fromDate: filters.fromDate || null,
      toDate: filters.toDate || null,
    },
  }
);


      setPassbookList(response.data || []);
    } catch (error) {
      console.error("Error fetching passbook summary:", error);
      alert("Failed to load passbook data");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- HANDLE FILTER CHANGE ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  /* ---------------- RESET FILTERS ---------------- */
  const handleReset = () => {
  setFilters({
    fromDate: "",
    toDate: "",
  });

  setSelectedCustomer(null);   // 🔥 important
  setPassbookList([]);
};

  /* ---------------- HANDLE VIEW ---------------- */
  const handleView = async (itemName) => {
    console.log("View clicked:", itemName);

    setSelectedProduct(itemName);

    try {
      const token = localStorage.getItem("token");

      const response = await api.get("challans/passbook", {
        params: {
          page: 0,
          size: 50,
          name: selectedCustomer?.name,
          itemName: itemName
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log("Passbook Details:", response.data);

      setDetails(response.data.content);
    } catch (error) {
      console.error("Error:", error.response?.data || error);
      alert("Failed to fetch passbook details");
    }
  };

  /* ---------------- FILTERED DATA ---------------- */
  const filteredData = details.filter(row => {
    const item = row.items[0] || {};

    return (
      (!detailsFilters.srNo || item.srNo?.join(",").includes(detailsFilters.srNo)) &&
      (!detailsFilters.poNo || row.purchaseOrderNo?.includes(detailsFilters.poNo)) &&
      (!detailsFilters.siteLocation || row.siteLocation?.toLowerCase().includes(detailsFilters.siteLocation.toLowerCase())) &&
      (!detailsFilters.fromDate || row.date >= detailsFilters.fromDate) &&
      (!detailsFilters.toDate || row.date <= detailsFilters.toDate)
    );
  });

  return (
    <div className="passbook-container">
      {/* Passbook Filters */}
      <div className="card">
        {/* Header */}
        <div className="pb-header">
          <div className="pb-header-left">
            <div className="pb-icon">📖</div>
            <h2>Passbook</h2>
          </div>
        </div>

        {/* Form Section */}
        <div className="pb-grid">
          <div className="pb-field">
            <label>Customer</label>
            <CustomerSearch onSelectCustomer={setSelectedCustomer} />
          </div>

          <div className="pb-field">
            <label>From Date</label>
            <input
              type="date"
              name="fromDate"
              value={filters.fromDate}
              onChange={handleChange}
            />
          </div>

          <div className="pb-field">
            <label>To Date</label>
            <input
              type="date"
              name="toDate"
              value={filters.toDate}
              onChange={handleChange}
            />
          </div>

          <div className="pb-field">
            <label>&nbsp;</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="pb-btn-outline" onClick={handleReset}>
                Clear
              </button>
              <button className="pb-btn-primary" onClick={fetchPassbookSummary}>
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="card">
        {/* Table Section */}
        <div className="pb-table-section">
          <h3>Transaction History</h3>
          <div className="pb-table-info">
            <p>Showing {passbookList.length} transactions</p>
          </div>
          
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading passbook data...</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="passbook-table">
                <thead>
                  <tr>
                    <th className="col-product">Product</th>
                    <th className="col-opening">Opening Balance</th>
                    <th className="col-closing">Closing Balance</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {passbookList.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="no-data">
                        <div className="no-data-icon">📋</div>
                        <p>No transactions found</p>
                      </td>
                    </tr>
                  ) : (
                    passbookList.map((item, index) => (
                      <tr key={index}>
                        <td className="col-product">
                          <div className="product-name">{item.name || 'Unknown Product'}</div>
                        </td>
                        <td className="col-opening">
                          <div className="balance-value opening">
                            ₹{Number(item.openingBalance || 0).toLocaleString('en-IN')}
                          </div>
                        </td>
                        <td className="col-closing">
                          <div className="balance-value closing">
                            ₹{Number(item.closingBalance || 0).toLocaleString('en-IN')}
                          </div>
                        </td>
                        <td className="col-actions">
                          <button 
                            className="action-btn btn-view" 
                            onClick={() => handleView(item.name)}
                            title="View detailed passbook"
                          >
                            <FaEye /> View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Details Table */}
      {details.length > 0 && (
        <div className="card details-section">
          <h3>Passbook Details</h3>

          {/* Details Header */}
          <div className="details-header">
            <div className="info-box">
              <label>Customer</label>
              <p>{selectedCustomer?.name || "N/A"}</p>
            </div>

            <div className="info-box">
              <label>Product</label>
              <p>{selectedProduct || "N/A"}</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <input
              type="text"
              placeholder="Search SR No"
              value={detailsFilters.srNo}
              onChange={(e) => setDetailsFilters({...detailsFilters, srNo: e.target.value})}
            />
            <input
              type="text"
              placeholder="Search PO No"
              value={detailsFilters.poNo}
              onChange={(e) => setDetailsFilters({...detailsFilters, poNo: e.target.value})}
            />
            <input
              type="text"
              placeholder="Site Location"
              value={detailsFilters.siteLocation}
              onChange={(e) => setDetailsFilters({...detailsFilters, siteLocation: e.target.value})}
            />
            <input
              type="date"
              placeholder="From Date"
              value={detailsFilters.fromDate}
              onChange={(e) => setDetailsFilters({...detailsFilters, fromDate: e.target.value})}
            />
            <input
              type="date"
              placeholder="To Date"
              value={detailsFilters.toDate}
              onChange={(e) => setDetailsFilters({...detailsFilters, toDate: e.target.value})}
            />
          </div>

          {/* Details Table */}
          <div className="table-wrapper">
            <table className="details-table">
              <thead>
                <tr>
                  <th>Challan No</th>
                  <th>Date</th>
                  <th>SR No</th>
                  <th>PO No</th>
                  <th>Site Location</th>
                  <th>Opening Balance</th>
                  <th>Delivery Qty</th>
                  <th>Received Qty</th>
                  <th>Balance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, i) => {
                  const item = row.items[0] || {};
                  return (
                    <tr key={i}>
                      <td>{row.challanNumber}</td>
                      <td>{row.date}</td>
                      <td>{item.srNo?.join(", ") || "-"}</td>
                      <td>{row.purchaseOrderNo || "-"}</td>
                      <td>{row.siteLocation}</td>
                      <td>{item.openingBalance}</td>
                      <td>{item.deliveredQty}</td>
                      <td>{item.receivedQty}</td>
                      <td style={{color: item.closingBalance < 0 ? "red" : "green"}}>
                        {item.closingBalance}
                      </td>
                      <td>
                        <button className="pdf-btn">PDF</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Passbook;
