import React, { useState, useContext } from "react";
import { AuthContext } from "../../AuthContext";
import { useNavigate } from "react-router-dom";
import "./styles.css";

const Sidebar = ({ collapsed, onToggle }) => {
  const { logout } = useContext(AuthContext);
  const [activeItem, setActiveItem] = useState("dashboard");

  const menuItems = [
    {
      id: "clients",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      text: "Clientes",
    },

    {
      id: "orders",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21h6" />
          <path d="M12 17v4" />
          <path d="M5 3h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <line x1="9" y1="7" x2="15" y2="7" />
          <line x1="9" y1="11" x2="15" y2="11" />
        </svg>
      ),
      text: "Pedidos",
    },

    {
      id: "inventoryPosition",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27,6.96 12,12.01 20.73,6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
      text: "Posição de Estoque",
    },
    {
      id: "truckLoading",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="1" y="6" width="18" height="12" rx="2" />
          <path d="M19 18h1a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-1" />
          <circle cx="5" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
          <path d="M7 6V4a1 1 0 0 1 1-1h3v2" />
        </svg>
      ),
      text: "Carregamento",
    },
  ];

  const navigate = useNavigate();

  const handleItemClick = (itemId) => {
    setActiveItem(itemId);
    if (itemId === "inventoryPosition") {
      navigate("/inventoryPosition");
    }

    if (itemId === "clients") {
      navigate("/customersPosition");
    }

    if (itemId === "orders") {
      navigate("/customersOrders");
    }

    if (itemId === "truckLoading") {
      navigate("/truckLoading");
    }

    if (itemId === "logout") {
      logout();
    }
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Logo Section */}
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="#6366f1" />
              <path
                d="M8 12l2 2 4-4"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {!collapsed && <span className="logo-text">PLUMATEX</span>}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${activeItem === item.id ? "active" : ""}`}
            onClick={() => handleItemClick(item.id)}
          >
            <div className="nav-icon">{item.icon}</div>
            {!collapsed && <span className="nav-text">{item.text}</span>}
          </div>
        ))}
      </nav>

      {/* Logout Button - Always visible */}
      <div
        className={`nav-item logout-item ${collapsed ? "collapsed" : ""}`}
        onClick={() => handleItemClick("logout")}
      >
        <div className="nav-icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
        {!collapsed && <span className="nav-text">Sair</span>}
      </div>

      {/* Bottom Section */}
      {!collapsed && (
        <div className="sidebar-footer">
          <div
            style={{
              padding: "8px 16px",
              fontSize: "11px",
              color: "#666",
              textAlign: "center",
              borderTop: "1px solid #eee",
            }}
          >
            WeDigital e WD Tecnologia
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button className="toggle-btn" onClick={onToggle}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {collapsed ? (
            <path d="M9 18l6-6-6-6" />
          ) : (
            <path d="M15 18l-6-6 6-6" />
          )}
        </svg>
      </button>
    </div>
  );
};

export default Sidebar;
