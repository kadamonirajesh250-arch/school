import React, { useState, useContext } from "react";
import { AppContext } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import AttendanceView from "./components/AttendanceView";
import FeeView from "./components/FeeView";
import MarksView from "./components/MarksView";
import ToppersView from "./components/ToppersView";
import TeachersView from "./components/TeachersView";
import StudentsView from "./components/StudentsView";
import LoginView from "./components/LoginView";

function App() {
  const { activeTab, isAuthenticated } = useContext(AppContext);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginView />;
  }

  // Render view based on active tab state
  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardView />;
      case "attendance":
        return <AttendanceView />;
      case "students":
        return <StudentsView />;
      case "fees":
        return <FeeView />;
      case "marks":
        return <MarksView />;
      case "toppers":
        return <ToppersView />;
      case "teachers":
        return <TeachersView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="app-container">

      {/* Navigation Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Mobile Sidebar click-off backdrop overlay */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(4px)",
            zIndex: 45,
          }}
          className="no-print"
        />
      )}

      {/* Main page wrapper */}
      <main className="main-wrapper">
        {/* Dynamic header navigation */}
        <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Content canvas container */}
        <div className="view-content-anim-wrapper">
          {renderActiveView()}
        </div>
      </main>
    </div>
  );
}

export default App;
