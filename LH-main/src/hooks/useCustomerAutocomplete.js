import { useEffect, useRef, useState } from "react";
import api from "../api/axiosInstance";

export const useCustomerAutocomplete = (initialValue = "") => {
  const [customerName, setCustomerName] = useState(initialValue);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    setCustomerName(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const searchTerm = customerName.trim().toLowerCase();

    if (!searchTerm) {
      setFilteredCustomers([]);
      setNoResults(false);
      setLoading(false);
      setShowDropdown(false);
      console.log("[customer autocomplete] input cleared");
      return;
    }

    setLoading(true);
    clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      try {
        const response = await api.get(
          `customers/search?page=0&size=20&name=${encodeURIComponent(customerName.trim())}`
        );

        let results = [];

        if (Array.isArray(response.data)) {
          results = response.data;
        } else if (Array.isArray(response.data?.content)) {
          results = response.data.content;
        } else if (Array.isArray(response.data?.data)) {
          results = response.data.data;
        } else if (Array.isArray(response.data?.data?.content)) {
          results = response.data.data.content;
        }

        const filtered = Array.isArray(results)
          ? results.filter((customer) => {
              const name = customer?.name?.toString().toLowerCase() || "";
              return name.includes(searchTerm);
            })
          : [];

        console.log(
          "[customer autocomplete] input:",
          customerName,
          "results:",
          results,
          "filtered:",
          filtered
        );

        setFilteredCustomers(filtered);
        setNoResults(filtered.length === 0);
        setShowDropdown(true);
      } catch (error) {
        console.error("[customer autocomplete] fetch error:", error);
        setFilteredCustomers([]);
        setNoResults(true);
        setShowDropdown(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [customerName]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectSuggestion = (customer) => {
    const name = customer?.name || "";
    setCustomerName(name);
    setShowDropdown(false);
    setFilteredCustomers([]);
    setNoResults(false);
    setActiveIndex(-1);
    console.log("[customer autocomplete] selected:", name);
    return name;
  };

  return {
    customerName,
    setCustomerName,
    filteredCustomers,
    loading,
    noResults,
    showDropdown,
    setShowDropdown,
    activeIndex,
    setActiveIndex,
    selectSuggestion,
    containerRef,
  };
};