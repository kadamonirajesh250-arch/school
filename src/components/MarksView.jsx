import React, { useState, useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { BarChart, HorizontalBarChart } from "./UI/SvgCharts";
import { Search, Edit3, Save, X, GraduationCap, Award, BarChart2, PlusCircle } from "lucide-react";

export const MarksView = () => {
  const { students, updateMarks, addStudent, updateStudentName } = useContext(AppContext);

  const [selectedClass, setSelectedClass] = useState(5);
  const [selectedTerm, setSelectedTerm] = useState(1); // Default to Term 1
  const [searchQuery, setSearchQuery] = useState("");
  
  // Row editing states
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editMarks, setEditMarks] = useState({
    English: "",
    Mathematics: "",
    Science: "",
    Social: "",
    Hindi: "",
    Computer: ""
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClass, setNewStudentClass] = useState(5);
  const [newMobile, setNewMobile] = useState("");
  const [newParentName, setNewParentName] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const [selectedProfileStudent, setSelectedProfileStudent] = useState(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    name: "",
    mobile: "",
    parentName: "",
    address: ""
  });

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


  const subjects = ["English", "Mathematics", "Science", "Social", "Hindi", "Computer"];

  // Filter students for active class
  const classStudents = students.filter(s => s.class === Number(selectedClass));
  const filteredStudents = classStudents.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculations for Charts based on active term
  // 1. Subject averages across this class for selected term
  const subjectAverages = subjects.map(subject => {
    const sum = classStudents.reduce((acc, s) => {
      const termMarks = s.termMarks[selectedTerm] || { subjects: {} };
      return acc + (Number(termMarks.subjects[subject]) || 0);
    }, 0);
    const avg = classStudents.length > 0 ? sum / classStudents.length : 0;
    return {
      label: subject,
      value: Number(avg.toFixed(1))
    };
  });

  // 2. Class average percentage for selected term
  const classAvgPct = classStudents.length > 0
    ? classStudents.reduce((acc, s) => {
        const termData = s.termMarks[selectedTerm] || { percentage: 0 };
        return acc + (termData.percentage || 0);
      }, 0) / classStudents.length
    : 0;

  // 3. Top performers in this class for selected term (top 5 horizontal chart)
  const topPerformersInClass = [...classStudents]
    .sort((a, b) => {
      const bMarks = b.termMarks[selectedTerm] || { percentage: 0 };
      const aMarks = a.termMarks[selectedTerm] || { percentage: 0 };
      return bMarks.percentage - aMarks.percentage;
    })
    .slice(0, 5)
    .map(s => {
      const termData = s.termMarks[selectedTerm] || { percentage: 0, rank: 10 };
      return {
        label: s.name,
        value: termData.percentage || 0,
        rank: termData.rank || 10
      };
    });

  const handleStartEdit = (student) => {
    setEditingId(student.id);
    const termSubjects = student.termMarks[selectedTerm]?.subjects || {
      English: 0,
      Mathematics: 0,
      Science: 0,
      Social: 0,
      Hindi: 0,
      Computer: 0
    };
    setEditMarks({ ...termSubjects });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (studentId) => {
    // Validate marks between 0 and 100
    for (const key of Object.keys(editMarks)) {
      const val = editMarks[key];
      if (val !== "" && (isNaN(Number(val)) || Number(val) < 0 || Number(val) > 100)) {
        alert(`Please enter a valid mark (0 to 100) for ${key}`);
        return;
      }
    }

    // Save marks
    updateMarks(studentId, selectedTerm, editMarks);
    setEditingId(null);
  };

  const handleStartEditProfile = (student) => {
    setEditProfileData({
      name: student.name,
      mobile: student.mobile || "",
      parentName: student.parentName || "",
      address: student.address || ""
    });
    setIsEditProfileOpen(true);
  };

  const handleSaveProfileSubmit = (e) => {
    e.preventDefault();
    if (!editProfileData.name.trim()) return;

    updateStudentDetails(selectedProfileStudent.id, editProfileData);
    setIsEditProfileOpen(false);
    
    // Refresh local profile modal view
    const updated = students.find(s => s.id === selectedProfileStudent.id);
    setSelectedProfileStudent(updated);
  };

  const handleMarkChange = (subject, val) => {
    if (val === "") {
      setEditMarks(prev => ({ ...prev, [subject]: "" }));
      return;
    }
    const num = Math.min(100, Math.max(0, Number(val)));
    setEditMarks(prev => ({ ...prev, [subject]: num }));
  };

  return (
    <div>
      {/* 1. Statistics Summary Cards */}
      <div className="stats-grid">
        {/* Class Average Pct */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Class Average (Term {selectedTerm})</span>
            <span className="stats-value">{classAvgPct.toFixed(1)}%</span>
            <span className="stats-sub">Mean score for Class {selectedClass}</span>
          </div>
          <div className="stats-icon-box bg-indigo-gradient">
            <GraduationCap size={24} />
          </div>
        </div>

        {/* Highest Performer */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Class Topper (Term {selectedTerm})</span>
            <span className="stats-value" style={{ fontSize: "1.1rem", padding: "4px 0" }}>
              {topPerformersInClass[0] && topPerformersInClass[0].value > 0 ? topPerformersInClass[0].label : "N/A"}
            </span>
            <span className="stats-sub">
              {topPerformersInClass[0] && topPerformersInClass[0].value > 0 ? `${topPerformersInClass[0].value}% score` : "Not graded"}
            </span>
          </div>
          <div className="stats-icon-box bg-amber-gradient">
            <Award size={24} />
          </div>
        </div>

        {/* Class Size */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Class Strength</span>
            <span className="stats-value">{classStudents.length}</span>
            <span className="stats-sub">Students evaluated</span>
          </div>
          <div className="stats-icon-box bg-purple-gradient">
            <BarChart2 size={24} />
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
                  setEditingId(null);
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

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", opacity: 0 }}>Action</label>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setNewStudentClass(selectedClass);
                  setIsAddModalOpen(true);
                }}
                style={{ display: "flex", alignItems: "center", gap: "8px", height: "42px" }}
              >
                <PlusCircle size={15} />
                Add Student
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600", textAlign: "right" }}>Select Grading Term</label>
            <div style={{ display: "flex", gap: "6px", background: "var(--bg-secondary)", padding: "4px", borderRadius: "14px", border: "1px solid var(--glass-border-color)" }}>
              {[1, 2, 3, 4].map(termNum => (
                <button
                  key={termNum}
                  style={{
                    border: "none",
                    background: selectedTerm === termNum ? "var(--primary-color)" : "transparent",
                    color: selectedTerm === termNum ? "#fff" : "var(--text-color)",
                    padding: "6px 14px",
                    borderRadius: "10px",
                    fontWeight: "600",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onClick={() => {
                    setSelectedTerm(termNum);
                    setEditingId(null);
                  }}
                >
                  Term {termNum}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Grades Entry Table */}
        <div className="table-responsive">
          <table className="custom-table" style={{ minWidth: "900px" }}>
            <thead>
              <tr>
                <th style={{ width: "6%" }}>Roll</th>
                <th style={{ width: "22%" }}>Student</th>
                {subjects.map(subj => (
                  <th key={subj} style={{ textAlign: "center", width: "9%" }}>{subj.substring(0, 4)}</th>
                ))}
                <th style={{ textAlign: "center", width: "8%" }}>Total</th>
                <th style={{ textAlign: "center", width: "7%" }}>%</th>
                <th style={{ textAlign: "center", width: "6%" }}>Gr.</th>
                <th style={{ textAlign: "center", width: "6%" }}>Rank</th>
                <th style={{ width: "10%" }} className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="12" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                    No students matching active filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => {
                  const isEditing = editingId === student.id;
                  const termData = student.termMarks[selectedTerm] || {
                    subjects: { English: 0, Mathematics: 0, Science: 0, Social: 0, Hindi: 0, Computer: 0 },
                    totalMarks: 0,
                    percentage: 0,
                    grade: "F",
                    rank: 10
                  };
                  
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
                      
                      {/* Subjects marks rendering */}
                      {subjects.map(subj => (
                        <td key={subj} style={{ textAlign: "center" }}>
                          {isEditing ? (
                            <input 
                              type="number"
                              className="marks-cell-input"
                              min="0"
                              max="100"
                              required
                              value={editMarks[subj]}
                              onChange={(e) => handleMarkChange(subj, e.target.value)}
                            />
                          ) : (
                            <span style={{ fontWeight: "500" }}>{termData.subjects[subj]}</span>
                          )}
                        </td>
                      ))}

                      {/* Calculations */}
                      <td style={{ textAlign: "center", fontWeight: "700" }}>
                        {termData.totalMarks}
                      </td>
                      <td style={{ textAlign: "center", fontWeight: "700", color: "var(--primary-color)" }}>
                        {termData.percentage}%
                      </td>
                      <td style={{ textAlign: "center", fontWeight: "bold" }}>
                        <span 
                          style={{ 
                            color: termData.grade === "A+" || termData.grade === "A" ? "var(--success-color)" : 
                                   termData.grade === "B" || termData.grade === "C" ? "var(--primary-color)" :
                                   termData.grade === "D" ? "var(--warning-color)" : "var(--danger-color)"
                          }}
                        >
                          {termData.grade}
                        </span>
                      </td>
                      <td style={{ textAlign: "center", fontWeight: "bold" }}>
                        <span className="badge badge-unmarked">#{termData.rank}</span>
                      </td>
                      <td className="no-print">
                        {isEditing ? (
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button 
                              className="btn btn-sm btn-success btn-icon-only"
                              onClick={() => handleSaveEdit(student.id)}
                            >
                              <Save size={14} />
                            </button>
                            <button 
                              className="btn btn-sm btn-secondary btn-icon-only"
                              onClick={handleCancelEdit}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            className="btn btn-sm btn-secondary btn-icon-only"
                            title="Edit Student"
                            onClick={() => handleStartEdit(student)}
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Subject Averages and Top Performers Visual charts */}
      {classStudents.length > 0 && (
        <div className="charts-grid">
          <div className="glass-panel">
            <div className="panel-header" style={{ marginBottom: "10px" }}>
              <span className="panel-title" style={{ fontSize: "1rem" }}>
                <BarChart2 size={18} style={{ color: "var(--primary-color)" }} />
                Class Subject Performance averages
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Average score for each subject in Class {selectedClass} (Term {selectedTerm}).
            </p>
            <BarChart 
              data={subjectAverages} 
              maxVal={100} 
            />
          </div>

          <div className="glass-panel">
            <div className="panel-header" style={{ marginBottom: "10px" }}>
              <span className="panel-title" style={{ fontSize: "1rem" }}>
                <Award size={18} style={{ color: "var(--warning-color)" }} />
                Class Performers Leaderboard
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Top 5 students in Class {selectedClass} (Term {selectedTerm}) based on total average.
            </p>
            <HorizontalBarChart 
              data={topPerformersInClass} 
              maxVal={100}
            />
          </div>
        </div>
      )}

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

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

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

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
              <button className="btn btn-secondary text-danger" style={{ borderColor: "rgba(239, 68, 68, 0.3)" }} onClick={() => handleStartEditProfile(selectedProfileStudent)}>
                Edit Details
              </button>
              <button className="btn btn-primary" onClick={() => setSelectedProfileStudent(null)}>Close Profile</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {isEditProfileOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <button className="modal-close" onClick={() => setIsEditProfileOpen(false)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Edit Student Profile</h3>
            
            <form onSubmit={handleSaveProfileSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  value={editProfileData.name}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Parent Name</label>
                <input 
                  type="text"
                  className="text-input"
                  required
                  value={editProfileData.parentName}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, parentName: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input 
                  type="tel"
                  className="text-input"
                  required
                  value={editProfileData.mobile}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, mobile: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <textarea 
                  className="text-input"
                  required
                  style={{ minHeight: "80px", resize: "vertical" }}
                  value={editProfileData.address}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsEditProfileOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default MarksView;
