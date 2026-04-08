import React, { useState, useEffect } from "react";
import { getAllGoods } from "../api/goodsApi";
import "../style/ProductSelectionModal.css";

const ProductSelectionModal = ({ isOpen, onClose, onAddProducts }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen]);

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

  const handleQuantityChange = (productId, quantity) => {
    setSelectedProducts((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        quantity: parseInt(quantity) || 0,
      },
    }));
  };

  const handleAddProduct = (product) => {
    const quantity = selectedProducts[product.id]?.quantity || 1;
    if (quantity <= 0) return;

    const productToAdd = {
      name: product.name,
      qty: quantity,
    };

    onAddProducts([productToAdd]);
    setSelectedProducts((prev) => ({
      ...prev,
      [product.id]: { quantity: 0 },
    }));
  };

  const handleAddSelected = () => {
    const productsToAdd = Object.entries(selectedProducts)
      .filter(([_, data]) => data.quantity > 0)
      .map(([productId, data]) => {
        const product = products.find((p) => p.id === parseInt(productId));
        return {
          name: product?.name || "",
          qty: data.quantity,
        };
      })
      .filter((p) => p.name && p.qty > 0);

    if (productsToAdd.length > 0) {
      onAddProducts(productsToAdd);
      setSelectedProducts({});
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedProducts({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="ps-modal-overlay">
      <div className="ps-modal-container">
        <div className="ps-modal-header">
          <h3 className="ps-modal-title">Select Products</h3>
          <button className="ps-modal-close-btn" onClick={handleClose}>
            ×
          </button>
        </div>

        <div className="ps-modal-body">
          {loading ? (
            <div className="ps-loading">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="ps-no-products">No products available</div>
          ) : (
            <div className="ps-products-list">
              {products.map((product) => (
                <div key={product.id} className="ps-product-item">
                  <div className="ps-product-info">
                    <span className="ps-product-name">{product.name}</span>
                  </div>

                  <div className="ps-product-controls">
                    <input
                      type="number"
                      min="0"
                      placeholder="Qty"
                      className="ps-quantity-input"
                      value={selectedProducts[product.id]?.quantity || ""}
                      onChange={(e) =>
                        handleQuantityChange(product.id, e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="ps-add-btn"
                      onClick={() => handleAddProduct(product)}
                      disabled={
                        !selectedProducts[product.id]?.quantity ||
                        selectedProducts[product.id]?.quantity <= 0
                      }
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ps-modal-footer">
          <button
            type="button"
            className="ps-btn-secondary"
            onClick={handleClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="ps-btn-primary"
            onClick={handleAddSelected}
            disabled={
              !Object.values(selectedProducts).some((data) => data.quantity > 0)
            }
          >
            Add Selected Products
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductSelectionModal;