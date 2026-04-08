import React, { useState, useEffect } from "react";
import { getAllGoods } from "../api/goodsApi";
import "../style/InsertProductSection.css";

const InsertProductSection = ({ onBack, onDone, isReceivedPage = false }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([
    {
      id: 1,
      product: "",
      type: "",
      deliveredQty: "",
      receivedQty: "",
      srNo: 1,
    },
  ]);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    // Scroll into view when component mounts
    const element = document.querySelector('.ips-container');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await getAllGoods();
      const productsData = response.data?.content || response.data || [];
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const addNewRow = () => {
    const newSrNo = rows.length + 1;
    const newRow = {
      id: Date.now(),
      product: "",
      type: "",
      deliveredQty: "",
      receivedQty: "",
      srNo: newSrNo,
    };
    setRows([...rows, newRow]);
  };

  const removeRow = (id) => {
    if (rows.length > 1) {
      const updatedRows = rows.filter((row) => row.id !== id);
      const reNumberedRows = updatedRows.map((row, index) => ({
        ...row,
        srNo: index + 1,
      }));
      setRows(reNumberedRows);
    }
  };

  const updateRow = (id, field, value) => {
    const updatedRows = rows.map((row) => {
      if (row.id === id) {
        let updatedRow = { ...row, [field]: value };

        if (field === "product" && value) {
          const selectedProduct = products.find((p) => p.id === parseInt(value));
          if (selectedProduct) {
            updatedRow.type = selectedProduct.type || selectedProduct.name || "";
          }
        }

        return updatedRow;
      }
      return row;
    });
    setRows(updatedRows);
  };

  const handleDone = () => {
    const validRows = rows.filter((row) => row.product);

    const productsData = validRows.map((row) => ({
      product: row.product,
      type: row.type,
      deliveredQty: Number(row.deliveredQty) || 0,
      receivedQty: Number(row.receivedQty) || 0,
    }));

    onDone(productsData);
  };

  return (
    <div className="ips-container">
      <div className="ips-card">
        <div className="ips-header">
          <div className="ips-header-content">
            <h2 className="ips-title">Insert Product</h2>
            <p className="ips-subtitle">Add products for challan entry</p>
          </div>
          <div className="ips-actions">
            <button
              type="button"
              className="ips-btn-secondary"
              onClick={onBack}
            >
              Back
            </button>
            <button
              type="button"
              className="ips-btn-primary"
              onClick={handleDone}
            >
              Done
            </button>
          </div>
        </div>

        <div className="ips-content">
          <div className="ips-row-header">
            <div>
              <strong>{rows.length}</strong> product(s) added
            </div>
            <button
              type="button"
              className="ips-add-product-btn"
              onClick={addNewRow}
            >
              + Add Product
            </button>
          </div>

          <div className="ips-product-list">
            <div className="ips-product-grid-header">
              <div>Product</div>
              <div>Type</div>
              <div>Delivered Qty</div>
              {isReceivedPage && <div>Received Qty</div>}
              <div>Sr No</div>
              <div>Action</div>
            </div>

            <div className="ips-product-list-body">
              {rows.map((row) => (
                <div key={row.id} className="ips-product-row">
                  <div className="ips-product-field ips-col-product">
                    <label className="ips-label">Product</label>
                    <select
                      value={row.product}
                      onChange={(e) => updateRow(row.id, "product", e.target.value)}
                      className="ips-select"
                    >
                      <option value="">Select Product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="ips-product-field ips-col-type">
                    <label className="ips-label">Type</label>
                    <input
                      type="text"
                      value={row.type}
                      onChange={(e) => updateRow(row.id, "type", e.target.value)}
                      placeholder="Product type"
                      className="ips-input"
                      readOnly
                    />
                  </div>

                  <div className="ips-product-field ips-col-delivered">
                    <label className="ips-label">Delivered Qty</label>
                    <input
                      type="number"
                      min="0"
                      value={row.deliveredQty}
                      onChange={(e) => updateRow(row.id, "deliveredQty", e.target.value)}
                      placeholder="0"
                      className="ips-input"
                      readOnly={isReceivedPage}
                      disabled={isReceivedPage}
                    />
                  </div>

                  {isReceivedPage && (
                    <div className="ips-product-field ips-col-received">
                      <label className="ips-label">Received Qty</label>
                      <input
                        type="number"
                        min="0"
                        value={row.receivedQty}
                        onChange={(e) => updateRow(row.id, "receivedQty", e.target.value)}
                        placeholder="0"
                        className="ips-input"
                      />
                    </div>
                  )}

                  <div className="ips-product-field ips-col-sr">
                    <label className="ips-label">Sr No</label>
                    <div className="ips-sr-value">{row.srNo}</div>
                  </div>

                  <div className="ips-product-field ips-col-action">
                    <label className="ips-label">Action</label>
                    <button
                      type="button"
                      className="ips-delete-btn"
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length === 1}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsertProductSection;