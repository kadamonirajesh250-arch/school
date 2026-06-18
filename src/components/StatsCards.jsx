import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Users, BookOpen, UserCheck } from "lucide-react";

export const StatsCards = () => {
  const { students, attendance, currentDate, setActiveTab } = useContext(AppContext);

  // 1. Total Students
  const totalStudents = students.length;

  // 2. Total Classes
  const classesList = [...new Set(students.map(s => s.class))];
  const totalClasses = classesList.length || 10;

  // 3. Present Today
  const todayAttendance = attendance[currentDate] || {};
  const presentTodayCount = Object.values(todayAttendance).filter(status => status === "Present").length;
  const totalMarkedToday = Object.keys(todayAttendance).length;
  const attendancePct = totalStudents > 0 
    ? Math.round((presentTodayCount / totalStudents) * 100) 
    : 0;

  return (
    <div className="stats-grid">
      {/* 1. Total Students */}
      <div className="stats-card">
        <div className="stats-info">
          <span className="stats-label">Total Students</span>
          <span className="stats-value">{totalStudents}</span>
          <span className="stats-sub">Enrolled this term</span>
        </div>
        <div className="stats-icon-box bg-purple-gradient">
          <Users size={24} />
        </div>
      </div>

      {/* 2. Total Classes */}
      <div className="stats-card">
        <div className="stats-info">
          <span className="stats-label">Total Classes</span>
          <span className="stats-value">{totalClasses}</span>
          <span className="stats-sub">Classes 1st to 10th</span>
        </div>
        <div className="stats-icon-box bg-indigo-gradient">
          <BookOpen size={24} />
        </div>
      </div>

      {/* 3. Present Today */}
      <div className="stats-card" style={{ cursor: "pointer" }} onClick={() => setActiveTab("attendance")}>
        <div className="stats-info">
          <span className="stats-label">Present Today</span>
          <span className="stats-value">
            {presentTodayCount} <span style={{ fontSize: "0.95rem", fontWeight: "normal", color: "var(--text-muted)" }}>({attendancePct}%)</span>
          </span>
          <span className="stats-sub">
            {totalMarkedToday === 0 ? "No attendance taken today" : `${totalStudents - presentTodayCount - Object.values(todayAttendance).filter(status => status === "Holiday").length} absent today`}
          </span>
        </div>
        <div className="stats-icon-box bg-green-gradient">
          <UserCheck size={24} />
        </div>
      </div>

    </div>
  );
};
export default StatsCards;
