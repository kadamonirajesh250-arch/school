import React, { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Search, PlusCircle, Edit3, Trash2, X, MapPin, Phone, User, Users, BookOpen, GraduationCap, Award, Eye } from "lucide-react";

export const StudentsView = () => {
  const {
    students,
    addStudent,
    updateStudentDetails,
    deleteStudent
  } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassFilter, setSelectedClassFilter] = useState("All");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentData, setNewStudentData] = useState({
    name: "",
    class: 1,
    mobile: "",
    parentName: "",
    address: ""
  });

  const [editStudent, setEditStudent] = useState(null);
  const [editStudentData, setEditStudentData] = useState({
    name: "",
    class: 1,
    mobile: "",
    parentName: "",
    address: ""
  });

  const [selectedProfileStudent, setSelectedProfileStudent] = useState(null);

  // Filter students
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (s.parentName && s.parentName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.mobile && s.mobile.includes(searchQuery));
    const matchesClass = selectedClassFilter === "All" || s.class === Number(selectedClassFilter);
    return matchesSearch && matchesClass;
  });

  // Calculate statistics
  const totalStudentsCount = students.length;
  
  // School Academic Average
  const schoolAvg = students.length > 0 
    ? Math.round(students.reduce((sum, s) => {
        const t1 = s.termMarks?.[1]?.percentage || 0;
        const t2 = s.termMarks?.[2]?.percentage || 0;
        return sum + (t1 + t2) / 2;
      }, 0) / students.length)
    : 0;

  // Fully registered (complete profile info)
  const fullyRegisteredCount = students.filter(s => s.mobile && s.parentName && s.address).length;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newStudentData.name.trim()) return;

    addStudent(
      newStudentData.name.trim(),
      newStudentData.class,
      newStudentData.mobile.trim(),
      newStudentData.parentName.trim(),
      newStudentData.address.trim()
    );

    setNewStudentData({
      name: "",
      class: 1,
      mobile: "",
      parentName: "",
      address: ""
    });
    setIsAddModalOpen(false);
  };

  const handleStartEdit = (student) => {
    setEditStudent(student);
    setEditStudentData({
      name: student.name,
      class: student.class,
      mobile: student.mobile || "",
      parentName: student.parentName || "",
      address: student.address || ""
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editStudentData.name.trim()) return;

    updateStudentDetails(editStudent.id, editStudentData);
    setEditStudent(null);
    
    // If the profile details card of the edited student was open, update it
    if (selectedProfileStudent && selectedProfileStudent.id === editStudent.id) {
      setSelectedProfileStudent({
        ...selectedProfileStudent,
        ...editStudentData
      });
    }
  };

  const handleDeleteClick = (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to permanently delete student "${studentName}"? This will re-sequence class roll numbers and delete their grades and attendance records.`)) {
      deleteStudent(studentId);
      if (selectedProfileStudent && selectedProfileStudent.id === studentId) {
        setSelectedProfileStudent(null);
      }
    }
  };

  return (
    <div>
      {/* 1. Statistics Cards */}
      <div className="stats-grid">
        {/* Total Students */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Total Enrollment</span>
            <span className="stats-value">{totalStudentsCount}</span>
            <span className="stats-sub">Active Students (Classes 1-10)</span>
          </div>
          <div className="stats-icon-box bg-purple-gradient">
            <GraduationCap size={24} />
          </div>
        </div>

        {/* School Academic Avg */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">School Academic Average</span>
            <span className="stats-value" style={{ color: "var(--primary-color)" }}>
              {schoolAvg}%
            </span>
            <span className="stats-sub">Based on completed terms</span>
          </div>
          <div className="stats-icon-box bg-green-gradient" style={{ background: "linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.2))", color: "var(--success-color)" }}>
            <Award size={24} />
          </div>
        </div>

        {/* Profiles Completed */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Complete Profiles</span>
            <span className="stats-value" style={{ color: "var(--success-color)" }}>
              {fullyRegisteredCount}
            </span>
            <span className="stats-sub">Contact & guardian verified</span>
          </div>
          <div className="stats-icon-box bg-secondary-gradient" style={{ background: "linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(124, 58, 237, 0.2))", color: "var(--secondary-color)" }}>
            <User size={24} />
          </div>
        </div>
      </div>

      {/* 2. Control Bar */}
      <div className="glass-panel">
        <div className="panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", flexGrow: 1 }}>
            {/* Search */}
            <div className="search-input-wrapper" style={{ margin: 0 }}>
              <Search size={16} />
              <input 
                type="text" 
                className="text-input"
                style={{ width: "280px", paddingLeft: "40px" }}
                placeholder="Search name, parent, phone..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Class Filter */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "500" }}>Class:</span>
              <select 
                className="select-input"
                style={{ width: "130px", margin: 0, padding: "8px 12px" }}
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
              >
                <option value="All">All Classes</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                  <option key={c} value={c}>Class {c}</option>
                ))}
              </select>
            </div>
          </div>

          <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>
            <PlusCircle size={16} style={{ marginRight: "8px" }} />
            Add Student
          </button>
        </div>

        {/* 3. Students Table */}
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: "80px", textAlign: "center" }}>Roll No</th>
                <th>Student Info</th>
                <th style={{ width: "100px", textAlign: "center" }}>Class</th>
                <th>Parent / Guardian</th>
                <th>Mobile Number</th>
                <th>Address</th>
                <th style={{ width: "90px", textAlign: "center" }} className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const initials = student.name.split(" ").map(n => n[0]).join("");
                  return (
                    <tr key={student.id}>
                      <td style={{ textAlign: "center", fontWeight: "600" }}>{student.rollNo}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div 
                            className="student-avatar"
                            style={{ 
                              width: "36px", 
                              height: "36px", 
                              fontSize: "0.85rem",
                              background: "linear-gradient(135deg, var(--primary-color), var(--secondary-color))"
                            }}
                          >
                            {initials}
                          </div>
                          <div>
                            <span 
                              style={{ fontWeight: "600", cursor: "pointer", textDecoration: "underline" }}
                              onClick={() => setSelectedProfileStudent(student)}
                              className="text-hover-primary"
                            >
                              {student.name}
                            </span>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>ID: {student.id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className="badge badge-unmarked">Class {student.class}</span>
                      </td>
                      <td style={{ fontWeight: "500" }}>{student.parentName || "N/A"}</td>
                      <td style={{ fontWeight: "500" }}>{student.mobile || "N/A"}</td>
                      <td style={{ fontSize: "0.8rem", maxWidth: "200px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={student.address}>
                        {student.address || "N/A"}
                      </td>
                      <td className="no-print">
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: "6px", minWidth: "auto", border: "none" }}
                            onClick={() => handleStartEdit(student)}
                            title="Edit Student"
                          >
                            <Edit3 size={14} style={{ color: "var(--secondary-color)" }} />
                          </button>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: "6px", minWidth: "auto", border: "none" }}
                            onClick={() => handleDeleteClick(student.id, student.name)}
                            title="Delete Student"
                          >
                            <Trash2 size={14} style={{ color: "var(--danger-color)" }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                    No students found matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD STUDENT MODAL */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <button className="modal-close" onClick={() => setIsAddModalOpen(false)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Add New Student</h3>
            
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  placeholder="Enter full name..."
                  value={newStudentData.name}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Parent / Guardian Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  placeholder="Enter parent's full name..."
                  value={newStudentData.parentName}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, parentName: e.target.value }))}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Assign Class</label>
                  <select
                    className="select-input"
                    value={newStudentData.class}
                    onChange={(e) => setNewStudentData(prev => ({ ...prev, class: Number(e.target.value) }))}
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
                    placeholder="+91 9XXXX XXXXX"
                    value={newStudentData.mobile}
                    onChange={(e) => setNewStudentData(prev => ({ ...prev, mobile: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input"
                  required
                  placeholder="Enter street name, area, and city details..."
                  style={{ minHeight: "80px", resize: "vertical" }}
                  value={newStudentData.address}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, address: e.target.value }))}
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

      {/* EDIT STUDENT MODAL */}
      {editStudent && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <button className="modal-close" onClick={() => setEditStudent(null)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Edit Student Details</h3>
            
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  value={editStudentData.name}
                  onChange={(e) => setEditStudentData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Parent / Guardian Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  value={editStudentData.parentName}
                  onChange={(e) => setEditStudentData(prev => ({ ...prev, parentName: e.target.value }))}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Class</label>
                  <span className="select-input" style={{ display: "block", background: "var(--bg-secondary)", opacity: 0.7, padding: "8px 12px", border: "1px solid var(--glass-border-color)" }}>
                    Class {editStudentData.class} (Non-transferable)
                  </span>
                </div>

                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="tel"
                    className="text-input"
                    required
                    value={editStudentData.mobile}
                    onChange={(e) => setEditStudentData(prev => ({ ...prev, mobile: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input"
                  required
                  style={{ minHeight: "80px", resize: "vertical" }}
                  value={editStudentData.address}
                  onChange={(e) => setEditStudentData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditStudent(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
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
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <User size={16} className="text-primary" style={{ color: "var(--primary-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Parent / Guardian</div>
                  <div style={{ fontWeight: "600" }}>{selectedProfileStudent.parentName || "N/A"}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <Phone size={16} className="text-success" style={{ color: "var(--success-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Contact Mobile</div>
                  <div style={{ fontWeight: "600" }}>{selectedProfileStudent.mobile || "N/A"}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <MapPin size={16} className="text-secondary" style={{ color: "var(--secondary-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Residential Address</div>
                  <div style={{ fontWeight: "600", lineHeight: "1.4", marginTop: "2px" }}>{selectedProfileStudent.address || "N/A"}</div>
                </div>
              </div>
            </div>

            {/* Academic & Fee Snapshot */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "20px", borderTop: "1px solid var(--glass-border-color)", paddingTop: "16px" }}>
              <div style={{ background: "var(--bg-secondary)", padding: "10px", borderRadius: "10px", textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "4px" }}>Term 1 Avg</div>
                <div style={{ fontWeight: "700", fontSize: "1.1rem", color: "var(--primary-color)" }}>
                  {selectedProfileStudent.termMarks?.[1]?.percentage ? `${selectedProfileStudent.termMarks[1].percentage}%` : "0%"}
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: "600" }}>Rank #{selectedProfileStudent.termMarks?.[1]?.rank || "-"}</div>
              </div>
              
              <div style={{ background: "var(--bg-secondary)", padding: "10px", borderRadius: "10px", textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "4px" }}>Term 2 Avg</div>
                <div style={{ fontWeight: "700", fontSize: "1.1rem", color: "var(--secondary-color)" }}>
                  {selectedProfileStudent.termMarks?.[2]?.percentage ? `${selectedProfileStudent.termMarks[2].percentage}%` : "0%"}
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: "600" }}>Rank #{selectedProfileStudent.termMarks?.[2]?.rank || "-"}</div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
              <button className="btn btn-secondary text-danger" style={{ borderColor: "rgba(239, 68, 68, 0.3)" }} onClick={() => { handleStartEdit(selectedProfileStudent); }}>
                Edit Details
              </button>
              <button className="btn btn-primary" onClick={() => setSelectedProfileStudent(null)}>Close Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsView;
