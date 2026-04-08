import React from "react";
import Select from "react-select";
import { createPortal } from "react-dom";

function ProductTable({
  products,
  allProducts,
  pageType,
  prefix,
  onUpdate,
  onRemove,
}) {
  const isReceived = pageType === "RECEIVED";

  const buildClass = (className) => `${prefix}-${className}`;

  // Convert products to react-select format
  const productOptions = allProducts.map((product) => ({
    value: product.id,
    label: product.name,
  }));

  return (
    <div className={buildClass("product-list-card")}>
      <div className={buildClass("product-grid-header")}>
        <div>Product</div>
        <div>Type</div>
        <div>Delivered Qty</div>
        {isReceived && <div>Received Qty</div>}
        <div>Sr No</div>
        <div>Action</div>
      </div>
      <div className={buildClass("product-list-body")}>
        {products.map((item, index) => (
          <div key={item.id || index} className={buildClass("product-row")}>
            <div className={buildClass("product-field")} data-label="Product">
              <Select
                value={productOptions.find(option => option.value === item.goodsItemId) || null}
                onChange={(selectedOption) => onUpdate(index, "goodsItemId", selectedOption ? selectedOption.value : "")}
                options={productOptions}
                className="dc-product-select"
                classNamePrefix="dc-react-select"
                placeholder="Select Product"
                isClearable={false}
                isSearchable={true}
                noOptionsMessage={() => "No products found"}
                menuPortalTarget={document.body}
                menuShouldScrollIntoView={false}
              />
            </div>
            <div className={buildClass("product-field")} data-label="Type">
              <input
                type="text"
                name="type"
                value={item.type}
                onChange={(e) => onUpdate(index, "type", e.target.value)}
                className={buildClass("input")}
                placeholder="Product type"
              />
            </div>
            <div className={buildClass("product-field")} data-label="Delivered Qty">
              <input
                type="number"
                min="0"
                name="deliveredQty"
                value={item.deliveredQty}
                onChange={(e) => onUpdate(index, "deliveredQty", e.target.value)}
                className={buildClass("input")}
                placeholder="0"
                disabled={isReceived}
              />
            </div>
            {isReceived && (
              <div className={buildClass("product-field")} data-label="Received Qty">
                <input
                  type="number"
                  min="0"
                  name="receivedQty"
                  value={item.receivedQty}
                  onChange={(e) => onUpdate(index, "receivedQty", e.target.value)}
                  className={buildClass("input")}
                  placeholder="0"
                />
              </div>
            )}
            <div className={buildClass("product-field")} data-label="Sr No">
              <input
                type="text"
                name="srNo"
                value={item.srNo || ""}
                onChange={(e) => onUpdate(index, "srNo", e.target.value)}
                className={buildClass("input")}
                placeholder="Sr No (e.g., 1, A-1, #001)"
              />
            </div>
            <div className={`${buildClass("product-field")} ${buildClass("action-field")}`} data-label="Action">
              <button
                type="button"
                className={buildClass("delete-btn")}
                onClick={() => onRemove(index)}
                disabled={products.length === 1}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductTable;
