import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import { FaFileAlt } from "react-icons/fa";
import {
  Card,
  CardHeader,
  InputField,
  SelectField,
  Button,
  FormGrid,
  FormRow,
  FormSection,
} from "../components/FormComponents";
 
const productsList = ["Product A", "Product B", "Product C", "Product D"];
 
function DeliveredChallan() {
  const navigate = useNavigate();
  const location = useLocation();
 
  const [form, setForm] = useState({
    challanNumber: "",
    customer: "",
    challanType: "Delivered Challan",
    date: new Date().toISOString().split("T")[0],
    siteLocation: "",
    vehicleNo: "",
    transporter: "",
    driverDetails: "",
    deliveryDetails: "",
    poNo: "",
    depositType: "Deposit",
    depositAmount: "",
    depositNarration: "",
    products: [],
  });
 
  /* RECEIVE PRODUCTS FROM INSERT PRODUCT PAGE */
  useEffect(() => {
    if (location.state?.products) {
      const mapped = location.state.products.map((p) => ({
        name: p.product,
        qty:
          form.challanType?.includes("Delivered") || !form.challanType
            ? Number(p.delivered)
            : Number(p.received),
      }));
 
      setForm((prev) => ({
        ...prev,
        products: mapped,
      }));
    }
  }, [location.state, form.challanType]);
 
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
 
  async function handleSubmit(e) {
    e.preventDefault();
 
    if (
      !form.challanNumber ||
      !form.customer ||
      !form.siteLocation ||
      !form.vehicleNo ||
      !form.transporter ||
      !form.challanType
    ) {
      toast.error("Please fill all required fields.");
      return;
    }
 
    const parts = form.driverDetails.trim().split(" ");
    const driverName = parts[0] || "";
    const driverNumber = parts.find((p) => /^[0-9]{10}$/.test(p)) || "";
 
    if (!driverName || !driverNumber) {
      toast.error("Enter driver name and 10-digit mobile number.");
      return;
    }
 
    const payload = {
      customerName: form.customer,
      siteLocation: form.siteLocation,
      vehicleNumber: form.vehicleNo,
      deliveredChallanNo: "",
      driverName,
      driverNumber,
      transporter: form.transporter,
      lrNumber: "",
      challanNumber: form.challanNumber,
      challanType: form.challanType.includes("Delivered")
        ? "DELIVERED"
        : "RECEIVED",
      date: form.date,
      purchaseOrderNo: form.poNo,
      returnedAmount:
        form.depositType === "Returned" ? Number(form.depositAmount) : 0,
      depositeNarration: form.depositNarration,
      deliveryDetails: form.deliveryDetails,
 
      items: form.products
        .filter((p) => p.qty > 0)
        .map((p, idx) => ({
          productId: idx + 1,
          productName: p.name,
          qty: p.qty,
        })),
    };
 
    try {
      const response = await fetch(
        "http://localhost:8080/api/v1/challans/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
 
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save challan");
      }
 
      await response.json();
      toast.success("Challan created successfully!");
      handleReset();
    } catch (err) {
      toast.error("Error: " + err.message);
    }
  }
 
  function handleReset() {
    setForm({
      challanNumber: "",
      customer: "",
      challanType: "Delivered Challan",
      date: new Date().toISOString().split("T")[0],
      siteLocation: "",
      vehicleNo: "",
      transporter: "",
      driverDetails: "",
      deliveryDetails: "",
      poNo: "",
      depositType: "Deposit",
      depositAmount: "",
      depositNarration: "",
      products: [],
    });
  }
 
  return (
    <div style={{ padding: "1.5rem", minHeight: "calc(100vh - 72px)" }}>
      <ToastContainer position="top-right" autoClose={3000} />
 
      <Card>
        <CardHeader
          icon={FaFileAlt}
          title="Delivered Challan Entry"
          subtitle="Create and track delivered challan documents"
        />
 
        <form onSubmit={handleSubmit}>
          <div className="form-content">
            {/* ================= BASIC INFO ================= */}
            <FormSection title="Challan Details">
              <FormRow>
                <InputField
                  label="Challan Number"
                  name="challanNumber"
                  value={form.challanNumber}
                  onChange={handleChange}
                  placeholder="Enter challan number"
                  required
                />
 
                <InputField
                  label="Customer Name"
                  name="customer"
                  value={form.customer}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                />
              </FormRow>
 
              <FormRow>
                <InputField
                  label="Date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </FormRow>
            </FormSection>
 
            {/* ================= LOCATION & TRANSPORT ================= */}
            <FormSection title="Location & Transport">
              <InputField
                label="Site Location"
                name="siteLocation"
                value={form.siteLocation}
                onChange={handleChange}
                placeholder="Enter site location"
                required
              />
 
              <FormRow>
                <InputField
                  label="Vehicle Number"
                  name="vehicleNo"
                  value={form.vehicleNo}
                  onChange={handleChange}
                  placeholder="Enter vehicle number"
                  required
                />
 
                <InputField
                  label="Transporter"
                  name="transporter"
                  value={form.transporter}
                  onChange={handleChange}
                  placeholder="Enter transporter details"
                  required
                />
              </FormRow>
 
              <InputField
                label="Driver Details"
                name="driverDetails"
                value={form.driverDetails}
                onChange={handleChange}
                placeholder="Name Mobile (e.g., John 9876543210)"
              />
            </FormSection>
 
            {/* ================= DELIVERY INFO ================= */}
            <FormSection title="Delivery Information">
              <InputField
                label="Delivery Details"
                name="deliveryDetails"
                value={form.deliveryDetails}
                onChange={handleChange}
                placeholder="Enter delivery details"
              />
 
              <InputField
                label="PO No."
                name="poNo"
                value={form.poNo}
                onChange={handleChange}
                placeholder="Enter PO number"
              />
            </FormSection>
 
            {/* ================= DEPOSIT INFO ================= */}
            <FormSection title="Deposit Information">
              <FormRow>
                <SelectField
                  label="Deposit Type"
                  name="depositType"
                  value={form.depositType}
                  onChange={handleChange}
                  options={[
                    { value: "Deposit", label: "Deposit" },
                    { value: "Returned", label: "Returned" },
                  ]}
                />
 
                <InputField
                  label="Deposit Amount"
                  name="depositAmount"
                  type="number"
                  value={form.depositAmount}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </FormRow>
 
              <InputField
                label="Deposit Narration"
                name="depositNarration"
                value={form.depositNarration}
                onChange={handleChange}
                placeholder="Enter narration"
              />
            </FormSection>
 
            {/* ================= PRODUCTS ================= */}
            <FormSection title="Products">
              <div style={{ marginBottom: "1rem" }}>
                <p
                  style={{
                    fontSize: "0.95rem",
                    color: "var(--color-secondary)",
                    marginBottom: "0.75rem",
                  }}
                >
                  {form.products.length > 0
                    ? `${form.products.length} product(s) added`
                    : "No products added yet"}
                </p>
              </div>
 
              <Button
                variant="outline"
                onClick={() => navigate("insert-product")}
              >
                + Add Products
              </Button>
            </FormSection>
          </div>
 
          {/* ================= FORM ACTIONS ================= */}
          <div className="form-actions">
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
            <Button variant="primary" type="submit">
              Save Challan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
 
export default DeliveredChallan;
 
 