import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllGoods,
  saveGoods,
  updateGoods,
  deleteGoods,
} from "../api/goodsApi";
import "../style/goods.css";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Goods = () => {
  const [goodsName, setGoodsName] = useState("");
  const [goodsList, setGoodsList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchGoods();
  }, []);

  const fetchGoods = async () => {
    try {
      setLoading(true);
      const res = await getAllGoods();

      const goodsData = res.data?.content || res.data || [];
      setGoodsList(Array.isArray(goodsData) ? goodsData : []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load goods");
      setGoodsList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const name = goodsName.trim();

    if (!name) {
      toast.warning("Goods name is required");
      return;
    }

    try {
      if (editId) {
        await updateGoods(editId, { name });
        toast.success("Goods updated successfully");
      } else {
        await saveGoods({ name });
        toast.success("Goods saved successfully");
      }

      resetForm();
      fetchGoods();
    } catch (error) {
      handleError(error);
    }
  };

  const handleEdit = (item) => {
    setGoodsName(item.name);
    setEditId(item.id);
  };

  const handleDelete = async (id) => {
    // if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      await deleteGoods(id);
      toast.success("Goods deleted successfully");
      fetchGoods();
    } catch (error) {
      handleError(error);
    }
  };

  const resetForm = () => {
    setGoodsName("");
    setEditId(null);
  };

  const handleError = (error) => {
    if (error.response?.status === 401) {
      toast.error("Unauthorized - Please login again");
    } else if (error.response?.status === 403) {
      toast.error("Access denied");
    } else if (error.response?.status === 404) {
      toast.warning("Item already exists");
    } else if (error.response?.status === 400) {
      toast.warning(error.response.data?.message || "Bad request");
    } else {
      toast.error("Something went wrong");
    }
  };

  const filteredGoods = goodsList.filter(
    (item) =>
      item.name &&
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="goods-wrapper">

      <h2 className="page-title">
        Inventory / Goods
      </h2>

      {/* ===== FILTER CARD ===== */}
      <div className="card">
        <div className="form-row">

          <div className="input-group">
            <label>Search Goods</label>
            <input
              type="text"
              placeholder="Search goods by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Goods Name</label>
            <input
              type="text"
              placeholder="Enter goods name"
              value={goodsName}
              onChange={(e) => setGoodsName(e.target.value)}
            />
          </div>

          <div className="button-group">
            <button className="btn-secondary" onClick={resetForm}>
              Reset
            </button>

            <button className="btn-primary" onClick={handleSave}>
              {editId ? "Update" : "Save"}
            </button>
          </div>

        </div>
      </div>

      {/* ===== TABLE CARD ===== */}
      <div className="table-card">

        {loading ? (
          <p className="loading">Loading goods...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {!filteredGoods || filteredGoods.length === 0 ? (
                <tr>
                  <td colSpan="2" className="no-data">
                    No goods found
                  </td>
                </tr>
              ) : (
                filteredGoods.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>

                    <td>
                      <div className="actions">

                        <button
                          className="icon-btn edit"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="icon-btn delete"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        )}

      </div>

      {/* Toast Notification */}
      <ToastContainer position="top-right" autoClose={3000} />

    </div>
  );
};

export default Goods;