import React, { useState, useEffect, useRef } from "react";
import { FaUser, FaCog, FaChevronDown, FaSignOutAlt, FaUserPlus, FaUsers, FaSearch, FaTimes, FaBars } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { TokenManager } from "../utils/tokenManager";
import "../style/Header.css";

const Header = ({ onMobileToggle, mobileOpen }) => {
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const headerRef = useRef(null);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      TokenManager.clearToken();
      navigate("/login");
    }
  };

  const toggleMobileSearch = () => {
    setShowMobileSearch(!showMobileSearch);
  };

  const closeDropdowns = () => {
    setShowProfileMenu(false);
    setShowMobileSearch(false);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeDropdowns();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="professional-header" ref={headerRef}>
      {/* Mobile Sidebar Toggle - Left side */}
      <div className="mobile-sidebar-toggle">
        <button 
          className="sidebar-toggle-btn" 
          onClick={onMobileToggle}
          aria-label="Toggle sidebar"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Header Left - Empty on desktop, hidden on mobile */}
      <div className="header-left">
        {/* Empty as requested */}
      </div>

      {/* Header Center - Search */}
      <div className="header-center">
        {/* Desktop Search Input */}
        <div className="search-container desktop-search">
          <input
            type="text"
            placeholder="Search inventory, customers, challans..."
            className="search-input"
          />
        </div>
      </div>

      {/* Admin User Section - Right */}
      <div className="header-right">
        {/* Mobile Search Icon - Moved to right */}
        <div className="mobile-search-icon">
          <button className="mobile-search-btn" onClick={toggleMobileSearch}>
            <FaSearch />
          </button>
        </div>
        
        <div className="user-profile">
          <div 
            className="user-avatar" 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <FaUser />
            <span className="user-name">Admin User</span>
            <FaChevronDown className={`arrow ${showProfileMenu ? 'rotate' : ''}`} />
          </div>
          
          {showProfileMenu && (
            <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
              <div onClick={() => { navigate("/dashboard/profile"); setShowProfileMenu(false); }} className="dropdown-item">
                <FaUser /> My Profile
              </div>
              <div onClick={() => { navigate("/dashboard/create-user"); setShowProfileMenu(false); }} className="dropdown-item">
                <FaUserPlus /> Create User
              </div>
              <div onClick={() => { navigate("/dashboard/view-users"); setShowProfileMenu(false); }} className="dropdown-item">
                <FaUsers /> View Users
              </div>
              <div onClick={() => { navigate("/dashboard/settings"); setShowProfileMenu(false); }} className="dropdown-item">
                <FaCog /> Settings
              </div>
              <div className="dropdown-divider"></div>
              <div onClick={handleLogout} className="dropdown-item">
                <FaSignOutAlt /> Logout
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Search Overlay */}
      {showMobileSearch && (
        <div className="mobile-search-overlay">
          <div className="mobile-search-container">
            <input
              type="text"
              placeholder="Search inventory, customers, challans..."
              className="mobile-search-input"
              autoFocus
            />
            <button className="mobile-search-close" onClick={toggleMobileSearch}>
              <FaTimes />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
