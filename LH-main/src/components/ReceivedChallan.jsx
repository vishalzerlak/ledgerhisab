import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import { FaFileAlt } from "react-icons/fa";
import axios from "axios";
import "../style/ReceivedChallan.css";
import api from "../api/axiosInstance";
import { TokenManager } from "../utils/tokenManager";
import { useCustomerAutocomplete } from "../hooks/useCustomerAutocomplete";

function ReceivedChallan() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    customer: "",
    challanType: "Received Challan",
    date: new Date().toISOString().split("T")[0],
    siteLocation: "",
    vehicleNo: "",
    transporter: "",
    driverDetails: "",
    lrNumber: "",
    deliveryDetails: "",
    poNo: "",
    depositType: "Deposit",
    depositAmount: "",
    depositNarration: "",
    products: [],
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [challanId, setChallanId] = useState(null);
  const [challanNumber, setChallanNumber] = useState("");
  const [savedProducts, setSavedProducts] = useState([]);
  const [customerItems, setCustomerItems] = useState([]);
  const [goodsList, setGoodsList] = useState([]);

  const {
    customerName,
    setCustomerName,
    filteredCustomers: customerSuggestions,
    loading: customerLoading,
    showDropdown: customerDropdownOpen,
    activeIndex: customerActiveIndex,
    setActiveIndex: setCustomerActiveIndex,
    selectSuggestion: selectCustomerSuggestion,
    containerRef: customerAutocompleteRef,
  } = useCustomerAutocomplete(form.customer);

  const fetchCustomerItems = async (cId) => {
    if (!cId) {
      console.log("No customer ID provided, clearing items");
      setCustomerItems([]);
      return;
    }

    console.log("Fetching customer items for ID:", cId);

    try {
      const token = TokenManager.getToken();
      const response = await fetch(
        `https://ledgerhisabapi.zerlak.com/api/v1/challans/getCustomersInventoryItems/${cId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch inventory");

      const data = await response.json();
      const items = Array.isArray(data) ? data : data.items || data.data || [];
      setCustomerItems(items);
      console.log("Customer items fetched successfully:", items);
      console.log("Sample item structure:", items[0]);

      // Reset product rows when customer changes
      setForm((prev) => ({
        ...prev,
        products: [],
      }));
      setSavedProducts([]);
    } catch (error) {
      console.error("Error fetching customer items:", error);
      toast.error("Failed to load customer inventory");
      setCustomerItems([]);
    }
  };

  const fetchAllGoods = async () => {
    try {
      console.log("API called: getAllGoods");
      const res = await api.get("goods/getAllGoods");
      setGoodsList(res.data);
      console.log("Goods list fetched:", res.data);
    } catch (error) {
      console.error("Error fetching goods", error);
    }
  };

  const handleSaveChallan = async () => {
    console.log("Button Clicked ✅");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        console.log("Token missing ❌");
        alert("Please login again");
        return;
      }

      console.log("Token found ✅");

      if (!selectedCustomer) {
        alert("Please select customer");
        return;
      }

      if (savedProducts.length === 0) {
        alert("Please add at least one product");
        return;
      }

      const payload = {
        challanType: "RECEIVED",
        challanNumber: "AUTO",
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer?.name,
        date: form.date,
        siteLocation: form.siteLocation || "",
        lrNumber: form.lrNumber || "",
        transporter: form.transporter || "",
        vehicleNumber: form.vehicleNo || "",
        driverName: form.driverDetails || "",
        driverNumber: "",
        deliveryDetails: form.deliveryDetails || "",
        purchaseOrderNo: form.poNo || "",
        deposite: form.depositAmount || 0,
        depositeNarration: form.depositNarration || "",
        returnedAmount: 0,
        items: savedProducts.map(item => ({
          goodsItemId: item.productId,
          name: item.productName,
          type: item.type || "",
          deliveredQty: item.deliveredQty || 0,
          receivedQty: item.receivedQty || 0,
          srNo: []
        }))
      };

      console.log("Payload:", payload);

      const res = await axios.post(
        "https://ledgerhisabapi.zerlak.com/api/v1/challans/create",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log("API SUCCESS ✅", res.data);
      alert("Challan Created Successfully");

      setChallanId(res.data.id);
      setChallanNumber(res.data.challanNumber);
    } catch (error) {
      console.error("API ERROR ❌", error);
      if (error.response?.status === 401) {
        alert("Unauthorized - Please login again");
      } else {
        alert("Error: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleAddProduct = async () => {
    console.log("Add Product clicked - calling API and adding row");
    // ✅ Call API here
    await fetchAllGoods();

    // ✅ Then add row
    setForm((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        {
          productId: "",
          productName: "",
          type: "",
          deliveredQty: 0,
          receivedQty: "",
          srNo: prev.products.length + 1,
        },
      ],
    }));
  };

  const updateProductRow = (index, field, value) => {
    setForm((prev) => {
      const updatedProducts = prev.products.map((item, idx) => {
        if (idx !== index) return item;

        const updated = { ...item };

        if (field === "productId" && value) {
          const selectedGoods = goodsList.find(
            (item) => String(item.id) === String(value)
          );
          console.log("Selected Goods:", selectedGoods);

          if (selectedGoods) {
            const selectedName = String(selectedGoods.name || "").trim().toLowerCase();
            const matchedCustomerItem = customerItems.find((item) =>
              String(item.name || "").trim().toLowerCase() === selectedName
            );
            console.log("Matched Item:", matchedCustomerItem);

            updated.productId = selectedGoods.id;
            updated.productName = selectedGoods.name || "";
            updated.type = selectedGoods.type || "";
            updated.deliveredQty = matchedCustomerItem
              ? Number(matchedCustomerItem.deliveredQty || 0)
              : 0;
            updated.receivedQty = "";
          } else {
            console.log("Product not found in goodsList");
          }
        } else {
          updated[field] = value;
        }

        return updated;
      });
      return { ...prev, products: updatedProducts };
    });
  };

  const removeProductRow = (index) => {
    setForm((prev) => ({
      ...prev,
      products: prev.products.filter((_, idx) => idx !== index),
    }));
  };

  const handleDelete = (index) => {
    const updated = [...savedProducts];
    updated.splice(index, 1);
    setSavedProducts(updated);
  };

  const saveProductRows = () => {
    if (form.products.length === 0) {
      toast.error("Add a product row before saving.");
      return;
    }

    // Validate all products (removed receivedQty validation)
    for (let row of form.products) {
      if (!row.productId || !row.productName || row.receivedQty === "") {
        toast.error("Please fill all product details correctly.");
        return;
      }
    }

    // Store locally only - no API call
    const rowsToSave = form.products.map((row) => ({
      productId: row.productId,
      productName: row.productName || "",
      type: row.type || "",
      deliveredQty: Number(row.deliveredQty) || 0,
      receivedQty: Number(row.receivedQty) || 0,
      srNo: row.srNo || "",
    }));

    setSavedProducts((prev) => [...prev, ...rowsToSave]);
    setForm((prev) => ({ ...prev, products: [] }));
    toast.success("Product saved successfully");
  };

  /* RECEIVE PRODUCTS FROM INSERT PRODUCT PAGE */
  useEffect(() => {
    if (location.state?.products) {
      const mapped = location.state.products.map((p, idx) => ({
        productId: p.productId || p.product || "",
        productName: p.productName || p.name || "",
        type: p.type || "",
        deliveredQty: Number(p.deliveredQty || 0),
        receivedQty: Number(p.receivedQty || p.qty || p.received || 0) || "",
        srNo: p.srNo || idx + 1,
      }));

      setForm((prev) => ({
        ...prev,
        products: mapped,
      }));
    }
  }, [location.state]);

  function handleChange(e) {
    const { name, value } = e.target;
    
    // Handle other form fields normally
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
  }

  function handleReset() {
    setForm({
      customer: "",
      challanType: "Received Challan",
      date: new Date().toISOString().split("T")[0],
      siteLocation: "",
      vehicleNo: "",
      transporter: "",
      lrNumber: "",
      driverDetails: "",
      deliveryDetails: "",
      poNo: "",
      depositType: "Deposit",
      depositAmount: "",
      depositNarration: "",
      products: [],
    });
    setSavedProducts([]);
    setSelectedCustomer(null);
  }

  return (
    <div className="rc-container">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="rc-card">
        <div className="rc-header">
          <div className="rc-header-left">
            <FaFileAlt className="rc-icon" />
            <h2>Received Challan Entry</h2>
            {challanNumber && <h3>Challan No: {challanNumber}</h3>}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="rc-grid">
          

            {/* ================= CUSTOMER & LOCATION ================= */}
            <div className="rc-section">
              <div className="rc-section-title">Customer & Location</div>
              <div className="rc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="rc-field full" ref={customerAutocompleteRef}>
                  <label>Customer Name *</label>
                  <input
                    name="customer"
                    value={customerName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((prev) => ({ ...prev, customer: value }));
                      setCustomerName(value);
                      console.log("[received challan] customer input:", value);
                    }}
                    placeholder="Enter customer name"
                    required
                    autoComplete="off"
                  />
                  {customerDropdownOpen && (
                    <div className="autocomplete-dropdown">
                      {customerLoading ? (
                        <div className="autocomplete-item">Searching...</div>
                      ) : customerSuggestions.length > 0 ? (
                        customerSuggestions.map((customer, index) => (
                          <div
                            key={customer.id || index}
                            className={`autocomplete-item ${customerActiveIndex === index ? "active" : ""}`}
                            onMouseEnter={() => setCustomerActiveIndex(index)}
                            onClick={() => {
                              const selectedName = selectCustomerSuggestion(customer);
                              setForm((prev) => ({ ...prev, customer: selectedName }));
                              setSelectedCustomer(customer);
                              
                              // Trigger API call for customer inventory items
                              const customerId = customer.customerId || customer.id;
                              console.log("Selected customer:", customer);
                              console.log("Customer ID:", customerId);
                              
                              if (customerId) {
                                fetchCustomerItems(customerId);
                              }
                            }}
                          >
                            {customer.name}
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-item no-results">No user found</div>
                      )}
                    </div>
                  )}
                </div>
                  <div className="dc-field">
                  <label>Challan Type</label>
                  <input
                    type="text"
                    className="dc-input dc-input-disabled"
                    name="challanType"
                    value={form.challanType}
                    onChange={handleChange}
                    disabled
                    readOnly
                  />
                </div>
                
              </div>
            </div>

              {/* ================= BASIC INFO ================= */}
            <div className="rc-section">
              <div className="rc-section-title">Basic Information</div>
              <div className="rc-grid" style={{ padding: 0, gap: '20px' }}>
                  <div className="rc-field">
                  <label>Date *</label>
                  <input
                    name="date"
                    type="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="rc-field full">
                  <label>Site Location *</label>
                  <input
                    name="siteLocation"
                    value={form.siteLocation}
                    onChange={handleChange}
                    placeholder="Enter site location"
                    required
                  />
                </div>
            </div>

            

            {/* ================= TRANSPORT DETAILS ================= */}
            <div className="rc-section">
              <div className="rc-section-title">Transport Details</div>
              <div className="rc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="rc-field">
                  <label>Vehicle Number *</label>
                  <input
                    name="vehicleNo"
                    value={form.vehicleNo}
                    onChange={handleChange}
                    placeholder="Enter vehicle number"
                    required
                  />
                </div>

                <div className="rc-field">
                  <label>Transporter *</label>
                  <input
                    name="transporter"
                    value={form.transporter}
                    onChange={handleChange}
                    placeholder="Enter transporter details"
                    required
                  />
                </div>

                <div className="rc-field">
                  <label>LR Number</label>
                  <input
                    name="lrNumber"
                    value={form.lrNumber}
                    onChange={handleChange}
                    placeholder="Enter LR number"
                  />
                </div>

                <div className="rc-field full">
                  <label>Driver Details</label>
                  <input
                    name="driverDetails"
                    value={form.driverDetails}
                    onChange={handleChange}
                    placeholder="Name Mobile (e.g., John 9876543210)"
                  />
                </div>
              </div>
            </div>

            {/* ================= DELIVERY INFO ================= */}
            <div className="rc-section">
              <div className="rc-section-title">Delivery Information</div>
              <div className="rc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="rc-field full">
                  <label>Delivery Details</label>
                  <input
                    name="deliveryDetails"
                    value={form.deliveryDetails}
                    onChange={handleChange}
                    placeholder="Enter delivery details"
                  />
                </div>

                <div className="rc-field">
                  <label>PO No.</label>
                  <input
                    name="poNo"
                    value={form.poNo}
                    onChange={handleChange}
                    placeholder="Enter PO number"
                  />
                </div>
              </div>
            </div>

            {/* ================= DEPOSIT INFO ================= */}
            <div className="rc-section full-width">
              <div className="rc-section-title">Deposit Information</div>
              <div className="rc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="rc-field">
                  <label>Deposit Type</label>
                  <select
                    name="depositType"
                    value={form.depositType}
                    onChange={handleChange}
                  >
                    <option value="Deposit">Deposit</option>
                    <option value="Returned">Returned</option>
                  </select>
                </div>

                <div className="rc-field">
                  <label>Deposit Amount</label>
                  <input
                    name="depositAmount"
                    type="number"
                    value={form.depositAmount}
                    onChange={handleChange}
                    placeholder="0.00"
                  />
                </div>

                <div className="rc-field full">
                  <label>Deposit Narration</label>
                  <input
                    name="depositNarration"
                    value={form.depositNarration}
                    onChange={handleChange}
                    placeholder="Enter narration"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rc-section">
            <h3>Products</h3>
            <div className="rc-products-info">
              <p>
                {savedProducts.length > 0
                  ? `${savedProducts.length} saved product(s)`
                  : "No saved products yet"}
                {form.products.length > 0 && ` • ${form.products.length} draft row(s)`}
              </p>
            </div>

            <div className="rc-product-action-row">
              <button
                type="button"
                className="rc-btn-outline"
                onClick={handleAddProduct}
              >
                + Add Product
              </button>
              <button
                type="button"
                className="rc-btn-success"
                onClick={saveProductRows}
              >
                ✔ Save Product
              </button>
            </div>

            {form.products.length > 0 && (
              <div className="rc-product-list-card">
                <div className="rc-product-grid-header">
                  <div>Product</div>
                  <div>Type</div>
                  <div>Delivered Qty</div>
                  <div>Received Qty</div>
                  <div>Sr No</div>
                  <div>Action</div>
                </div>
                <div className="rc-product-list-body">
                  {form.products.map((item, index) => {
                    return (
                      <div key={index} className="rc-product-row">
                        <div className="rc-product-field">
                          <select
                            name="productId"
                            value={item.productId}
                            onChange={(e) =>
                              updateProductRow(index, "productId", e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                const form = e.target.form;
                                const index = Array.from(form.elements).indexOf(e.target);
                                form.elements[index + 1]?.focus();
                              }
                            }}
                            className="rc-input"
                          >
                            <option value="">Select Product</option>
                            {/* IMPORTANT: Use goodsList from getAllGoods API */}
                            {goodsList.map((item) => (
                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="rc-product-field">
                          <input
                            type="text"
                            name="type"
                            value={item.type}
                            onChange={(e) =>
                              updateProductRow(index, "type", e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                const form = e.target.form;
                                const index = Array.from(form.elements).indexOf(e.target);
                                form.elements[index + 1]?.focus();
                              }
                            }}
                            placeholder="Enter type"
                            className="rc-input"
                          />
                        </div>
                        <div className="rc-product-field">
                          <input
                            type="number"
                            name="deliveredQty"
                            value={item.deliveredQty}
                            placeholder="0"
                            className="rc-input"
                            disabled
                            readOnly
                          />
                        </div>
                        <div className="rc-product-field">
                          <input
                            type="number"
                            min="0"
                            name="receivedQty"
                            value={item.receivedQty}
                            onChange={(e) =>
                              updateProductRow(index, "receivedQty", e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                const form = e.target.form;
                                const index = Array.from(form.elements).indexOf(e.target);
                                form.elements[index + 1]?.focus();
                              }
                            }}
                            placeholder="Enter qty"
                            className="rc-input"
                          />
                        </div>
                        <div className="rc-product-field rc-sr-field">
                          <input
                            type="text"
                            name="srNo"
                            value={item.srNo}
                            onChange={(e) =>
                              updateProductRow(index, "srNo", e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                const form = e.target.form;
                                const index = Array.from(form.elements).indexOf(e.target);
                                form.elements[index + 1]?.focus();
                              }
                            }}
                            placeholder="Enter Sr No"
                            className="rc-input rc-sr-input"
                          />
                        </div>
                        <div className="rc-product-field rc-action-field">
                          <button
                            type="button"
                            className="rc-delete-btn"
                            onClick={() => removeProductRow(index)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {savedProducts.length > 0 && (
              <div className="rc-saved-product-list">
                <table className="rc-saved-product-table">
                  <thead>
                    <tr className="rc-product-grid-header saved-header">
                      <th>Product</th>
                      <th>Type</th>
                      <th>Delivered Qty</th>
                      <th>Received Qty</th>
                      <th>Sr No</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedProducts.map((item, index) => (
                      <tr key={index} className="rc-saved-product-row">
                        <td>{item.productName}</td>
                        <td>{item.type || ""}</td>
                        <td>{item.deliveredQty}</td>
                        <td>{item.receivedQty}</td>
                        <td>{Array.isArray(item.srNo) ? item.srNo.join(', ') : item.srNo || index + 1}</td>
                        <td>
                          <button
                            type="button"
                            className="rc-delete-btn"
                            onClick={() => handleDelete(index)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rc-actions">
            <button
              type="button"
              className="rc-btn-outline"
              onClick={handleReset}
            >
              Reset
            </button>
            <button
              type="button"
              className="rc-btn-primary"
              onClick={handleSaveChallan}
            >
              Save Challan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReceivedChallan;
