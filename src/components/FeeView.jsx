import React, { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { CLASS_FEES } from "../data/mockData";
import { 
  IndianRupee, 
  Search, 
  CreditCard, 
  CheckCircle, 
  Printer, 
  History, 
  PlusCircle, 
  X 
} from "lucide-react";

export const FeeView = () => {
  const { students, addPayment, markTermPaid } = useContext(AppContext);

  const [selectedClass, setSelectedClass] = useState(5);
  const [selectedTerm, setSelectedTerm] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [paymentStudent, setPaymentStudent] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Online");

  const [receiptTx, setReceiptTx] = useState(null);
  const [receiptStudent, setReceiptStudent] = useState(null);
  const [receiptTerm, setReceiptTerm] = useState(null);

  const [historyStudent, setHistoryStudent] = useState(null);

  // Helper formatting currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  // Filter students for active class
  const classStudents = students.filter(s => s.class === Number(selectedClass));
  const filteredStudents = classStudents.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculations for active class & term
  const termFeeAmount = CLASS_FEES[selectedClass] / 4;

  let totalCollected = 0;
  let totalPending = 0;
  let paidStudentsCount = 0;
  let pendingStudentsCount = 0;

  // Let's calculate overall stats or active class/term stats?
  // Fee Dashboard Cards require:
  // - Total Collection (overall school collection)
  // - Pending Collection (overall school pending)
  // - Paid Students (count in class/term)
  // - Pending Students (count in class/term)
  // Let's compute them for the active class & active term, which is highly specific and useful, OR school-wide:
  // Let's calculate:
  // - Total Collection: Overall collected across school (sum of all terms/students).
  // - Pending Collection: Overall pending across school.
  // - Paid Students: Count of students in the SELECTED CLASS who have fully paid the active term.
  // - Pending Students: Count of students in the SELECTED CLASS who have pending/partial for the active term.
  
  // School-wide collections
  let schoolCollected = 0;
  let schoolTargeted = 0;
  students.forEach(s => {
    const studentTotalFee = CLASS_FEES[s.class];
    schoolTargeted += studentTotalFee;
    Object.values(s.feePayments).forEach(term => {
      schoolCollected += term.paid || 0;
    });
  });
  const schoolPending = schoolTargeted - schoolCollected;

  // Active Class counts for the active Term
  classStudents.forEach(s => {
    const termPayment = s.feePayments[selectedTerm] || { paid: 0, status: "Pending" };
    if (termPayment.status === "Paid") {
      paidStudentsCount++;
    } else {
      pendingStudentsCount++;
    }
  });

  const handleOpenPayment = (student) => {
    setPaymentStudent(student);
    const termPayment = student.feePayments[selectedTerm] || { paid: 0 };
    const maxPayable = termFeeAmount - termPayment.paid;
    setPaymentAmount(maxPayable);
  };

  const handleAddPaymentSubmit = (e) => {
    e.preventDefault();
    if (!paymentStudent || !paymentAmount) return;
    
    addPayment(paymentStudent.id, selectedTerm, Number(paymentAmount), paymentMethod);
    
    // Auto trigger receipt preview for this new payment
    const updatedStudent = students.find(s => s.id === paymentStudent.id);
    const termFee = CLASS_FEES[paymentStudent.class] / 4;
    
    // Create a mock transaction structure to display on receipt immediately
    const tempTx = {
      id: `tx_new_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      amount: Number(paymentAmount),
      method: paymentMethod
    };
    
    setReceiptTx(tempTx);
    setReceiptStudent(paymentStudent);
    setReceiptTerm(selectedTerm);
    
    // Close payment modal
    setPaymentStudent(null);
    setPaymentAmount("");
  };

  const handlePrintReceipt = (student, term) => {
    const termPayment = student.feePayments[term] || { paid: 0, history: [] };
    if (termPayment.history.length === 0) {
      alert("No payments recorded yet for this term!");
      return;
    }
    // Get the latest payment transaction to print
    const latestTx = termPayment.history[termPayment.history.length - 1];
    setReceiptTx(latestTx);
    setReceiptStudent(student);
    setReceiptTerm(term);
  };

  return (
    <div>
      {/* 1. Statistics Cards */}
      <div className="stats-grid">
        {/* Total School Collection */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Total Collection</span>
            <span className="stats-value" style={{ color: "var(--success-color)", fontSize: "1.35rem" }}>
              {formatCurrency(schoolCollected)}
            </span>
            <span className="stats-sub">All classes combined</span>
          </div>
          <div className="stats-icon-box bg-green-gradient">
            <IndianRupee size={24} />
          </div>
        </div>

        {/* Pending School Collection */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Pending Collection</span>
            <span className="stats-value" style={{ color: "var(--danger-color)", fontSize: "1.35rem" }}>
              {formatCurrency(schoolPending)}
            </span>
            <span className="stats-sub">Uncollected revenue</span>
          </div>
          <div className="stats-icon-box bg-danger-gradient" style={{ background: "linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.2))", color: "var(--danger-color)" }}>
            <IndianRupee size={24} />
          </div>
        </div>

        {/* Paid Students for Active Term */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Paid (Term {selectedTerm})</span>
            <span className="stats-value">{paidStudentsCount}</span>
            <span className="stats-sub">Students in Class {selectedClass}</span>
          </div>
          <div className="stats-icon-box bg-purple-gradient">
            <CheckCircle size={24} />
          </div>
        </div>

        {/* Pending Students for Active Term */}
        <div className="stats-card">
          <div className="stats-info">
            <span className="stats-label">Pending (Term {selectedTerm})</span>
            <span className="stats-value" style={{ color: "var(--warning-color)" }}>{pendingStudentsCount}</span>
            <span className="stats-sub">Partial / unpaid students</span>
          </div>
          <div className="stats-icon-box bg-amber-gradient">
            <CreditCard size={24} />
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
                  <option key={c} value={c}>Class {c} (₹{CLASS_FEES[c].toLocaleString()})</option>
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

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600", textAlign: "right" }}>Select Payment Term</label>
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

        {/* 3. Table of Students Fees */}
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student</th>
                <th>Total Term Fee</th>
                <th>Paid Amount</th>
                <th>Pending Amount</th>
                <th>Status</th>
                <th className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                    No students matching active filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => {
                  const termPayment = student.feePayments[selectedTerm] || { paid: 0, status: "Pending", history: [] };
                  const totalTermFee = termFeeAmount;
                  const paidAmt = termPayment.paid;
                  const pendingAmt = totalTermFee - paidAmt;
                  const status = termPayment.status;

                  return (
                    <tr key={student.id}>
                      <td style={{ fontWeight: "600" }}>#{student.rollNo}</td>
                      <td>
                        <div className="student-row-info">
                          <div className="student-avatar">
                            {student.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <span style={{ fontWeight: "600" }}>{student.name}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: "600" }}>{formatCurrency(totalTermFee)}</td>
                      <td style={{ fontWeight: "700", color: "var(--success-color)" }}>{formatCurrency(paidAmt)}</td>
                      <td style={{ fontWeight: "700", color: pendingAmt > 0 ? "var(--danger-color)" : "var(--text-muted)" }}>
                        {formatCurrency(pendingAmt)}
                      </td>
                      <td>
                        <span className={`badge ${
                          status === "Paid" ? "badge-paid" :
                          status === "Partial" ? "badge-partial" : "badge-pending"
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="no-print">
                        <div style={{ display: "flex", gap: "8px" }}>
                          {status !== "Paid" && (
                            <>
                              <button 
                                className="btn btn-sm btn-primary btn-icon-only"
                                title="Add Payment"
                                onClick={() => handleOpenPayment(student)}
                              >
                                <PlusCircle size={15} />
                              </button>
                              
                              <button 
                                className="btn btn-sm btn-success"
                                style={{ padding: "6px 12px", fontSize: "0.75rem" }}
                                onClick={() => markTermPaid(student.id, selectedTerm)}
                              >
                                Mark Paid
                              </button>
                            </>
                          )}
                          
                          {termPayment.history.length > 0 && (
                            <button 
                              className="btn btn-sm btn-secondary btn-icon-only"
                              title="Print Receipt"
                              onClick={() => handlePrintReceipt(student, selectedTerm)}
                            >
                              <Printer size={15} />
                            </button>
                          )}

                          <button 
                            className="btn btn-sm btn-secondary btn-icon-only"
                            title="View Timeline History"
                            onClick={() => setHistoryStudent(student)}
                          >
                            <History size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD PAYMENT */}
      {paymentStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setPaymentStudent(null)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Record Fee Payment</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "20px" }}>
              Adding payment for <strong>{paymentStudent.name}</strong> • Class {paymentStudent.class} • Term {selectedTerm}
            </p>

            <form onSubmit={handleAddPaymentSubmit}>
              <div className="form-group">
                <label>Term Target Fee</label>
                <div className="text-input" style={{ background: "rgba(0,0,0,0.05)", cursor: "not-allowed", fontWeight: "bold" }}>
                  {formatCurrency(termFeeAmount)}
                </div>
              </div>

              <div className="form-group">
                <label>Paid Already</label>
                <div className="text-input" style={{ background: "rgba(0,0,0,0.05)", cursor: "not-allowed", color: "var(--success-color)", fontWeight: "bold" }}>
                  {formatCurrency(paymentStudent.feePayments[selectedTerm]?.paid || 0)}
                </div>
              </div>

              <div className="form-group">
                <label>Payment Amount (₹)</label>
                <input 
                  type="number" 
                  className="text-input"
                  required
                  min="1"
                  max={termFeeAmount - (paymentStudent.feePayments[selectedTerm]?.paid || 0)}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Payment Method</label>
                <select 
                  className="select-input"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Online">Online Transfer</option>
                  <option value="Cash">Cash Deposit</option>
                  <option value="Card">Card Swipe</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "30px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setPaymentStudent(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Pay & Generate Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PRINT RECEIPT */}
      {receiptStudent && receiptTx && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "600px" }}>
            <button className="modal-close no-print" onClick={() => { setReceiptStudent(null); setReceiptTx(null); }}>
              <X size={18} />
            </button>
            <div className="invoice-print-container">
              <div className="invoice-print-body">
                <div className="invoice-header">
                  <div>
                    <div className="invoice-logo-title">AEGIS ACADEMY</div>
                    <p style={{ fontSize: "0.75rem", color: "#555" }}>12, University Road, Sector 5, Bangalore</p>
                    <p style={{ fontSize: "0.75rem", color: "#555" }}>Contact: info@aegisacademy.edu | +91 80 5550192</p>
                  </div>
                  <div className="invoice-meta">
                    <p><strong>Receipt #:</strong> {receiptTx.id}</p>
                    <p><strong>Date:</strong> {receiptTx.date}</p>
                  </div>
                </div>

                <div className="invoice-title">Official Fee Payment Receipt</div>

                <div className="invoice-details-grid">
                  <div>
                    <p><strong>Student Name:</strong> {receiptStudent.name}</p>
                    <p><strong>Class Enrolled:</strong> Class {receiptStudent.class}</p>
                    <p><strong>Roll Number:</strong> #{receiptStudent.rollNo}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p><strong>Academic Term:</strong> Term {receiptTerm}</p>
                    <p><strong>Payment Mode:</strong> {receiptTx.method}</p>
                    <p><strong>Database ID:</strong> {receiptStudent.id}</p>
                  </div>
                </div>

                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Term Fee Target</th>
                      <th>Previous Paid</th>
                      <th>Amount Paid Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Tuition Fees (Term {receiptTerm})</td>
                      <td>{formatCurrency(termFeeAmount)}</td>
                      <td>{formatCurrency((receiptStudent.feePayments[receiptTerm]?.paid || 0) - receiptTx.amount)}</td>
                      <td style={{ fontWeight: "bold" }}>{formatCurrency(receiptTx.amount)}</td>
                    </tr>
                    <tr className="invoice-total-row">
                      <td colSpan="3" style={{ textAlign: "right" }}>Total Paid in this Receipt:</td>
                      <td>{formatCurrency(receiptTx.amount)}</td>
                    </tr>
                    <tr>
                      <td colSpan="3" style={{ textAlign: "right" }}>Remaining Term Balance:</td>
                      <td style={{ color: "red", fontWeight: "bold" }}>
                        {formatCurrency(termFeeAmount - (receiptStudent.feePayments[receiptTerm]?.paid || 0))}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "50px", fontSize: "0.85rem" }}>
                  <div>
                    <p style={{ borderBottom: "1px solid #000", width: "150px", height: "40px" }}></p>
                    <p style={{ marginTop: "4px", color: "#555" }}>Authorized Signature</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ borderBottom: "1px solid #000", width: "150px", height: "40px", display: "inline-block" }}></p>
                    <p style={{ marginTop: "4px", color: "#555" }}>Parent/Depositor Signature</p>
                  </div>
                </div>

                <div className="invoice-footer-note">
                  This is a computer-generated fee acknowledgement receipt. No physical stamp required. Thank you.
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }} className="no-print">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => { setReceiptStudent(null); setReceiptTx(null); }}
              >
                Close Preview
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={() => window.print()}
              >
                <Printer size={15} />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: VIEW HISTORY */}
      {historyStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setHistoryStudent(null)}>
              <X size={18} />
            </button>
            <h3 className="modal-title">Fee Transaction Log</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "20px" }}>
              Payment ledger for <strong>{historyStudent.name}</strong> • Class {historyStudent.class}
            </p>

            <div className="history-list">
              {Object.keys(historyStudent.feePayments).every(termNum => historyStudent.feePayments[termNum].history.length === 0) ? (
                <div style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)" }}>
                  No payment transactions found in local storage.
                </div>
              ) : (
                [1, 2, 3, 4].map(termNum => {
                  const termPayment = historyStudent.feePayments[termNum] || { history: [] };
                  return termPayment.history.map((tx, idx) => (
                    <div key={`${termNum}_${idx}`} className="history-item">
                      <div className="history-meta">
                        <span style={{ fontWeight: "600" }}>Term {termNum} Payment</span>
                        <span className="history-date">{tx.date} • via {tx.method}</span>
                      </div>
                      <span className="history-amount">+{formatCurrency(tx.amount)}</span>
                    </div>
                  ));
                })
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "30px" }}>
              <button type="button" className="btn btn-primary" onClick={() => setHistoryStudent(null)}>Close Ledger</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default FeeView;
