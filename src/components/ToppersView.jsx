import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Award, Trophy, Star } from "lucide-react";

export const ToppersView = () => {
  const { students } = useContext(AppContext);
  const [selectedTerm, setSelectedTerm] = useState(1); // Default to Term 1

  // 1. Get Rank 1 student from each class (1 to 10) for the selected term
  const classToppers = [];
  for (let c = 1; c <= 10; c++) {
    const classStudents = students.filter(s => s.class === c);
    
    // Sort descending by total marks for selected term
    const sorted = [...classStudents].sort((a, b) => {
      const bMarks = b.termMarks[selectedTerm] || { totalMarks: 0 };
      const aMarks = a.termMarks[selectedTerm] || { totalMarks: 0 };
      return bMarks.totalMarks - aMarks.totalMarks;
    });

    if (sorted[0]) {
      classToppers.push(sorted[0]);
    }
  }

  // Sort class toppers to find overall school topper for selected term
  const overallTopper = [...classToppers]
    .sort((a, b) => {
      const bMarks = b.termMarks[selectedTerm] || { percentage: 0 };
      const aMarks = a.termMarks[selectedTerm] || { percentage: 0 };
      return bMarks.percentage - aMarks.percentage;
    })[0];

  return (
    <div>
      {/* Term Selector Panel */}
      <div className="glass-panel" style={{ marginBottom: "25px", padding: "16px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <span style={{ fontSize: "0.95rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
            <Award size={18} style={{ color: "var(--primary-color)" }} />
            Select Evaluation Term
          </span>
          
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
                onClick={() => setSelectedTerm(termNum)}
              >
                Term {termNum}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. Overall School Topper Featured Section */}
      {overallTopper && overallTopper.termMarks[selectedTerm]?.totalMarks > 0 ? (
        <div className="overall-topper-card">
          <div className="overall-topper-details">
            <div className="overall-topper-avatar-box">
              <Trophy className="topper-crown" size={32} />
              <div className="overall-topper-avatar">
                {overallTopper.name.split(" ").map(n => n[0]).join("")}
              </div>
            </div>

            <div className="overall-topper-info">
              <div className="badge-gold">
                <Star size={14} fill="#D97706" />
                OVERALL TO COMPETE - TERM {selectedTerm} TOPPER
              </div>
              <h2>{overallTopper.name}</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", fontWeight: "500", marginTop: "2px" }}>
                Class {overallTopper.class} • Roll Number #{overallTopper.rollNo}
              </p>

              <div className="overall-topper-metrics">
                <div className="metric-item">
                  <span className="metric-val">{overallTopper.termMarks[selectedTerm]?.percentage}%</span>
                  <span className="metric-label">Percentage</span>
                </div>
                <div className="metric-item" style={{ borderLeft: "1px solid var(--glass-border-color)", paddingLeft: "25px" }}>
                  <span className="metric-val">{overallTopper.termMarks[selectedTerm]?.totalMarks} / 600</span>
                  <span className="metric-label">Total Marks</span>
                </div>
                <div className="metric-item" style={{ borderLeft: "1px solid var(--glass-border-color)", paddingLeft: "25px" }}>
                  <span className="metric-val" style={{ color: "var(--secondary-color)" }}>Grade {overallTopper.termMarks[selectedTerm]?.grade}</span>
                  <span className="metric-label">Evaluation</span>
                </div>
              </div>
            </div>
          </div>

          <div className="overall-topper-right">
            <div className="trophy-badge-container">
              <Trophy size={42} />
            </div>
            <span style={{ fontSize: "0.75rem", fontWeight: "700", color: "#D97706", marginTop: "10px", letterSpacing: "1px" }}>
              TERM {selectedTerm} CHAMPION
            </span>
          </div>
        </div>
      ) : (
        <div className="glass-panel" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
          No academic evaluations recorded for Term {selectedTerm} yet. Navigate to Marks Entry to insert grades.
        </div>
      )}

      {/* 2. Grid of Class-wise Toppers */}
      {classToppers.some(t => t.termMarks[selectedTerm]?.totalMarks > 0) && (
        <>
          <h3 style={{ fontSize: "1.2rem", fontWeight: "700", marginBottom: "20px", marginTop: "10px" }}>
            Class Toppers (Classes 1st - 10th) - Term {selectedTerm}
          </h3>

          <div className="toppers-grid">
            {classToppers
              .filter(topper => topper.termMarks[selectedTerm]?.totalMarks > 0)
              .map((topper) => {
                const isOverall = overallTopper && topper.id === overallTopper.id;
                const details = topper.termMarks[selectedTerm];
                
                return (
                  <div 
                    key={topper.id} 
                    className="topper-card"
                    style={{
                      background: isOverall ? "linear-gradient(135deg, var(--card-bg), rgba(245, 158, 11, 0.08))" : "var(--card-bg)",
                      borderColor: isOverall ? "#F59E0B" : "var(--glass-border-color)"
                    }}
                  >
                    <div className="topper-card-rank-badge">
                      #1
                    </div>

                    <div className="topper-card-class">
                      Class {topper.class}
                    </div>

                    <div 
                      className="topper-card-avatar"
                      style={{
                        background: isOverall 
                          ? "linear-gradient(135deg, #F59E0B, #D97706)" 
                          : "linear-gradient(135deg, var(--primary-color), var(--secondary-color))"
                      }}
                    >
                      {topper.name.split(" ").map(n => n[0]).join("")}
                    </div>

                    <h4 className="topper-card-name">{topper.name}</h4>
                    
                    <div className="topper-card-metrics">
                      <div>
                        <div style={{ fontSize: "1rem", fontWeight: "700", color: "var(--primary-color)" }}>
                          {details.percentage}%
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                          Avg Score
                        </div>
                      </div>

                      <div style={{ borderLeft: "1px solid var(--glass-border-color)", paddingLeft: "12px" }}>
                        <div style={{ fontSize: "1rem", fontWeight: "700", color: "var(--text-color)" }}>
                          {details.totalMarks}
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                          Marks
                        </div>
                      </div>
                    </div>

                    {isOverall && (
                      <div 
                        style={{ 
                          position: "absolute", 
                          bottom: 0, 
                          left: 0, 
                          right: 0, 
                          background: "#F59E0B", 
                          color: "#000", 
                          fontSize: "0.7rem", 
                          fontWeight: "700",
                          padding: "3px 0",
                          letterSpacing: "0.5px"
                        }}
                      >
                        TERM CHAMPION
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </>
      )}
    </div>
  );
};
export default ToppersView;
