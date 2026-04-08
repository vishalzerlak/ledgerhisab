import React, { useEffect, useState, useRef } from "react";
import api from "../api/axiosInstance";
 import "../style/passbook.css";


const CustomerSearch = ({ onSelectCustomer }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [customers, setCustomers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const dropdownRef = useRef(null);

  // 🔥 Position dropdown
  useEffect(() => {
    if (dropdownRef.current && showDropdown) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setDropdownStyle({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  }, [showDropdown]);

  // 🔥 Call API
  const searchCustomers = async (name) => {
    if (!name) {
      setCustomers([]);
      setShowDropdown(false);
      return;
    }

    try {
      const response = await api.get(
        "/customers/searchCustomers",
        {
          params: { name: name }
        }
      );

      setCustomers(response.data || []);
      setShowDropdown(response.data && response.data.length > 0);
    } catch (error) {
      console.error("Search error:", error);
      setShowDropdown(false);
    }
  };

  // 🔥 Debounce (500ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      searchCustomers(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // 🔥 Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (customer) => {
    setSearchTerm(customer.name);
    setCustomers([]);
    setShowDropdown(false);
    onSelectCustomer(customer); // send full object to Passbook
  };

  return (
    <div className="customer-search" ref={dropdownRef}>
      <input
        type="text"
        placeholder="Search customer"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          onSelectCustomer(null);
        }}
        className="customer-input"
      />

      {showDropdown && (
        <div className="dropdown" style={dropdownStyle}>
          {customers.map((customer) => (
            <div
              key={customer.id}
              className="dropdown-item"
              onClick={() => handleSelect(customer)}
            >
              <div className="customer-name">{customer.name}</div>
              <div className="customer-contact">
                {customer.contactNumber}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerSearch;
