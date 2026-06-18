import React, { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Search, UserCheck, UserX, PlusCircle, Edit3, Trash2, X, Users, ClipboardCheck, BookOpen, MapPin, Phone, Mail } from "lucide-react";

export const TeachersView = () => {
  const { 
    teachers, 
    teacherAttendance, 
    currentDate, 
    addTeacher, 
    updateTeacher, 
    deleteTeacher, 
    markTeacherAttendance 
  } = useContext(AppContext);

  // Sub-tabs: "directory" or "attendance"
  const [subTab, setSubTab] = useState("directory");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTeacherData, setNewTeacherData] = useState({
    name: "",
    subject: "Mathematics",
    assignedClass: 1,
    mobile: "",
    email: "",
    address: ""
  });

  const [editTeacher, setEditTeacher] = useState(null);
  const [editTeacherData, setEditTeacherData] = useState({
    name: "",
    subject: "",
    assignedClass: 1,
    mobile: "",
    email: "",
    address: ""
  });

  const [selectedProfileTeacher, setSelectedProfileTeacher] = useState(null);

  const subjectsList = ["English", "Mathematics", "Science", "Social", "Hindi", "Computer"];

  // Filter teachers
  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Attendance metrics for headers
  const todayAttendance = teacherAttendance[currentDate] || {};
  const presentCount = Object.values(todayAttendance).filter(s => s === "Present").length;
  const absentCount = Object.values(todayAttendance).filter(s => s === "Absent").length;
  const holidayCount = Object.values(todayAttendance).filter(s => s === "Holiday").length;
  const totalTeachersCount = teachers.length;
  const unmarkedCount = totalTeachersCount - Object.keys(todayAttendance).length;
  const attendanceRate = totalTeachersCount > 0 
    ? Math.round((presentCount / (totalTeachersCount - holidayCount || 1)) * 100) 
    : 0;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTeacherData.name.trim()) return;

    addTeacher(
      newTeacherData.name.trim(),
      newTeacherData.subject,
      newTeacherData.assignedClass,
      newTeacherData.mobile.trim(),
      newTeacherData.email.trim(),
      newTeacherData.address.trim()
    );

    setNewTeacherData({
      name: "",
      subject: "Mathematics",
      assignedClass: 1,
      mobile: "",
      email: "",
      address: ""
    });
    setIsAddModalOpen(false);
  };

  const handleStartEdit = (teacher) => {
    setEditTeacher(teacher);
    setEditTeacherData({
      name: teacher.name,
      subject: teacher.subject,
      assignedClass: teacher.assignedClass,
      mobile: teacher.mobile || "",
      email: teacher.email || "",
      address: teacher.address || ""
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editTeacherData.name.trim()) return;

    updateTeacher(editTeacher.id, editTeacherData);
    setEditTeacher(null);
  };

  const handleDeleteClick = (teacherId, teacherName) => {
    if (window.confirm(`Are you sure you want to permanently delete teacher "${teacherName}"? This will delete their profile and attendance records.`)) {
      deleteTeacher(teacherId);
    }
  };

  return (
    <div>
      {/* 1. Statistics Summary Cards */}
      <div className="stats-grid">
        {/* Total Teachers */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Total Faculty</span>
            <span className="stats-value">{totalTeachersCount}</span>
            <span className="stats-sub">Teachers & Instructors</span>
          </div>
          <div className="stats-icon-box bg-purple-gradient">
            <Users size={24} />
          </div>
        </div>

        {/* Present Today */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Teachers Present Today</span>
            <span className="stats-value" style={{ color: "var(--success-color)" }}>
              {presentCount} <span style={{ fontSize: "0.85rem", fontWeight: "500", color: "var(--text-muted)" }}>({attendanceRate}%)</span>
            </span>
            <span className="stats-sub">{unmarkedCount > 0 ? `${unmarkedCount} unmarked registers` : "All records audited"}</span>
          </div>
          <div className="stats-icon-box bg-green-gradient">
            <UserCheck size={24} />
          </div>
        </div>

        {/* Absent Today */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Teachers Absent</span>
            <span className="stats-value" style={{ color: absentCount > 0 ? "var(--danger-color)" : "var(--text-color)" }}>{absentCount}</span>
            <span className="stats-sub">{holidayCount} on scheduled holiday</span>
          </div>
          <div className="stats-icon-box bg-danger-gradient" style={{ background: "linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.2))", color: "var(--danger-color)" }}>
            <UserX size={24} />
          </div>
        </div>
      </div>

      {/* 2. Controls & Tab Toggles */}
      <div className="glass-panel">
        <div className="panel-header">
          <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            {/* Directory / Attendance Toggles */}
            <div style={{ display: "flex", gap: "6px", background: "var(--bg-secondary)", padding: "4px", borderRadius: "14px", border: "1px solid var(--glass-border-color)" }}>
              <button
                style={{
                  border: "none",
                  background: subTab === "directory" ? "var(--primary-color)" : "transparent",
                  color: subTab === "directory" ? "#fff" : "var(--text-color)",
                  padding: "8px 16px",
                  borderRadius: "10px",
                  fontWeight: "600",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
                onClick={() => setSubTab("directory")}
              >
                <Users size={14} />
                Faculty Directory
              </button>
              <button
                style={{
                  border: "none",
                  background: subTab === "attendance" ? "var(--primary-color)" : "transparent",
                  color: subTab === "attendance" ? "#fff" : "var(--text-color)",
                  padding: "8px 16px",
                  borderRadius: "10px",
                  fontWeight: "600",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
                onClick={() => setSubTab("attendance")}
              >
                <ClipboardCheck size={14} />
                Attendance Register
              </button>
            </div>

            {/* Search Input */}
            <div className="search-input-wrapper">
              <Search size={16} />
              <input 
                type="text" 
                className="text-input" 
                placeholder={subTab === "directory" ? "Search name or subject..." : "Filter teachers..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Add Teacher (Only in Directory view) */}
          {subTab === "directory" && (
            <button 
              className="btn btn-primary"
              onClick={() => setIsAddModalOpen(true)}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <PlusCircle size={16} />
              Add Teacher
            </button>
          )}
        </div>

        {/* 3. Render Directory List */}
        {subTab === "directory" && (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Subject</th>
                  <th>Class Assigned</th>
                  <th>Email Address</th>
                  <th>Mobile Number</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                      No teachers found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map(teacher => (
                    <tr key={teacher.id}>
                      <td>
                        <div className="student-row-info">
                          <div 
                            className="student-avatar" 
                            style={{ background: "linear-gradient(135deg, var(--secondary-color), var(--primary-color))", cursor: "pointer" }}
                            onClick={() => setSelectedProfileTeacher(teacher)}
                          >
                            {teacher.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <span 
                            style={{ fontWeight: "600", cursor: "pointer", textDecoration: "underline", color: "var(--primary-color)" }}
                            onClick={() => setSelectedProfileTeacher(teacher)}
                          >
                            {teacher.name}
                          </span>
                        </div>
                      </td>
                      <td style={{ fontWeight: "600", color: "var(--primary-color)" }}>{teacher.subject}</td>
                      <td style={{ fontWeight: "600" }}>Class {teacher.assignedClass}</td>
                      <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{teacher.email}</td>
                      <td style={{ fontWeight: "500" }}>{teacher.mobile}</td>
                      <td className="no-print">
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button 
                            className="btn btn-sm btn-secondary btn-icon-only"
                            title="Edit Profile"
                            onClick={() => handleStartEdit(teacher)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger btn-icon-only"
                            title="Delete Teacher"
                            style={{ borderColor: "rgba(239, 68, 68, 0.3)" }}
                            onClick={() => handleDeleteClick(teacher.id, teacher.name)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Render Daily Attendance Tracker */}
        {subTab === "attendance" && (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: "35%" }}>Teacher</th>
                  <th style={{ width: "20%" }}>Subject</th>
                  <th style={{ width: "30%", textAlign: "center" }}>Mark Attendance</th>
                  <th style={{ width: "15%" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                      No teachers found.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map(teacher => {
                    const status = todayAttendance[teacher.id] || "Unmarked";
                    return (
                      <tr key={teacher.id}>
                        <td>
                          <div className="student-row-info">
                            <div className="student-avatar" style={{ background: "linear-gradient(135deg, var(--secondary-color), var(--primary-color))" }}>
                              {teacher.name.split(" ").map(n => n[0]).join("")}
                            </div>
                            <span style={{ fontWeight: "600" }}>{teacher.name}</span>
                          </div>
                        </td>
                        <td style={{ fontWeight: "600", color: "var(--primary-color)" }}>{teacher.subject}</td>
                        <td>
                          <div className="attendance-btns" style={{ display: "flex", justifyContent: "center", gap: "8px" }}>
                            <button 
                              className={`btn btn-sm ${status === "Present" ? "btn-success" : "btn-outline-success"}`}
                              onClick={() => markTeacherAttendance(teacher.id, "Present")}
                            >
                              Present
                            </button>
                            
                            <button 
                              className={`btn btn-sm ${status === "Absent" ? "btn-danger" : "btn-outline-danger"}`}
                              style={{ 
                                backgroundColor: status === "Absent" ? "var(--danger-color)" : "transparent",
                                color: status === "Absent" ? "#fff" : "var(--danger-color)"
                              }}
                              onClick={() => markTeacherAttendance(teacher.id, "Absent")}
                            >
                              Absent
                            </button>
                            
                            <button 
                              className={`btn btn-sm ${status === "Holiday" ? "btn-warning" : "btn-outline-warning"}`}
                              style={{ 
                                backgroundColor: status === "Holiday" ? "var(--warning-color)" : "transparent",
                                color: status === "Holiday" ? "#fff" : "var(--warning-color)"
                              }}
                              onClick={() => markTeacherAttendance(teacher.id, "Holiday")}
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD TEACHER */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setIsAddModalOpen(false)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Add New Teacher</h3>
            
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>Teacher Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  required
                  placeholder="Enter full name..."
                  value={newTeacherData.name}
                  onChange={(e) => setNewTeacherData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Assign Subject</label>
                  <select 
                    className="select-input"
                    value={newTeacherData.subject}
                    onChange={(e) => setNewTeacherData(prev => ({ ...prev, subject: e.target.value }))}
                  >
                    {subjectsList.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Assign Class</label>
                  <select 
                    className="select-input"
                    value={newTeacherData.assignedClass}
                    onChange={(e) => setNewTeacherData(prev => ({ ...prev, assignedClass: Number(e.target.value) }))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                      <option key={c} value={c}>Class {c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="tel" 
                    className="text-input" 
                    placeholder="Enter phone number..."
                    value={newTeacherData.mobile}
                    onChange={(e) => setNewTeacherData(prev => ({ ...prev, mobile: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="text-input" 
                    placeholder="Enter email..."
                    value={newTeacherData.email}
                    onChange={(e) => setNewTeacherData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input" 
                  placeholder="Enter address..."
                  style={{ minHeight: "60px", resize: "vertical" }}
                  value={newTeacherData.address}
                  onChange={(e) => setNewTeacherData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT TEACHER */}
      {editTeacher && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setEditTeacher(null)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Edit Teacher Details</h3>
            
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Teacher Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  required
                  value={editTeacherData.name}
                  onChange={(e) => setEditTeacherData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Assign Subject</label>
                  <select 
                    className="select-input"
                    value={editTeacherData.subject}
                    onChange={(e) => setEditTeacherData(prev => ({ ...prev, subject: e.target.value }))}
                  >
                    {subjectsList.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Assign Class</label>
                  <select 
                    className="select-input"
                    value={editTeacherData.assignedClass}
                    onChange={(e) => setEditTeacherData(prev => ({ ...prev, assignedClass: Number(e.target.value) }))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                      <option key={c} value={c}>Class {c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="tel" 
                    className="text-input" 
                    value={editTeacherData.mobile}
                    onChange={(e) => setEditTeacherData(prev => ({ ...prev, mobile: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="text-input" 
                    value={editTeacherData.email}
                    onChange={(e) => setEditTeacherData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input" 
                  style={{ minHeight: "60px", resize: "vertical" }}
                  value={editTeacherData.address}
                  onChange={(e) => setEditTeacherData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditTeacher(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TEACHER DETAIL CARD MODAL */}
      {selectedProfileTeacher && (
        <div className="modal-overlay" onClick={() => setSelectedProfileTeacher(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
            <button className="modal-close" onClick={() => setSelectedProfileTeacher(null)}>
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
                  background: "linear-gradient(135deg, var(--secondary-color), var(--primary-color))" 
                }}
              >
                {selectedProfileTeacher.name.split(" ").map(n => n[0]).join("")}
              </div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: "700", marginBottom: "4px" }}>{selectedProfileTeacher.name}</h3>
              <span className="badge badge-unmarked" style={{ marginRight: "6px" }}>Class {selectedProfileTeacher.assignedClass} Assigned</span>
              <span className="badge badge-paid">{selectedProfileTeacher.subject} Teacher</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px", borderTop: "1px solid var(--glass-border-color)", paddingTop: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <Mail size={16} className="text-primary" style={{ color: "var(--primary-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Email Address</div>
                  <div style={{ fontWeight: "600" }}>{selectedProfileTeacher.email}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <Phone size={16} className="text-success" style={{ color: "var(--success-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Contact Mobile</div>
                  <div style={{ fontWeight: "600" }}>{selectedProfileTeacher.mobile}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.85rem" }}>
                <MapPin size={16} className="text-secondary" style={{ color: "var(--secondary-color)" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Residential Address</div>
                  <div style={{ fontWeight: "600", lineHeight: "1.4", marginTop: "2px" }}>{selectedProfileTeacher.address}</div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "30px" }}>
              <button className="btn btn-primary" onClick={() => setSelectedProfileTeacher(null)}>Close Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersView;
