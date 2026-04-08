import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation } from "react-router-dom";
import { FaFileAlt } from "react-icons/fa";
import axios from "axios";
import "../style/DeliveredChallan.css";
import { useCustomerAutocomplete } from "../hooks/useCustomerAutocomplete";
import { getAllGoods } from "../api/goodsApi";
import ProductTable from "./ProductTable";

function DeliveredChallan() {
  const location = useLocation();

  const [form, setForm] = useState({
    customer: "",
    challanType: "Delivered Challan",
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
  });

  const [products, setProducts] = useState([]);
  const [savedProducts, setSavedProducts] = useState([]);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [challanId, setChallanId] = useState(null);
  const [isSavingChallan, setIsSavingChallan] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const pageType = "DELIVERED";
  const [allProducts, setAllProducts] = useState([]);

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

  useEffect(() => {
    fetchGoods();
  }, []);

  const fetchGoods = async () => {
    try {
      const response = await getAllGoods();
      const goodsData = response.data?.content || response.data || [];
      setAllProducts(Array.isArray(goodsData) ? goodsData : []);
    } catch (error) {
      console.error("Error fetching goods:", error);
      setAllProducts([]);
    }
  };


  const addProductRow = () => {
    setProducts((prev) => [
      ...prev,
      {
        goodsItemId: "",
        name: "",
        type: "",
        deliveredQty: "",
        receivedQty: 0,
        srNo: prev.length + 1,
      },
    ]);
  };

  const handleProductChange = (index, field, value) => {
    setProducts((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;

        const updated = { ...item, [field]: value };
        if (field === "goodsItemId") {
          const selected = allProducts.find((good) => String(good.id) === String(value));
          if (selected) {
            updated.name = selected.name || "";
            updated.type = selected.type || "";
          }
        }

        return updated;
      })
    );
  };

  const removeProductRow = (index) => {
    setProducts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDeleteProduct = (index) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const updated = savedProducts.filter((_, i) => i !== index);
    setSavedProducts(updated);
  };

  const saveProductRows = () => {
    if (products.length === 0) {
      toast.error("Add a product row before saving.");
      return;
    }

    const invalidProduct = products.find(
      (row) => !row.goodsItemId || !row.name || !row.type || !row.deliveredQty
    );

    if (invalidProduct) {
      toast.error("Product, name, type, and delivered quantity are required.");
      return;
    }

    const rowsToSave = products.map((row) => ({
      goodsItemId: row.goodsItemId,
      name: row.name,
      type: row.type,
      deliveredQty: Number(row.deliveredQty) || 0,
      receivedQty: 0,
      srNo: row.srNo || 0,
    }));

    setSavedProducts((prev) => [...prev, ...rowsToSave]);
    setProducts([]);
    toast.success("Product saved successfully");
    setIsSavingProduct(false);
  };

  /* RECEIVE PRODUCTS FROM INSERT PRODUCT PAGE */
  useEffect(() => {
    if (location.state?.products) {
      const mapped = location.state.products.map((p, index) => ({
        goodsItemId: p.productId || "",
        name: p.product || "",
        type: p.type || p.product || "",
        deliveredQty: p.deliveredQty || "",
        receivedQty: p.receivedQty || 0,
        srNo: index + 1,
      }));

      setProducts(mapped);
    }
  }, [location.state]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSaveChallan(e) {
    console.log("Save Challan clicked"); // DEBUG

    try {
      if (!selectedCustomer) {
        alert("Please select customer");
        return;
      }

      if (savedProducts.length === 0) {
        alert("Please add at least one product");
        return;
      }

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session expired. Please login again.");
        return;
      }

      console.log("Token:", token);
      setIsSavingChallan(true);

      const payload = {
        challanNumber: "AUTO",
        challanType: "DELIVERED",
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer?.name,
        date: form.date,
        siteLocation: form.siteLocation,
        lrNumber: form.lrNumber || "",
        transporter: form.transporter || "",
        vehicleNumber: form.vehicleNo || "",
        driverName: form.driverDetails || "",
        driverNumber: "",
        deliveryDetails: form.deliveryDetails || "",
        deposite: Number(form.depositAmount) || 0,
        depositeNarration: form.depositNarration || "",
        returnedAmount: form.depositType === "Returned" ? Number(form.depositAmount) : 0,

        items: savedProducts.map(item => ({
          goodsItemId: item.goodsItemId,
          name: item.name,
          type: item.type || "",
          deliveredQty: Number(item.deliveredQty) || 0,
          receivedQty: 0,
          srNo: item.srNo ? String(item.srNo).split(",") : []
        }))
      };

      console.log("Payload:", payload);

      const response = await axios.post(
        "https://ledgerhisabapi.zerlak.com/api/v1/challans/create",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log("Response:", response.data);
      alert("Challan Saved Successfully");

      setChallanId(response?.data?.id || null);
      setIsSavingChallan(false);
      handleReset();
    } catch (error) {
      console.error("Error:", error.response?.data || error);
      alert("Error saving challan");
      setIsSavingChallan(false);
    }
  }

  function handleReset() {
    setForm({
      customer: "",
      challanType: "Delivered Challan",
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
    });
    setProducts([]);
    setSavedProducts([]);
    setChallanId(null);
  }

  return (
    <div className="dc-container">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="dc-card">
        <div className="dc-header">
          <div className="dc-header-left">
            <FaFileAlt className="dc-icon" />
            <h2>Delivered Challan Entry</h2>
          </div>
        </div>

        <form onSubmit={handleSaveChallan}>
          <div className="dc-grid">
            

            {/* ================= CUSTOMER & LOCATION ================= */}
            <div className="dc-section">
              <div className="dc-section-title">Customer & Location</div>
              <div className="dc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="dc-field full" ref={customerAutocompleteRef}>
                  <label>Customer Name *</label>
                  <input
                    name="customer"
                    value={customerName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((prev) => ({ ...prev, customer: value }));
                      setCustomerName(value);
                      setSelectedCustomer(null);
                      console.log("[delivered challan] customer input:", value);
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

                <div className="dc-field full">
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
            </div>

            {/* ================= BASIC INFO ================= */}
            <div className="dc-section">
              <div className="dc-section-title">Basic Information</div>
              <div className="dc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="dc-field">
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

            {/* ================= TRANSPORT DETAILS ================= */}
            <div className="dc-section">
              <div className="dc-section-title">Transport Details</div>
              <div className="dc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="dc-field">
                  <label>Vehicle Number *</label>
                  <input
                    name="vehicleNo"
                    value={form.vehicleNo}
                    onChange={handleChange}
                    placeholder="Enter vehicle number"
                    required
                  />
                </div>

                <div className="dc-field">
                  <label>Transporter *</label>
                  <input
                    name="transporter"
                    value={form.transporter}
                    onChange={handleChange}
                    placeholder="Enter transporter details"
                    required
                  />
                </div>

                <div className="dc-field">
                  <label>LR Number</label>
                  <input
                    name="lrNumber"
                    value={form.lrNumber}
                    onChange={handleChange}
                    placeholder="Enter LR number"
                  />
                </div>

                <div className="dc-field full">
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
            <div className="dc-section">
              <div className="dc-section-title">Delivery Information</div>
              <div className="dc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="dc-field full">
                  <label>Delivery Details</label>
                  <input
                    name="deliveryDetails"
                    value={form.deliveryDetails}
                    onChange={handleChange}
                    placeholder="Enter delivery details"
                  />
                </div>

                <div className="dc-field">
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
            <div className="dc-section full-width">
              <div className="dc-section-title">Deposit Information</div>
              <div className="dc-grid" style={{ padding: 0, gap: '20px' }}>
                <div className="dc-field">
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

                <div className="dc-field">
                  <label>Deposit Amount</label>
                  <input
                    name="depositAmount"
                    type="number"
                    value={form.depositAmount}
                    onChange={handleChange}
                    placeholder="0.00"
                  />
                </div>

                <div className="dc-field full">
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

           <div className="dc-section">
            <h3>Products</h3>
            <div className="dc-products-info">
              <p>
                {savedProducts.length > 0
                  ? `${savedProducts.length} saved product(s)`
                  : "No saved products yet"}
                {products.length > 0 && ` • ${products.length} draft row(s)`}
              </p>
            </div>

            {products.length === 0 && (
              <div className="dc-product-empty-state">
                <p>No products added yet</p>
                <button
                  type="button"
                  className="dc-btn-primary-modern"
                  onClick={addProductRow}
                >
                  <span className="dc-btn-icon">+</span>
                  Add Product
                </button>
              </div>
            )}

            {products.length > 0 && (
              <div>
                <ProductTable
                  prefix="dc"
                  pageType={pageType}
                  products={products}
                  allProducts={allProducts}
                  onUpdate={handleProductChange}
                  onRemove={removeProductRow}
                />
                <div className="dc-product-add-row">
                  <button
                    type="button"
                    className="dc-btn-primary-modern"
                    onClick={addProductRow}
                  >
                    <span className="dc-btn-icon">+</span>
                    Add Product
                  </button>
                </div>
              </div>
            )}

            {savedProducts.length > 0 && (
              <div className="dc-saved-product-list">
                <div className="dc-product-grid-header saved-header">
                  <div>Product</div>
                  <div>Type</div>
                  <div>Delivered Qty</div>
                  <div>Sr No</div>
                  <div>Action</div>
                </div>
                <div>
                  {savedProducts.map((item, index) => (
                    <div key={index} className="dc-saved-product-row">
                      <div>{item.name}</div>
                      <div>{item.type}</div>
                      <div>{item.deliveredQty}</div>
                      <div>{item.srNo}</div>
                      <div>
                        <button
                          onClick={() => handleDeleteProduct(index)}
                          style={{
                            background: "#ff4d4f",
                            border: "none",
                            color: "#fff",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            cursor: "pointer"
                          }}
                        >
                          
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="dc-actions">
            <button
              type="button"
              className="dc-btn-outline"
              onClick={handleReset}
            >
              Reset
            </button>
            <button
              type="button"
              className="dc-btn-primary"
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

export default DeliveredChallan;