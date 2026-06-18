import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { 
  LayoutDashboard, 
  CalendarCheck, 
  CreditCard, 
  GraduationCap, 
  Trophy, 
  Sun, 
  Moon,
  School,
  Users,
  BookOpen,
  LogOut
} from "lucide-react";

export const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const { activeTab, setActiveTab, darkMode, setDarkMode, logout } = useContext(AppContext);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "fees", label: "Fee Management", icon: CreditCard },
    { id: "marks", label: "Marks Entry", icon: GraduationCap },
    { id: "toppers", label: "School Toppers", icon: Trophy },
    { id: "teachers", label: "Teacher Details", icon: Users },
    { id: "students", label: "Student Details", icon: BookOpen }
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMobileOpen(false); // Close mobile sidebar if open
  };

  return (
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <School size={22} />
          </div>
          <span className="logo-text">Aegis Academy</span>
        </div>

        <ul className="sidebar-menu">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id} className={`menu-item ${isActive ? "active" : ""}`}>
                <button onClick={() => handleNavClick(item.id)}>
                  <IconComponent size={20} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="sidebar-footer">
        <div className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
          <span>Theme Mode</span>
          <div className="theme-toggle-icons">
            <div className={`toggle-icon-btn ${!darkMode ? "active" : ""}`}>
              <Sun size={15} />
            </div>
            <div className={`toggle-icon-btn ${darkMode ? "active" : ""}`}>
              <Moon size={15} />
            </div>
          </div>
        </div>

        {/* Admin Log Out */}
        <button 
          className="btn btn-secondary logout-sidebar-btn" 
          onClick={logout}
          style={{ 
            width: "100%", 
            marginTop: "12px", 
            display: "flex",
            alignItems: "center",
            justifyContent: "center", 
            gap: "8px", 
            border: "1px solid rgba(239, 68, 68, 0.2)",
            background: "rgba(239, 68, 68, 0.05)",
            color: "var(--danger-color)",
            cursor: "pointer",
            borderRadius: "14px",
            padding: "10px",
            fontSize: "0.85rem",
            fontWeight: "600",
            transition: "all 0.2s"
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
