import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "../style/DashboardLayout.css";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  console.log("DashboardLayout Render - Collapsed:", collapsed, "MobileOpen:", mobileOpen);

  const toggleSidebar = () => {
    setCollapsed(prev => !prev);
  };

  const toggleMobileSidebar = () => {
    setMobileOpen(prev => !prev);
  };

  const closeMobileSidebar = () => {
    setMobileOpen(false);
  };

  // Handle Escape key to close mobile sidebar
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && mobileOpen) {
        closeMobileSidebar();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  // Close mobile sidebar when window resizes to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && mobileOpen) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileOpen]);

  return (
    <div className="app-container">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="sidebar-overlay active" 
          onClick={closeMobileSidebar}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              closeMobileSidebar();
            }
          }}
          aria-label="Close sidebar"
        />
      )}
      
      <Sidebar 
        collapsed={collapsed} 
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onMobileToggle={toggleMobileSidebar}
      />
      
      <div className={`main ${collapsed ? "collapsed" : ""}`}>
        <div className="header">
          <Header 
            onMobileToggle={toggleMobileSidebar}
            mobileOpen={mobileOpen}
          />
        </div>
        
        {/* 🔥 ROUTES RENDER HERE */}
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;
