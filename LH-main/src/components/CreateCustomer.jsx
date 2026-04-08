import React, { useEffect, useState } from "react";
import "../style/CreateCustomer.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useParams, useNavigate } from "react-router-dom";
import { TokenManager } from "../utils/tokenManager";
import axios from "axios";

/* ✅ Added numeric IDs */
const productsList = [
  { id: 1, name: "Big Floron" },
  { id: 2, name: "Big Regular" },
  { id: 3, name: "Small Floron" },
  { id: 4, name: "Small Regular" },
];

function CreateCustomer() {
  const { id } = useParams();
  const navigate = useNavigate();
 const isEditMode = !!id;
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
    balance: "",
    reminder: "None",
    products: productsList.map((p) => ({
      id: p.id,
      name: p.name,
      action: "Del",
      qty: 0,
    })),
  });

  const [errors, setErrors] = useState({});
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [additionalEmail, setAdditionalEmail] = useState("");
  const [goods, setGoods] = useState([]);
  const [goodsLoading, setGoodsLoading] = useState(false);
  const [goodsError, setGoodsError] = useState("");

  useEffect(() => {
    const fetchGoods = async () => {
      setGoodsLoading(true);
      setGoodsError("");

      try {
        const token = TokenManager.getToken() || localStorage.getItem("token");
        if (!token) {
          throw new Error("No token found for goods request");
        }

        const response = await fetch(
          "https://ledgerhisabapi.zerlak.com/api/v1/goods/getAllGoods",
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const goodsData = response.data?.content || response.data || [];
        const normalizedGoods = Array.isArray(goodsData) ? goodsData : [];
        setGoods(normalizedGoods);

        if (normalizedGoods.length > 0) {
          setForm((prev) => ({
            ...prev,
            products: normalizedGoods.slice(0, 4).map((item) => ({
              id: item.id || item.goodsItemId || item.goodsId || 0,
              name: item.name || item.productName || "",
              action: "Del",
              qty: 0,
            })),
          }));
        }
      } catch (error) {
        setGoodsError(
          error.response?.data?.message || error.message ||
            "Failed to load goods"
        );
      } finally {
        setGoodsLoading(false);
      }
    };

    fetchGoods();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleProductChange = (index, field, value) => {
    const newProducts = [...form.products];
    const updatedProduct = { ...newProducts[index] };

    if (field === "id") {
      const selectedGood = goods.find(
        (good) => String(good.id || good.goodsItemId || good.goodsId) === String(value)
      );
      updatedProduct.id = Number(value);
      updatedProduct.name = selectedGood?.name || selectedGood?.productName || updatedProduct.name;
    } else {
      updatedProduct[field] = value;
    }

    newProducts[index] = updatedProduct;
    setForm({ ...form, products: newProducts });
  };

  const validate = () => {
    let temp = {};
    temp.name = form.name ? "" : "Required";
    temp.mobile = form.mobile ? "" : "Required";
    temp.email = /^\S+@\S+\.\S+$/.test(form.email)
      ? ""
      : "Valid email required";
    temp.address = form.address ? "" : "Required";

    setErrors(temp);
    return Object.values(temp).every((x) => x === "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.warning("Please fill required fields correctly");
      return;
    }

    try {
      const token = TokenManager.getToken();
      if (!token) {
        toast.error("Authentication token not found. Please login again.");
        return;
      }

      const payload = {
        name: form.name.trim(),
        contactNumber: form.mobile.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        openingBalance: Number(form.balance) || 0,
        productPreferences: form.products
          .filter(p => p.id && p.name) // Only include products with valid IDs
          .map((p) => ({
            goodsItemId: p.id,
            name: p.name,
            action: p.action,
            quantity: p.qty || 0,
          })),
      };

      // Validate payload before sending
      if (!payload.name || !payload.contactNumber || !payload.email || !payload.address) {
        throw new Error("Required fields are missing. Please fill all required fields.");
      }

      console.log("API Request Payload:", payload);

      const url = isEditMode
        ? `https://ledgerhisabapi.zerlak.com/api/v1/customers/update/${id}`
        : "https://ledgerhisabapi.zerlak.com/api/v1/customers/save";

      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error("API Error Response:", responseData);
        const errorMessage = responseData?.message || responseData?.error || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      console.log("API Success Response:", responseData);
      toast.success(isEditMode ? "Customer updated successfully" : "Customer created successfully");

      // Redirect to View Customers page
      navigate("/dashboard/customers/view");

    } catch (err) {
      console.error("Network/API Error:", err);
      const errorMessage = err.message || "An unexpected error occurred";
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleReset = () => {
    setForm({
      name: "",
      mobile: "",
      email: "",
      address: "",
      balance: "",
      reminder: "None",
      products: productsList.map((p) => ({
        id: p.id,
        name: p.name,
        action: "Del",
        qty: 0,
      })),
    });
    setAdditionalEmail("");
    setErrors({});
  };
  useEffect(() => {
  if (id) {
    fetchCustomerById(id);
  }
}, [id]);

// const fetchCustomerById = async (id) => {
//    try {
//   //   const res = await fetch(`https://ledgerhisabapi.zerlak.com/api/v1//customers/${id}`, {
//   //     headers: {
//   //       Authorization: `Bearer ${localStorage.getItem("token")}`,
//   //     },
//   //   });
//  const res = await fetch(`https://ledgerhisabapi.zerlak.com/api/v1//customers/getById/${id}`, {
//   headers: {
//     "Content-Type": "application/json",   // ✅ ADD THIS
//     Authorization: `Bearer ${localStorage.getItem("token")}`,
//   },
// });
//     const data = await res.json();

//     setForm({
//       name: data.name || "",
//       mobile: data.contactNumber || "",
//       email: data.email || "",
//       address: data.address || "",
//       balance: data.deposite || "",
//       reminder: data.reminder || "None",
//       products: productsList.map((p) => {
//         const existingItem = data.items?.find(
//           (item) => item.goodsItemId === p.id
//         );

//         return {
//           id: p.id,
//           name: p.name,
//           action:
//             existingItem?.deliveredQty > 0 ? "Del" : "Rec",
//           qty:
//             existingItem?.deliveredQty ||
//             existingItem?.receivedQty ||
//             0,
//         };
//       }),
//     });
//   } catch (err) {
//     toast.error("Failed to fetch customer");
//   }
// };




const fetchCustomerById = async (id) => {
  try {
    const token = TokenManager.getToken();
    if (!token) {
      toast.error("Authentication token not found. Please login again.");
      return;
    }

    const res = await fetch(
      `https://ledgerhisabapi.zerlak.com/api/v1/customers/getById/${id}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error("Fetch customer error:", errorData);
      throw new Error(errorData?.message || `HTTP ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    console.log("Fetched customer data:", data);

    setForm({
      name: data.customerName || data.name || "",
      mobile: data.mobileNumber || data.contactNumber || "",
      email: data.email || "",
      address: data.address || "",
      balance: data.openingBalance || data.deposite || "",
      reminder: data.reminder || "None",
      products: (data.productPreferences || data.items || []).map((item) => ({
        id: item.goodsItemId || item.id || 0,
        name: item.name || "",
        action: item.action || "Del",
        qty: item.quantity || item.deliveredQty || item.receivedQty || 0,
      })),
    });
  } catch (err) {
    console.error("Error fetching customer:", err);
    toast.error(`Failed to fetch customer: ${err.message}`);
  }
};

  return (
    <div className="createcustomer-container">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* <h2 className="page-title">Create Customer</h2> */}
      <h2 className="page-title">
  {isEditMode ? "Edit Customer" : "Create Customer"}
</h2>

      <div className="form-card">
        <form onSubmit={handleSubmit}>

          {/* ================= CUSTOMER INFORMATION ================= */}
          <div className="section">
            <h3 className="section-title">Customer Information</h3>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Customer Name <span className="required">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Enter customer name"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="mobile" className="form-label">
                  Mobile Number <span className="required">*</span>
                </label>
                <input
                  id="mobile"
                  type="tel"
                  name="mobile"
                  className="form-input"
                  placeholder="Enter mobile number"
                  value={form.mobile}
                  onChange={handleChange}
                />
                {errors.mobile && <span className="error-message">{errors.mobile}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="address" className="form-label">
                  Address <span className="required">*</span>
                </label>
                <input
                  id="address"
                  type="text"
                  name="address"
                  className="form-input"
                  placeholder="Enter complete address"
                  value={form.address}
                  onChange={handleChange}
                />
                {errors.address && <span className="error-message">{errors.address}</span>}
              </div>
            </div>
          </div>

          {/* ================= EMAIL ACTIONS ================= */}
          <div className="section">
            <div className="button-row">
              <button type="button" className="email-btn-outline" onClick={() => setShowEmailInput(!showEmailInput)}>
                {showEmailInput ? "Hide Email" : "Add another email"}
              </button>
            </div>
            
            {showEmailInput && (
              <div className="form-grid" style={{ marginTop: "16px" }}>
                <div className="form-group">
                  <label htmlFor="additionalEmail" className="form-label">
                    Additional Email <span className="required">*</span>
                  </label>
                  <input
                    id="additionalEmail"
                    type="email"
                    name="additionalEmail"
                    className="form-input"
                    placeholder="Enter additional email address"
                    value={additionalEmail}
                    onChange={(e) => setAdditionalEmail(e.target.value)}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
              </div>
            )}
          </div>

          {/* ================= FINANCIAL INFORMATION ================= */}
          <div className="section">
            <h3 className="section-title">Financial Information</h3>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="balance" className="form-label">
                  Opening Balance
                </label>
                <input
                  id="balance"
                  type="number"
                  name="balance"
                  className="form-input"
                  placeholder="0.00"
                  value={form.balance}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reminder" className="form-label">
                  Reminder Settings
                </label>
                <select
                  id="reminder"
                  name="reminder"
                  className="form-select"
                  value={form.reminder}
                  onChange={handleChange}
                >
                  <option value="None">No Reminder</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
            </div>
          </div>

          {/* ================= PRODUCT PREFERENCE ================= */}
          <div className="section">
            <h3 className="section-title">Product Preference</h3>
            {goodsLoading && <p className="loading-text">Loading products...</p>}
            {goodsError && <p className="error-message">{goodsError}</p>}

            <div className="table-card">
              <table className="product-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Action Type</th>
                    <th>Default Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {form.products.map((prod, idx) => (
                    <tr key={idx}>
                      <td className="product-name">
                        <select
                          className="form-select"
                          value={prod.id}
                          onChange={(e) =>
                            handleProductChange(idx, "id", e.target.value)
                          }
                        >
                          <option value="">Select product</option>
                          {goods.length > 0
                            ? goods.map((good) => {
                                const productId =
                                  good.id || good.goodsItemId || good.goodsId;
                                const productName =
                                  good.name || good.productName || "Unnamed";
                                return (
                                  <option key={productId || productName} value={productId}>
                                    {productName}
                                  </option>
                                );
                              })
                            : productsList.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                        </select>
                      </td>
                      <td>
                        <select
                          className="form-select"
                          value={prod.action}
                          onChange={(e) =>
                            handleProductChange(idx, "action", e.target.value)
                          }
                        >
                          <option value="Del">Delivered</option>
                          <option value="Rec">Received</option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="form-input quantity-input"
                          placeholder="0"
                          value={prod.qty}
                          onChange={(e) =>
                            handleProductChange(
                              idx,
                              "qty",
                              Number(e.target.value)
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================= BUTTONS ================= */}
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              <span className="btn-icon">↺</span>
              Reset Form
            </button>
            <button type="submit" className="btn btn-primary">
              <span className="btn-icon">✓</span>
              {isEditMode ? "Update Customer" : "Create Customer"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateCustomer;