import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { FaTrash, FaEdit, FaFilePdf, FaBox } from "react-icons/fa";
import { TokenManager } from "../utils/tokenManager";
import "../style/ViewCustomer.css";

function ViewCustomer() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const navigate = useNavigate();

  const pageSize = 9;
  const BASE_URL = "https://ledgerhisabapi.zerlak.com/api/v1/customers";

  // ================= FETCH CUSTOMER =================
  const fetchCustomers = useCallback(async () => {
    setLoading(true);

    try {
      const token = TokenManager.getToken();
      if (!token) {
        toast.error("Authentication token not found. Please login again.");
        return;
      }

      const response = await fetch(
        `${BASE_URL}/search?page=${currentPage}&size=${pageSize}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const customersData = data.content || data.data || data.customers || [];

      // Normalize customer data to ensure consistent field names
      const normalizedCustomers = customersData.map(customer => ({
        id: customer.id || customer.customerId || customer._id,
        name: customer.name || customer.customerName || customer.fullName,
        contactNumber: customer.contactNumber || customer.mobileNumber || customer.phone || customer.mobile,
        email: customer.email || customer.emailAddress,
        address: customer.address || customer.customerAddress || customer.location,
        ...customer // Keep all other fields
      }));

      setCustomers(normalizedCustomers);
      setTotalPages(data.totalPages || data.total_pages || 0);

    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error(`Error fetching customers: ${error.message}`);
      setCustomers([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchCustomers();
  }, [currentPage, refreshTrigger, fetchCustomers]);

  // Refresh customer list when component comes back into focus
  useEffect(() => {
    const handleFocus = () => {
      fetchCustomers();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchCustomers]);

  // Function to refresh customer list
  const refreshCustomers = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // ================= HANDLE CUSTOMER CLICK =================
  const handleCustomerClick = (customer) => {
    navigate("/dashboard/passbook", {
      state: {
        customerId: customer.id || customer.customerId,
        customerName: customer.name
      }
    });
  };

  // ================= SEARCH =================
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  // ================= DOWNLOAD PASSBOOK =================
  // const downloadPassbook = (customerId) => {
  //   window.open(
  //     `https://ledgerhisabapi.zerlak.com/api/v1//customers/${customerId}/passbook.pdf`,
  //     // "_blank"
  //   );
  //   toast.success("Passbook download started");
  // };
   const downloadPassbook = async (customerId) => {
  try {
    const token = TokenManager.getToken();
    if (!token) {
      toast.error("Authentication token not found. Please login again.");
      return;
    }

    const response = await fetch(
      `${BASE_URL}/${customerId}/passbook.pdf`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `passbook-${customerId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    toast.success("Passbook downloaded successfully");

  } catch (err) {
    console.error("Error downloading passbook:", err);
    toast.error(`Error downloading passbook: ${err.message}`);
  }
};
  // ================= VIEW GOODS =================
  const viewGoods = (customerId) => {
    navigate(`/dashboard/customers/goods/${customerId}`);
  };

  // ================= EDIT =================
 
  const editCustomer = (customerId) => {
  navigate(`/dashboard/customers/create/${customerId}`);
};

  // ================= DELETE =================
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;

    try {
      const token = TokenManager.getToken();
      if (!token) {
        toast.error("Authentication token not found. Please login again.");
        return;
      }

      const response = await fetch(`${BASE_URL}/deleteById/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      toast.success("Customer deleted successfully");
      refreshCustomers();

    } catch (error) {
      console.error("Error deleting customer:", error);
      toast.error(`Delete failed: ${error.message}`);
    }
  };

  return (
    <div className="viewcustomer-container">

      <div className="page-header">
        <h2>View Customers</h2>
        <Link to="/dashboard/customers/create" className="btn-primary">
          + Add Customer
        </Link>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search customer..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      <div className="table-container">
        {loading ? (
          <p className="loading">Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>Address</th>
                <th>Passbook</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    No Customers Found
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id || customer.customerId || Math.random()}>
                    <td
                      className="customer-name-clickable"
                      onClick={() => handleCustomerClick(customer)}
                    >
                      {customer.name || "N/A"}
                    </td>
                    <td>{customer.contactNumber || customer.mobileNumber || "N/A"}</td>
                    <td>{customer.email || "N/A"}</td>
                    <td>{customer.address || "N/A"}</td>

                    <td>
                      <button
                        className="btn-passbook"
                        onClick={() => downloadPassbook(customer.id || customer.customerId)}
                        disabled={!customer.id && !customer.customerId}
                      >
                        <FaFilePdf /> PDF
                      </button>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-goods"
                          onClick={() => viewGoods(customer.id || customer.customerId)}
                          disabled={!customer.id && !customer.customerId}
                        >
                          <FaBox />
                        </button>

                        <button
                          className="btn-edit"
                          onClick={() => editCustomer(customer.id || customer.customerId)}
                          disabled={!customer.id && !customer.customerId}
                        >
                          <FaEdit />
                        </button>

                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(customer.id || customer.customerId)}
                          disabled={!customer.id && !customer.customerId}
                        >
                          <FaTrash />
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

      <div className="pagination">
        <button
          disabled={currentPage === 0}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          Previous
        </button>

        {[...Array(totalPages).keys()].map((page) => (
          <button
            key={page}
            className={currentPage === page ? "active-page" : ""}
            onClick={() => setCurrentPage(page)}
          >
            {page + 1}
          </button>
        ))}

        <button
          disabled={currentPage === totalPages - 1}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          Next
        </button>
      </div>

    </div>
  );
}

export default ViewCustomer;