import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { Menu, Calendar, UserCheck, Clock } from "lucide-react";

export const Header = ({ mobileOpen, setMobileOpen }) => {
  const { activeTab, currentDate, setCurrentDate } = useContext(AppContext);
  
  // Real-time clock state
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = liveTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  const getHeaderDetails = () => {
    switch (activeTab) {
      case "dashboard":
        return {
          title: "Admin Dashboard",
          subtitle: "Welcome back. Here is today's school overview."
        };
      case "attendance":
        return {
          title: "Attendance Management",
          subtitle: "Record student attendance and check class-wise daily summaries."
        };
      case "students":
        return {
          title: "Student Details Directory",
          subtitle: "View comprehensive student profiles, manage parent details, contact phone numbers, and home addresses."
        };
      case "fees":
        return {
          title: "Fee Management & Accounts",
          subtitle: "Track fee structures, split collections, record payments, and print receipts."
        };
      case "marks":
        return {
          title: "Academic Gradebook",
          subtitle: "Input subject marks, auto-calculate percentages, grades, and generate student ranks."
        };
      case "toppers":
        return {
          title: "Academic Honor Board",
          subtitle: "Celebrate top academic achievements and our overall school rank leaders."
        };
      case "teachers":
        return {
          title: "Teacher Management Board",
          subtitle: "View teacher directory profiles, assign classes/subjects, and mark daily attendance."
        };
      default:
        return {
          title: "School Portal",
          subtitle: "Aegis Academy Administrative Dashboard"
        };
    }
  };

  const details = getHeaderDetails();

  return (
    <header className="header-container">
      <div className="header-left">
        <button 
          className="mobile-menu-btn" 
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1>{details.title}</h1>
          <p>{details.subtitle}</p>
        </div>
      </div>

      <div className="header-right">
        {activeTab !== "toppers" && (
          <div className="date-selector-wrapper">
            <Calendar size={16} className="text-primary" style={{ color: "var(--primary-color)" }} />
            <input 
              type="date" 
              value={currentDate} 
              onChange={(e) => setCurrentDate(e.target.value)} 
              aria-label="Select Date"
            />
          </div>
        )}

        {/* Live Clock Display */}
        <div 
          className="date-selector-wrapper no-print"
          style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px", 
            fontSize: "0.85rem", 
            fontWeight: "600", 
            color: "var(--text-color)",
            padding: "10px 16px",
            background: "var(--card-bg)",
            borderRadius: "14px",
            border: "1px solid var(--glass-border-color)"
          }}
        >
          <Clock size={16} className="text-secondary" style={{ color: "var(--secondary-color)" }} />
          <span>{formattedTime}</span>
        </div>
        
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div 
            style={{ 
              width: "40px", 
              height: "40px", 
              borderRadius: "50%", 
              background: "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "600",
              boxShadow: "var(--shadow-sm)"
            }}
          >
            AD
          </div>
          <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-color)" }} className="no-print">
            Admin Staff
          </span>
        </div>
      </div>
    </header>
  );
};
export default Header;
