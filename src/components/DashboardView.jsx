import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { StatsCards } from "./StatsCards";
import { BarChart, LineChart } from "./UI/SvgCharts";
import { CLASS_FEES } from "../data/mockData";
import { Award, ShieldAlert, GraduationCap, TrendingUp } from "lucide-react";

export const DashboardView = () => {
  const { students, attendance, currentDate } = useContext(AppContext);

  // 1. Calculate Class Average Marks for Bar Chart
  const classAverages = [];
  for (let c = 1; c <= 10; c++) {
    const classStudents = students.filter(s => s.class === c);
    const avg = classStudents.reduce((sum, s) => sum + (s.termMarks[1]?.percentage || 0), 0) / (classStudents.length || 1);
    classAverages.push({
      label: `Class ${c}`,
      value: Number(avg.toFixed(1))
    });
  }

  // 2. Calculate Class Fee Collection Pct for Line Chart
  const classFeeCollections = [];
  for (let c = 1; c <= 10; c++) {
    const classStudents = students.filter(s => s.class === c);
    const targetFee = CLASS_FEES[c] * classStudents.length;
    let collectedFee = 0;
    classStudents.forEach(s => {
      Object.values(s.feePayments).forEach(term => {
        collectedFee += term.paid || 0;
      });
    });
    const pct = targetFee > 0 ? (collectedFee / targetFee) * 100 : 0;
    classFeeCollections.push({
      label: `C${c}`,
      value: Number(pct.toFixed(0))
    });
  }

  // 3. Find top 3 overall performers
  const topPerformers = [...students]
    .sort((a, b) => (b.termMarks[1]?.percentage || 0) - (a.termMarks[1]?.percentage || 0))
    .slice(0, 3);

  // 4. Calculate today's attendance summary
  const todayAttendance = attendance[currentDate] || {};
  const totalStudentsCount = students.length;
  const presentCount = Object.values(todayAttendance).filter(s => s === "Present").length;
  const absentCount = Object.values(todayAttendance).filter(s => s === "Absent").length;
  const holidayCount = Object.values(todayAttendance).filter(s => s === "Holiday").length;
  const unmarkedCount = totalStudentsCount - Object.keys(todayAttendance).length;

  // 5. Monthly Absences Calculator
  // Provide all months of the academic year 2026
  const availableMonths = [
    "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
    "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"
  ];
  
  // Set default selected month based on currentDate's month
  const defaultMonth = currentDate.substring(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(availableMonths.includes(defaultMonth) ? defaultMonth : "2026-06");

  // Calculate monthly absences stats
  let totalMonthlyAbsences = 0;
  const absencesByClass = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 };
  const studentAbsenceCounts = {};

  // Find all dates belonging to selected month
  const monthDates = Object.keys(attendance).filter(date => date.startsWith(selectedMonth));

  monthDates.forEach(date => {
    const dayAttendance = attendance[date] || {};
    Object.keys(dayAttendance).forEach(studentId => {
      const status = dayAttendance[studentId];
      if (status === "Absent") {
        totalMonthlyAbsences++;
        
        // Find student details
        const student = students.find(s => s.id === studentId);
        if (student) {
          absencesByClass[student.class] = (absencesByClass[student.class] || 0) + 1;
          studentAbsenceCounts[studentId] = (studentAbsenceCounts[studentId] || 0) + 1;
        }
      }
    });
  });

  // Sort students by absence count
  const sortedAbsentStudents = Object.keys(studentAbsenceCounts)
    .map(studentId => {
      const student = students.find(s => s.id === studentId);
      return {
        id: studentId,
        name: student ? student.name : "Unknown",
        class: student ? student.class : 0,
        rollNo: student ? student.rollNo : 0,
        count: studentAbsenceCounts[studentId]
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // top 5 most absent students in the month

  // Format month label
  const formatMonthName = (monthStr) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(year, Number(month) - 1, 1);
    return date.toLocaleString("en-US", { month: "long", year: "numeric" });
  };

  return (
    <div>
      {/* 1. Stat cards top header */}
      <StatsCards />

      {/* 2. Visual Charts Section */}
      <div className="charts-grid">
        <div className="glass-panel">
          <div className="panel-header" style={{ marginBottom: "10px" }}>
            <span className="panel-title" style={{ fontSize: "1rem" }}>
              <GraduationCap size={18} className="text-secondary" style={{ color: "var(--secondary-color)" }} />
              Class Academic Performance
            </span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Class-wise average percentages based on current term grades.
          </p>
          <BarChart 
            data={classAverages} 
            maxVal={100} 
            title="Average Percentage by Class" 
          />
        </div>

        <div className="glass-panel">
          <div className="panel-header" style={{ marginBottom: "10px" }}>
            <span className="panel-title" style={{ fontSize: "1rem" }}>
              <TrendingUp size={18} className="text-primary" style={{ color: "var(--primary-color)" }} />
              Fee Collection Status (%)
            </span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Total revenue collected divided by class fee target.
          </p>
          <LineChart 
            data={classFeeCollections} 
            maxVal={100} 
            title="Collected Fee Percentage" 
          />
        </div>
      </div>

      {/* 3. Bottom Columns: Top Performers & Activities */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "25px" }}>
        
        {/* Top Performers Showcase */}
        <div className="glass-panel" style={{ flexGrow: 1, marginBottom: 0 }}>
          <div className="panel-header">
            <span className="panel-title" style={{ fontSize: "1.05rem" }}>
              <Award size={18} style={{ color: "var(--warning-color)" }} />
              Top School Performers
            </span>
          </div>
          
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Grade</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {topPerformers.map((student, idx) => (
                  <tr key={student.id}>
                    <td>
                      <span 
                        className="badge" 
                        style={{ 
                          background: idx === 0 ? "#FEF3C7" : idx === 1 ? "#E0E7FF" : "#D1FAE5",
                          color: idx === 0 ? "#D97706" : idx === 1 ? "#4F46E5" : "#059669",
                          fontWeight: "bold"
                        }}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td>
                      <div className="student-row-info">
                        <div 
                          className="student-avatar" 
                          style={{ 
                            width: "28px", 
                            height: "28px", 
                            fontSize: "0.75rem",
                            background: idx === 0 ? "linear-gradient(135deg, #F59E0B, #D97706)" : undefined
                          }}
                        >
                          {student.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span style={{ fontWeight: "600" }}>{student.name}</span>
                      </div>
                    </td>
                    <td>Class {student.class}</td>
                    <td style={{ fontWeight: "bold", color: "var(--primary-color)" }}>{student.termMarks[1]?.grade}</td>
                    <td style={{ fontWeight: "700" }}>{student.termMarks[1]?.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Attendance Activity */}
        <div className="glass-panel" style={{ flexGrow: 1, marginBottom: 0 }}>
          <div className="panel-header">
            <span className="panel-title" style={{ fontSize: "1.05rem" }}>
              <ShieldAlert size={18} style={{ color: "var(--primary-color)" }} />
              Today's Attendance Audit
            </span>
            <span className="badge badge-unmarked">{currentDate}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--success-color)" }}></span>
                Present Students
              </span>
              <span style={{ fontWeight: "700", color: "var(--success-color)" }}>{presentCount}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--danger-color)" }}></span>
                Absent Students
              </span>
              <span style={{ fontWeight: "700", color: "var(--danger-color)" }}>{absentCount}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--warning-color)" }}></span>
                Scheduled Holidays
              </span>
              <span style={{ fontWeight: "700", color: "var(--warning-color)" }}>{holidayCount}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--glass-border-color)", paddingBottom: "14px" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-muted)" }}></span>
                Unmarked Records
              </span>
              <span style={{ fontWeight: "700", color: "var(--text-muted)" }}>{unmarkedCount}</span>
            </div>

            <div style={{ padding: "10px 14px", borderRadius: "12px", background: "rgba(79, 70, 229, 0.05)", fontSize: "0.85rem", lineHeight: "1.4" }}>
              <strong>Notice:</strong> 
              {unmarkedCount > 0 
                ? ` There are still ${unmarkedCount} students whose attendance is unmarked for today. Please navigate to the Attendance tab to update records.`
                : " Daily attendance for today is fully audited and saved to the local database."}
            </div>
          </div>
        </div>

      </div>

      {/* 4. Monthly Absences Calculator Section */}
      <div className="glass-panel" style={{ marginTop: "25px", marginBottom: "10px" }}>
        <div className="panel-header">
          <span className="panel-title">
            <ShieldAlert size={18} style={{ color: "var(--danger-color)" }} />
            Monthly Absence Analytics
          </span>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600" }}>Select Month:</label>
            <select
              className="select-input"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {availableMonths.map(m => (
                <option key={m} value={m}>{formatMonthName(m)}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "25px", marginTop: "15px" }}>
          
          {/* Summary Metric */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", background: "rgba(0,0,0,0.02)", padding: "20px", borderRadius: "16px", border: "1px solid var(--glass-border-color)" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: "600", color: "var(--text-muted)" }}>Absence Overview</h4>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "2.4rem", fontWeight: "800", color: "var(--danger-color)" }}>{totalMonthlyAbsences}</span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Total Student-Days Absent in {formatMonthName(selectedMonth)}</span>
            </div>
            <div style={{ fontSize: "0.85rem", lineHeight: "1.4", color: "var(--text-color)" }}>
              This month had <strong>{monthDates.length} school days</strong> recorded. Across all 100 students, a total of {totalMonthlyAbsences} absences were registered, indicating an average of {(totalMonthlyAbsences / (monthDates.length || 1)).toFixed(1)} absent students per day.
            </div>
          </div>

          {/* Class distribution progress bars */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "rgba(0,0,0,0.02)", padding: "20px", borderRadius: "16px", border: "1px solid var(--glass-border-color)" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: "600", color: "var(--text-muted)" }}>Absences by Class</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "160px", overflowY: "auto", paddingRight: "4px" }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => {
                const count = absencesByClass[c] || 0;
                const maxClassAbs = Math.max(...Object.values(absencesByClass), 1);
                const widthPct = (count / maxClassAbs) * 100;
                
                return (
                  <div key={c} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: "600" }}>
                      <span>Class {c}</span>
                      <span>{count} absent</span>
                    </div>
                    <div style={{ width: "100%", height: "6px", background: "var(--glass-border-color)", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ width: `${widthPct}%`, height: "100%", background: "linear-gradient(90deg, var(--primary-color), var(--danger-color))", borderRadius: "3px", transition: "width 0.4s ease" }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* High Absence Alert List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "rgba(0,0,0,0.02)", padding: "20px", borderRadius: "16px", border: "1px solid var(--glass-border-color)" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: "600", color: "var(--text-muted)" }}>Top Absentees Alerts</h4>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {sortedAbsentStudents.length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  No absences recorded this month.
                </div>
              ) : (
                sortedAbsentStudents.map((abs, idx) => (
                  <div key={abs.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "var(--bg-secondary)", borderRadius: "10px", border: "1px solid var(--glass-border-color)" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>{abs.name}</span>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Class {abs.class} • Roll #{abs.rollNo}</span>
                    </div>
                    <span className="badge badge-absent" style={{ fontWeight: "700" }}>
                      {abs.count} Days
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
export default DashboardView;
