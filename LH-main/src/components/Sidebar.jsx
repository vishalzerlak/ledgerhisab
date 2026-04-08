import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaBox,
  FaBook,
  FaFileInvoice,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaChevronLeft as FaChevron,
  FaTachometerAlt,
} from "react-icons/fa";
import logo from "../assets/LedgerHisabLogo.png";
import zerlakLogo from "../assets/zerlak_logo.jpg";
import { TokenManager } from "../utils/tokenManager";
import "../style/Sidebar.css";

const getMenuGroups = (user, hasPermission) => [
  {
    title: "Dashboard",
    icon: <FaTachometerAlt />,
    path: "/dashboard",
    noSubmenu: true,
  },
...(hasPermission("canManageChallan") ? [{
    title: "Challan Entry",
    icon: <FaFileInvoice />,
    subItems: [
      { label: "Delivered Entry", path: "/dashboard/challan/delivered" },
      { label: "Received Entry", path: "/dashboard/challan/received" },
    ],
  },
  {
    title: "View Challan",
    icon: <FaFileInvoice />,
    path: "/dashboard/view-challan",
    noSubmenu: true,
  }] : []),
  
  ...(hasPermission("canManageCustomer") ? [{
    title: "Customers",
    icon: <FaUsers />,
    subItems: [
      { label: "Create Customer", path: "/dashboard/customers/create" },
      { label: "View Customers", path: "/dashboard/customers/view" },
    ],
  }] : []),
  
  ...(hasPermission("canManagePassbook") ? [{
    title: "View Passbook",
    icon: <FaBook />,
    path: "/dashboard/passbook",
    noSubmenu: true,
  }] : []),
  
  ...(hasPermission("canManageGoodsItem") ? [{
    title: "Items & Goods",
    icon: <FaBox />,
    subItems: [
      { label: "Goods", path: "/dashboard/goods" },
    ],
  }] : []),
];

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState({});
  const user = JSON.parse(localStorage.getItem("user") || "null") || TokenManager.getUser();
  const isAdmin = user?.role?.toString().toLowerCase() === "admin";
  const hasPermission = (key) => {
    if (isAdmin) return true;
    const value = user?.[key];
    return value === true || value === "true";
  };
  const menuGroups = getMenuGroups(user, hasPermission);
  
  console.log("Sidebar Render - User Data:", user);
  console.log("Sidebar Render - isAdmin:", isAdmin);
  console.log("Sidebar Render - Menu Groups Count:", menuGroups.length);

  // Auto-open menu if a child route is active
  useEffect(() => {
    const newOpen = {};
    menuGroups.forEach((group) => {
      if (group.subItems) {
        const isChildActive = group.subItems.some((item) =>
          location.pathname === item.path ||
          (item.path.includes("?") && location.pathname + location.search === item.path)
        );
        if (isChildActive) {
          newOpen[group.title] = true;
        }
      }
    });
    setOpenMenus((prev) => ({ ...prev, ...newOpen }));
  }, [location.pathname, location.search]);

  const toggleMenu = (title) => {
    if (collapsed) {
      // If sidebar is collapsed and user clicks a dropdown, expand it first
      onToggle();
      // Then open the specific menu after a brief delay to allow the sidebar to expand
      setTimeout(() => {
        setOpenMenus((prev) => ({
          ...prev,
          [title]: true,
        }));
      }, 100);
      return;
    }
    setOpenMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isGroupActive = (group) => {
    // Don't highlight parent items if they have submenu
    if (group.subItems) return false;
    
    if (group.path && location.pathname === group.path) return true;
    return false;
  };

  const handleMenuKeyPress = (title, e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMenu(title);
    }
  };

  const handleDirectNavigation = (path, title, e) => {
    if (collapsed && path) {
      // If sidebar is collapsed and user clicks a direct link, expand it first
      onToggle();
      // Navigate after a brief delay to allow the sidebar to expand
      setTimeout(() => {
        navigate(path);
      }, 100);
      e.preventDefault();
      return;
    }
    // Let the NavLink handle navigation normally when not collapsed
  };

  return (
    <aside
      className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      aria-label="Main navigation"
    >
      {/* Header with logo + small arrow toggle */}
      <div className="sidebar-header">
        <div className="logo-wrapper">
          <img src={logo} alt="Ledger Hisab Logo" className="logo-main" />
          {!collapsed && <span className="logo-text"></span>}
        </div>

        <button
          className="sidebar-toggle-arrow"
          onClick={onToggle}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FaChevronRight size={18} /> : <FaChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" role="navigation">
        {menuGroups.map((group) => {
          const isOpen = openMenus[group.title] || false;
          const hasSubmenu = !group.noSubmenu && group.subItems?.length > 0;
          const active = isGroupActive(group);

          return (
            <div key={group.title} className="menu-group">
              <div
                className={`menu-item 
                  ${active ? "active" : ""} 
                  ${hasSubmenu ? "has-submenu" : ""} 
                  ${!hasSubmenu && active ? "leaf-active" : ""}`}
                onClick={(e) => {
                  if (hasSubmenu) {
                    toggleMenu(group.title);
                  } else if (group.path) {
                    handleDirectNavigation(group.path, group.title, e);
                  }
                }}
                onKeyPress={(e) => {
                  if (hasSubmenu) {
                    handleMenuKeyPress(group.title, e);
                  } else if (group.path && (e.key === 'Enter' || e.key === ' ')) {
                    handleDirectNavigation(group.path, group.title, e);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-expanded={hasSubmenu ? isOpen : undefined}
              >
                <div className="menu-icon" aria-hidden="true">
                  {group.icon}
                </div>

                {!collapsed && (
                  <>
                    <span className="menu-label">
                      {group.path ? (
                        <NavLink
                          to={group.path}
                          end
                          className={({ isActive }) =>
                            isActive && !hasSubmenu ? "active-leaf-link" : ""
                          }
                        >
                          {group.title}
                        </NavLink>
                      ) : (
                        group.title
                      )}
                    </span>

                    {hasSubmenu && (
                      <span className="menu-arrow" aria-hidden="true">
                        {isOpen ? <FaChevronDown /> : <FaChevronRight />}
                      </span>
                    )}
                  </>
                )}
              </div>

              {hasSubmenu && isOpen && !collapsed && (
                <div className="submenu">
                  {group.subItems.map((item) => (
                    <NavLink
                      key={item.label}
                      to={item.path}
                      className={({ isActive }) =>
                        `submenu-item ${isActive ? "active" : ""}`
                      }
                      end
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        {!collapsed && (
          <div className="footer-content">
            <small>Design & Developed by</small>
            <img src={zerlakLogo} alt="Zerlak" className="zerlak-logo" />
            <small>v1.0.2</small>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;