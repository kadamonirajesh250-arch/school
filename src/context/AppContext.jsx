import React, { createContext, useState, useEffect } from "react";
import { generateInitialData, CLASS_FEES } from "../data/mockData";

export const AppContext = createContext();

// Helper to calculate total, percentage, grade, and class ranks per term
const calculateRanksAndGrades = (studentsList) => {
  let updated = studentsList.map(s => {
    const newTermMarks = { ...s.termMarks };
    
    for (let term = 1; term <= 4; term++) {
      const subjects = newTermMarks[term]?.subjects || { English: 0, Mathematics: 0, Science: 0, Social: 0, Hindi: 0, Computer: 0 };
      const total = Object.values(subjects).reduce((sum, val) => sum + (Number(val) || 0), 0);
      const percentage = Number((total / 6).toFixed(1)); // out of 600
      let grade = "F";
      if (percentage >= 90) grade = "A+";
      else if (percentage >= 80) grade = "A";
      else if (percentage >= 70) grade = "B";
      else if (percentage >= 60) grade = "C";
      else if (percentage >= 50) grade = "D";
      
      newTermMarks[term] = {
        ...newTermMarks[term],
        subjects,
        totalMarks: total,
        percentage,
        grade,
        rank: newTermMarks[term]?.rank || 10
      };
    }

    return {
      ...s,
      termMarks: newTermMarks
    };
  });

  // Calculate ranks per class (1 to 10) for each of the 4 terms
  for (let term = 1; term <= 4; term++) {
    for (let c = 1; c <= 10; c++) {
      const classStudents = updated.filter(s => s.class === c);
      // Sort descending by total marks for this term
      classStudents.sort((a, b) => (b.termMarks[term]?.totalMarks || 0) - (a.termMarks[term]?.totalMarks || 0));
      classStudents.forEach((student, index) => {
        const mainIdx = updated.findIndex(s => s.id === student.id);
        updated[mainIdx].termMarks[term].rank = index + 1;
      });
    }
  }
  return updated;
};

export const AppProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [teachers, setTeachers] = useState([]);
  const [teacherAttendance, setTeacherAttendance] = useState({});
  
  // Initialize current date dynamically based on local timezone date
  const [currentDate, setCurrentDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const localToday = `${year}-${month}-${day}`;
    return localStorage.getItem("school_current_date") || localToday;
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(true); // Default to Dark Mode for premium aesthetics

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("school_admin_auth") === "true";
  });

  const login = (username, password) => {
    if (username.toLowerCase() === "admin" && password === "admin123") {
      setIsAuthenticated(true);
      localStorage.setItem("school_admin_auth", "true");
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem("school_admin_auth", "false");
  };

  // Persist current date to localStorage when it changes
  useEffect(() => {
    if (currentDate) {
      localStorage.setItem("school_current_date", currentDate);
    }
  }, [currentDate]);

  // Load initial data
  useEffect(() => {
    const savedStudents = localStorage.getItem("school_students");
    const savedAttendance = localStorage.getItem("school_attendance");
    const savedTeachers = localStorage.getItem("school_teachers");
    const savedTeacherAttendance = localStorage.getItem("school_teacher_attendance");
    const savedDarkMode = localStorage.getItem("school_dark_mode");

    let initialStudents;
    let initialAttendance;
    let initialTeachers;
    let initialTeacherAttendance = {};

    if (savedStudents && savedAttendance) {
      const parsedStudents = JSON.parse(savedStudents);
      const parsedAttendance = JSON.parse(savedAttendance);

      // Verify if the saved data has the new 4-term schema AND student contact info, otherwise reset
      if (parsedStudents.length > 0 && parsedStudents[0].termMarks && parsedStudents[0].mobile) {
        initialStudents = parsedStudents;
        initialAttendance = parsedAttendance;
      } else {
        const mockData = generateInitialData();
        initialStudents = calculateRanksAndGrades(mockData.students);
        initialAttendance = mockData.attendance;
        
        localStorage.setItem("school_students", JSON.stringify(initialStudents));
        localStorage.setItem("school_attendance", JSON.stringify(initialAttendance));
      }
    } else {
      const mockData = generateInitialData();
      initialStudents = calculateRanksAndGrades(mockData.students);
      initialAttendance = mockData.attendance;
      
      localStorage.setItem("school_students", JSON.stringify(initialStudents));
      localStorage.setItem("school_attendance", JSON.stringify(initialAttendance));
    }

    if (savedTeachers) {
      initialTeachers = JSON.parse(savedTeachers);
    } else {
      const mockData = generateInitialData();
      initialTeachers = mockData.teachers || [];
      localStorage.setItem("school_teachers", JSON.stringify(initialTeachers));
    }

    if (savedTeacherAttendance) {
      initialTeacherAttendance = JSON.parse(savedTeacherAttendance);
    } else {
      // Seed some random teacher attendance for the last 5 days
      const dates = ["2026-06-05", "2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11"];
      dates.forEach(date => {
        initialTeacherAttendance[date] = {};
        initialTeachers.forEach(t => {
          initialTeacherAttendance[date][t.id] = Math.random() > 0.08 ? "Present" : "Absent";
        });
      });
      localStorage.setItem("school_teacher_attendance", JSON.stringify(initialTeacherAttendance));
    }

    setStudents(initialStudents);
    setAttendance(initialAttendance);
    setTeachers(initialTeachers);
    setTeacherAttendance(initialTeacherAttendance);

    if (savedDarkMode !== null) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // Update theme on body element
  useEffect(() => {
    localStorage.setItem("school_dark_mode", JSON.stringify(darkMode));
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  // Sync state to local storage when state changes
  const saveToLocalStorage = (newStudents, newAttendance, newTeachers, newTeacherAttendance) => {
    if (newStudents) {
      localStorage.setItem("school_students", JSON.stringify(newStudents));
      setStudents(newStudents);
    }
    if (newAttendance) {
      localStorage.setItem("school_attendance", JSON.stringify(newAttendance));
      setAttendance(newAttendance);
    }
    if (newTeachers) {
      localStorage.setItem("school_teachers", JSON.stringify(newTeachers));
      setTeachers(newTeachers);
    }
    if (newTeacherAttendance) {
      localStorage.setItem("school_teacher_attendance", JSON.stringify(newTeacherAttendance));
      setTeacherAttendance(newTeacherAttendance);
    }
  };

  // 1. Attendance functions
  const markAttendance = (studentId, status) => {
    const newAttendance = {
      ...attendance,
      [currentDate]: {
        ...(attendance[currentDate] || {}),
        [studentId]: status
      }
    };
    saveToLocalStorage(null, newAttendance);
  };

  const markAllPresent = (classNum) => {
    const classStudents = students.filter(s => s.class === classNum);
    const dateAttendance = { ...(attendance[currentDate] || {}) };
    
    classStudents.forEach(student => {
      dateAttendance[student.id] = "Present";
    });

    const newAttendance = {
      ...attendance,
      [currentDate]: dateAttendance
    };
    saveToLocalStorage(null, newAttendance);
  };

  // 2. Fee functions
  const addPayment = (studentId, termNum, amount, method) => {
    const amountNum = Number(amount) || 0;
    const updatedStudents = students.map(s => {
      if (s.id !== studentId) return s;

      const termFee = CLASS_FEES[s.class] / 4;
      const currentTerm = s.feePayments[termNum] || { paid: 0, status: "Pending", history: [] };
      const newPaid = Math.min(termFee, currentTerm.paid + amountNum);
      let newStatus = "Pending";
      
      if (newPaid >= termFee) {
        newStatus = "Paid";
      } else if (newPaid > 0) {
        newStatus = "Partial";
      }

      const newHistory = [
        ...currentTerm.history,
        {
          id: `tx_${Date.now()}`,
          date: currentDate,
          amount: amountNum,
          method: method
        }
      ];

      return {
        ...s,
        feePayments: {
          ...s.feePayments,
          [termNum]: {
            paid: newPaid,
            status: newStatus,
            history: newHistory
          }
        }
      };
    });

    saveToLocalStorage(updatedStudents, null);
  };

  const markTermPaid = (studentId, termNum) => {
    const updatedStudents = students.map(s => {
      if (s.id !== studentId) return s;

      const termFee = CLASS_FEES[s.class] / 4;
      const currentTerm = s.feePayments[termNum] || { paid: 0, status: "Pending", history: [] };
      const needed = termFee - currentTerm.paid;
      
      if (needed <= 0) return s;

      const newHistory = [
        ...currentTerm.history,
        {
          id: `tx_${Date.now()}`,
          date: currentDate,
          amount: needed,
          method: "Cash"
        }
      ];

      return {
        ...s,
        feePayments: {
          ...s.feePayments,
          [termNum]: {
            paid: termFee,
            status: "Paid",
            history: newHistory
          }
        }
      };
    });

    saveToLocalStorage(updatedStudents, null);
  };

  // 3. Marks functions
  const updateMarks = (studentId, termNum, newMarks) => {
    let updatedStudents = students.map(s => {
      if (s.id !== studentId) return s;
      
      const parsedSubjects = {};
      Object.keys(newMarks).forEach(subject => {
        const score = newMarks[subject];
        parsedSubjects[subject] = score === "" ? 0 : Math.min(100, Math.max(0, Number(score) || 0));
      });

      return {
        ...s,
        termMarks: {
          ...s.termMarks,
          [termNum]: {
            ...s.termMarks[termNum],
            subjects: parsedSubjects
          }
        }
      };
    });

    // Recalculate totals, percentage, grade, ranks across all terms
    updatedStudents = calculateRanksAndGrades(updatedStudents);
    saveToLocalStorage(updatedStudents, null);
  };

  // 4. Student Management functions
  const addStudent = (name, classNum, mobile, parentName, address) => {
    const classNumVal = Number(classNum);
    const classStudents = students.filter(s => s.class === classNumVal);
    const nextRollNo = classStudents.length + 1;
    const studentId = `std_${classNumVal}_${Date.now()}`;
    
    // Generate default empty term marks (all subjects 0)
    const subjects = ["English", "Mathematics", "Science", "Social", "Hindi", "Computer"];
    const termMarks = {};
    for (let term = 1; term <= 4; term++) {
      const subjectsMarks = {};
      subjects.forEach(subject => {
        subjectsMarks[subject] = 0;
      });
      termMarks[term] = {
        subjects: subjectsMarks,
        totalMarks: 0,
        percentage: 0,
        grade: "F",
        rank: classStudents.length + 1
      };
    }

    // Generate default fee payments (all terms pending)
    const feePayments = {};
    for (let term = 1; term <= 4; term++) {
      feePayments[term] = {
        paid: 0,
        status: "Pending",
        history: []
      };
    }

    const newStudent = {
      id: studentId,
      name,
      class: classNumVal,
      rollNo: nextRollNo,
      mobile: mobile || `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
      parentName: parentName || `${name.split(" ")[0]}'s Parent`,
      address: address || `Bangalore, Karnataka`,
      termMarks,
      feePayments
    };

    let updatedStudents = [...students, newStudent];
    // Recalculate ranks/grades in case we added to the active class
    updatedStudents = calculateRanksAndGrades(updatedStudents);
    saveToLocalStorage(updatedStudents, null);
  };

  const updateStudentDetails = (studentId, updatedData) => {
    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        return { 
          ...s, 
          name: updatedData.name,
          mobile: updatedData.mobile,
          parentName: updatedData.parentName,
          address: updatedData.address
        };
      }
      return s;
    });
    saveToLocalStorage(updatedStudents, null);
  };

  const deleteStudent = (studentId) => {
    let updatedStudents = students.filter(s => s.id !== studentId);
    
    // Re-sequence roll numbers for all classes to prevent gaps
    for (let c = 1; c <= 10; c++) {
      const classStudents = updatedStudents.filter(s => s.class === c);
      // Sort by existing roll number to maintain original relative order
      classStudents.sort((a, b) => a.rollNo - b.rollNo);
      classStudents.forEach((student, index) => {
        const mainIdx = updatedStudents.findIndex(s => s.id === student.id);
        if (mainIdx !== -1) {
          updatedStudents[mainIdx].rollNo = index + 1;
        }
      });
    }

    // Recalculate ranks/grades to adjust class ranks
    updatedStudents = calculateRanksAndGrades(updatedStudents);
    
    // Clean up attendance records
    const updatedAttendance = { ...attendance };
    Object.keys(updatedAttendance).forEach(date => {
      if (updatedAttendance[date] && updatedAttendance[date][studentId]) {
        delete updatedAttendance[date][studentId];
      }
    });

    saveToLocalStorage(updatedStudents, updatedAttendance);
  };

  // 5. Teacher functions
  const addTeacher = (name, subject, assignedClass, mobile, email, address) => {
    const teacherId = `tch_${Date.now()}`;
    const newTeacher = {
      id: teacherId,
      name,
      subject,
      assignedClass: Number(assignedClass) || 1,
      mobile: mobile || `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@aegisacademy.edu`,
      address: address || `Bangalore, Karnataka`
    };
    const updatedTeachers = [...teachers, newTeacher];
    saveToLocalStorage(null, null, updatedTeachers, null);
  };

  const updateTeacher = (teacherId, updatedData) => {
    const updatedTeachers = teachers.map(t => {
      if (t.id === teacherId) {
        return { 
          ...t, 
          name: updatedData.name,
          subject: updatedData.subject,
          assignedClass: Number(updatedData.assignedClass),
          mobile: updatedData.mobile,
          email: updatedData.email,
          address: updatedData.address
        };
      }
      return t;
    });
    saveToLocalStorage(null, null, updatedTeachers, null);
  };

  const deleteTeacher = (teacherId) => {
    const updatedTeachers = teachers.filter(t => t.id !== teacherId);
    
    // Clean up teacher attendance records
    const updatedAttendance = { ...teacherAttendance };
    Object.keys(updatedAttendance).forEach(date => {
      if (updatedAttendance[date] && updatedAttendance[date][teacherId]) {
        delete updatedAttendance[date][teacherId];
      }
    });

    saveToLocalStorage(null, null, updatedTeachers, updatedAttendance);
  };

  const markTeacherAttendance = (teacherId, status) => {
    const newAttendance = {
      ...teacherAttendance,
      [currentDate]: {
        ...(teacherAttendance[currentDate] || {}),
        [teacherId]: status
      }
    };
    saveToLocalStorage(null, null, null, newAttendance);
  };

  // Reset helper to test/clear data
  const resetAllData = () => {
    localStorage.removeItem("school_students");
    localStorage.removeItem("school_attendance");
    localStorage.removeItem("school_teachers");
    localStorage.removeItem("school_teacher_attendance");
    const mockData = generateInitialData();
    const initStudents = calculateRanksAndGrades(mockData.students);
    const initAttendance = mockData.attendance;
    const initTeachers = mockData.teachers;
    saveToLocalStorage(initStudents, initAttendance, initTeachers, {});
  };

  return (
    <AppContext.Provider
      value={{
        students,
        attendance,
        teachers,
        teacherAttendance,
        currentDate,
        setCurrentDate,
        activeTab,
        setActiveTab,
        darkMode,
        setDarkMode,
        markAttendance,
        markAllPresent,
        addPayment,
        markTermPaid,
        updateMarks,
        addStudent,
        updateStudentDetails,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        markTeacherAttendance,
        resetAllData,
        isAuthenticated,
        login,
        logout
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
