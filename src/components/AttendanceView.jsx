import React, { useState, useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { Search, UserCheck, UserX, Sun, CheckCircle, PlusCircle, X, Trash2 } from "lucide-react";

export const AttendanceView = () => {
  const { 
    students, 
    attendance, 
    currentDate, 
    markAttendance, 
    markAllPresent,
    addStudent,
    deleteStudent
  } = useContext(AppContext);

  const [selectedClass, setSelectedClass] = useState(5); // Default to Class 5 as per prompt example
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClass, setNewStudentClass] = useState(5);
  const [newMobile, setNewMobile] = useState("");
  const [newParentName, setNewParentName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [selectedProfileStudent, setSelectedProfileStudent] = useState(null);

  useEffect(() => {
    setNewStudentClass(selectedClass);
  }, [selectedClass]);

  const handleAddStudentSubmit = (e) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    addStudent(
      newStudentName.trim(), 
      Number(newStudentClass), 
      newMobile.trim(), 
      newParentName.trim(), 
      newAddress.trim()
    );
    setNewStudentName("");
    setNewMobile("");
    setNewParentName("");
    setNewAddress("");
    setIsAddModalOpen(false);
    setSelectedClass(Number(newStudentClass));
  };

  const handleDeleteStudent = (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to permanently delete student "${studentName}"? This will erase all their grades, attendance, and fee history.`)) {
      deleteStudent(studentId);
    }
  };



  // Get students in the selected class
  const classStudents = students.filter(s => s.class === Number(selectedClass));

  // Filter students based on search query
  const filteredStudents = classStudents.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate class-wise attendance counts for cards
  let presentCount = 0;
  let absentCount = 0;
  let holidayCount = 0;
  let unmarkedCount = 0;

  classStudents.forEach(s => {
    const status = (attendance[currentDate] && attendance[currentDate][s.id]) || "Unmarked";
    if (status === "Present") presentCount++;
    else if (status === "Absent") absentCount++;
    else if (status === "Holiday") holidayCount++;
    else unmarkedCount++;
  });

  const totalInClass = classStudents.length || 10;
  const divisor = totalInClass - holidayCount;
  const attendancePercentage = divisor > 0 
    ? Math.round((presentCount / divisor) * 100) 
    : 0;

  return (
    <div>
      {/* 1. Summary Cards Panel */}
      <div className="stats-grid">
        {/* Present Card */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Present Count</span>
            <span className="stats-value" style={{ color: "var(--success-color)" }}>{presentCount}</span>
            <span className="stats-sub">Active today</span>
          </div>
          <div className="stats-icon-box bg-green-gradient">
            <UserCheck size={24} />
          </div>
        </div>

        {/* Absent Card */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Absent Count</span>
            <span className="stats-value" style={{ color: "var(--danger-color)" }}>{absentCount}</span>
            <span className="stats-sub">Unexcused leaves</span>
          </div>
          <div className="stats-icon-box bg-danger-gradient" style={{ background: "linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.2))", color: "var(--danger-color)" }}>
            <UserX size={24} />
          </div>
        </div>

        {/* Holiday Card */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Holiday Count</span>
            <span className="stats-value" style={{ color: "var(--warning-color)" }}>{holidayCount}</span>
            <span className="stats-sub">Authorized holidays</span>
          </div>
          <div className="stats-icon-box bg-amber-gradient">
            <Sun size={24} />
          </div>
        </div>

        {/* Percentage Card */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Attendance Rate</span>
            <span className="stats-value">{attendancePercentage}%</span>
            <span className="stats-sub">Excluding holidays</span>
          </div>
          <div className="stats-icon-box bg-purple-gradient">
            <CheckCircle size={24} />
          </div>
        </div>
      </div>

      {/* 2. Controls Panel */}
      <div className="glass-panel">
        <div className="panel-header">
          <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600" }}>Select Class</label>
              <select 
                className="select-input"
                value={selectedClass} 
                onChange={(e) => {
                  setSelectedClass(Number(e.target.value));
                  setSearchQuery("");
                }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                  <option key={c} value={c}>Class {c}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600" }}>Search Student</label>
              <div className="search-input-wrapper">
                <Search size={16} />
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="Filter student name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="panel-actions" style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setNewStudentClass(selectedClass);
                setIsAddModalOpen(true);
              }}
              style={{ display: "flex", alignItems: "center", gap: "6px" }}
            >
              <PlusCircle size={15} />
              Add Student
            </button>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => markAllPresent(Number(selectedClass))}
            >
              <CheckCircle size={15} />
              Mark All Present
            </button>
          </div>
        </div>

        {/* 3. Students Table */}
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: "10%" }}>Roll No</th>
                <th style={{ width: "35%" }}>Student Name</th>
                <th style={{ width: "35%", textAlign: "center" }}>Mark Attendance</th>
                <th style={{ width: "10%" }}>Status</th>
                <th style={{ width: "10%" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                    No students found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => {
                  const status = (attendance[currentDate] && attendance[currentDate][student.id]) || "Unmarked";
                  
                  return (
                    <tr key={student.id}>
                      <td style={{ fontWeight: "600" }}>#{student.rollNo}</td>
                      <td>
                        <div className="student-row-info">
                          <div className="student-avatar" style={{ cursor: "pointer" }} onClick={() => setSelectedProfileStudent(student)}>
                            {student.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <span 
                            style={{ fontWeight: "600", cursor: "pointer", textDecoration: "underline", color: "var(--primary-color)" }}
                            onClick={() => setSelectedProfileStudent(student)}
                          >
                            {student.name}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="attendance-btns">
                          <button 
                            className={`btn btn-sm ${status === "Present" ? "btn-success" : "btn-outline-success"}`}
                            onClick={() => markAttendance(student.id, "Present")}
                          >
                            Present
                          </button>
                          
                          <button 
                            className={`btn btn-sm ${status === "Absent" ? "btn-danger" : "btn-outline-danger"}`}
                            style={{ 
                              backgroundColor: status === "Absent" ? "var(--danger-color)" : "transparent",
                              color: status === "Absent" ? "#fff" : "var(--danger-color)"
                            }}
                            onClick={() => markAttendance(student.id, "Absent")}
                          >
                            Absent
                          </button>
                          
                          <button 
                            className={`btn btn-sm ${status === "Holiday" ? "btn-warning" : "btn-outline-warning"}`}
                            style={{ 
                              backgroundColor: status === "Holiday" ? "var(--warning-color)" : "transparent",
                              color: status === "Holiday" ? "#fff" : "var(--warning-color)"
                            }}
                            onClick={() => markAttendance(student.id, "Holiday")}
                          >
                            Holiday
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${
                          status === "Present" ? "badge-present" :
                          status === "Absent" ? "badge-absent" :
                          status === "Holiday" ? "badge-holiday" : "badge-unmarked"
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-danger btn-icon-only"
                          title="Delete Student"
                          style={{ borderColor: "rgba(239, 68, 68, 0.3)" }}
                          onClick={() => handleDeleteStudent(student.id, student.name)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD STUDENT MODAL */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setIsAddModalOpen(false)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Add New Student</h3>
            
            <form onSubmit={handleAddStudentSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  placeholder="Enter full name..."
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Parent Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  placeholder="Enter parent or guardian name..."
                  value={newParentName}
                  onChange={(e) => setNewParentName(e.target.value)}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Assign Class</label>
                  <select
                    className="select-input"
                    value={newStudentClass}
                    onChange={(e) => setNewStudentClass(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                      <option key={c} value={c}>Class {c}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="tel"
                    className="text-input"
                    required
                    placeholder="Parent mobile number..."
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input"
                  required
                  placeholder="Enter residential address..."
                  style={{ minHeight: "60px", resize: "vertical" }}
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT PROFILE CARD MODAL */}
      {selectedProfileStudent && (
        <div className="modal-overlay" onClick={() => setSelectedProfileStudent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
            <button className="modal-close" onClick={() => setSelectedProfileStudent(null)}>
              <X size={18} />
            </button>
            
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div 
                className="student-avatar" 
                style={{ 
                  width: "72px", 
                  height: "72px", 
                  fontSize: "1.8rem", 
                  margin: "0 auto 12px auto",
                  background: "linear-gradient(135deg, var(--primary-color), var(--secondary-color))" 
                }}
              >
                {selectedProfileStudent.name.split(" ").map(n => n[0]).join("")}
              </div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: "700", marginBottom: "4px" }}>{selectedProfileStudent.name}</h3>
              <span className="badge badge-unmarked">Class {selectedProfileStudent.class} • Roll #{selectedProfileStudent.rollNo}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px", borderTop: "1px solid var(--glass-border-color)", paddingTop: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--text-muted)", fontWeight: "500" }}>Parent / Guardian</span>
                <span style={{ fontWeight: "600" }}>{selectedProfileStudent.parentName || "N/A"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--text-muted)", fontWeight: "500" }}>Contact Mobile</span>
                <span style={{ fontWeight: "600" }}>{selectedProfileStudent.mobile || "N/A"}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--text-muted)", fontWeight: "500" }}>Residential Address</span>
                <span style={{ fontWeight: "600", background: "var(--bg-secondary)", padding: "10px", borderRadius: "10px", marginTop: "4px", lineHeight: "1.4" }}>
                  {selectedProfileStudent.address || "N/A"}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "30px" }}>
              <button className="btn btn-primary" onClick={() => setSelectedProfileStudent(null)}>Close Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AttendanceView;
