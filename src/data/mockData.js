// Class Fees Configuration
export const CLASS_FEES = {
  1: 50000,
  2: 48000,
  3: 46000,
  4: 44000,
  5: 42000,
  6: 40000,
  7: 38000,
  8: 36000,
  9: 34000,
  10: 32000
};

// Student name templates for classes 1-10
const STUDENT_NAMES_BY_CLASS = {
  1: ["Aarav Mehta", "Ishaan Patel", "Kabir Sharma", "Diya Iyer", "Ananya Rao", "Vivaan Joshi", "Aditya Gupta", "Saisha Nair", "Kiara Verma", "Reyansh Sen"],
  2: ["Dhruv Saxena", "Myra Kapoor", "Krishna Reddy", "Riya Choudhury", "Parth Mishra", "Avani Deshmukh", "Devansh Trivedi", "Anya Malhotra", "Rohan Bhat", "Samaira Roy"],
  3: ["Shaurya Pandey", "Tanvi Joshi", "Atharv Kulkarni", "Ira Bose", "Veer Mahajan", "Prisha Singhal", "Arush Dutta", "Sana Sheikh", "Siddharth Shah", "Navya Goel"],
  4: ["Kabir Malhotra", "Saanvi Chawla", "Vivaan Nair", "Zara Hashmi", "Arjun Fernandez", "Anika Menon", "Reyansh Prasad", "Diya Mukherjee", "Aaryan Yadav", "Kiara Kapoor"],
  5: ["Rahul Kumar", "Priya Sharma", "Arjun Reddy", "Sneha Patel", "Kiran Rao", "Sai Teja", "Anjali Singh", "Rohit Verma", "Kavya Gupta", "Vishal Kumar"],
  6: ["Yuvan Das", "Riya Sen", "Ishaan Nair", "Amaira Gill", "Madhav Nair", "Meera Pillai", "Advait Kulkarni", "Tara Varma", "Aryan D'Souza", "Diya Mathew"],
  7: ["Yash Vardhan", "Ridhima Pandey", "Vivaan Saxena", "Siya Khanna", "Kshitij Deshpande", "Myra Singhal", "Darsh Agarwal", "Ishita Roy", "Ranveer Singh", "Avani Patil"],
  8: ["Ishaan Chatterjee", "Shanaya Kapoor", "Neil D'Cruz", "Ananya Mishra", "Samar Chauhan", "Kiara Bansal", "Advik Bhatia", "Kashvi Sharma", "Tanishq Joshi", "Prisha Roy"],
  9: ["Reyansh Aggarwal", "Saanvi Hegde", "Aryan Sinha", "Aanya Dwivedi", "Shaurya Kaushik", "Tanvi Grover", "Armaan Malik", "Riya Thakur", "Kabir Khanna", "Ishita Dutta"],
  10: ["Dev Shah", "Tara Sen", "Arjun Malhotra", "Ananya Das", "Krish Singhal", "Siya Kapoor", "Neil Joshi", "Diya Nair", "Raghav Saxena", "Myra Goel"]
};

// Function to generate random marks for all 4 terms
const generateRandomTermMarks = () => {
  const subjects = ["English", "Mathematics", "Science", "Social", "Hindi", "Computer"];
  const termMarks = {};
  
  for (let term = 1; term <= 4; term++) {
    const subjectsMarks = {};
    subjects.forEach(subject => {
      if (term === 1 || term === 2) {
        // Seed realistic marks for completed terms (55 to 99)
        subjectsMarks[subject] = Math.floor(Math.random() * 45) + 55;
      } else {
        // Seeding unconducted Term 3 and 4 as 0
        subjectsMarks[subject] = 0;
      }
    });
    termMarks[term] = {
      subjects: subjectsMarks,
      totalMarks: 0,
      percentage: 0,
      grade: "F",
      rank: 10
    };
  }
  return termMarks;
};

// Function to generate random fee payment history
const generateRandomFees = (classNum) => {
  const totalFee = CLASS_FEES[classNum];
  const termFee = totalFee / 4;
  
  const paymentHistory = {};
  
  // Term 1
  const t1Rand = Math.random();
  if (t1Rand > 0.15) {
    paymentHistory[1] = {
      paid: termFee,
      status: "Paid",
      history: [{ id: `tx_${classNum}_1_1`, date: "2026-04-12", amount: termFee, method: "Online" }]
    };
  } else if (t1Rand > 0.05) {
    paymentHistory[1] = {
      paid: termFee / 2,
      status: "Partial",
      history: [{ id: `tx_${classNum}_1_2`, date: "2026-04-15", amount: termFee / 2, method: "Cash" }]
    };
  } else {
    paymentHistory[1] = {
      paid: 0,
      status: "Pending",
      history: []
    };
  }

  // Term 2
  const t2Rand = Math.random();
  if (t2Rand > 0.4) {
    paymentHistory[2] = {
      paid: termFee,
      status: "Paid",
      history: [{ id: `tx_${classNum}_2_1`, date: "2026-05-10", amount: termFee, method: "Card" }]
    };
  } else if (t2Rand > 0.15) {
    paymentHistory[2] = {
      paid: termFee / 2,
      status: "Partial",
      history: [{ id: `tx_${classNum}_2_2`, date: "2026-05-18", amount: termFee / 2, method: "Online" }]
    };
  } else {
    paymentHistory[2] = {
      paid: 0,
      status: "Pending",
      history: []
    };
  }

  // Term 3
  const t3Rand = Math.random();
  if (t3Rand > 0.7) {
    paymentHistory[3] = {
      paid: termFee,
      status: "Paid",
      history: [{ id: `tx_${classNum}_3_1`, date: "2026-06-02", amount: termFee, method: "Online" }]
    };
  } else if (t3Rand > 0.4) {
    paymentHistory[3] = {
      paid: termFee / 2,
      status: "Partial",
      history: [{ id: `tx_${classNum}_3_2`, date: "2026-06-05", amount: termFee / 2, method: "Cash" }]
    };
  } else {
    paymentHistory[3] = {
      paid: 0,
      status: "Pending",
      history: []
    };
  }

  // Term 4
  const t4Rand = Math.random();
  if (t4Rand > 0.9) {
    paymentHistory[4] = {
      paid: termFee,
      status: "Paid",
      history: [{ id: `tx_${classNum}_4_1`, date: "2026-06-09", amount: termFee, method: "Online" }]
    };
  } else if (t4Rand > 0.8) {
    paymentHistory[4] = {
      paid: termFee / 2,
      status: "Partial",
      history: [{ id: `tx_${classNum}_4_2`, date: "2026-06-10", amount: termFee / 2, method: "Online" }]
    };
  } else {
    paymentHistory[4] = {
      paid: 0,
      status: "Pending",
      history: []
    };
  }

  return paymentHistory;
};

// Main generator function
// Teacher database seed data
export const MOCK_TEACHERS = [
  { id: "tch_1", name: "Mrs. Kavita Sen", subject: "English", assignedClass: 1, mobile: "+91 98765 43211", email: "kavita.sen@aegisacademy.edu", address: "12, Ring Road, Bangalore" },
  { id: "tch_2", name: "Mr. Rajesh Mehta", subject: "Mathematics", assignedClass: 2, mobile: "+91 98765 43212", email: "rajesh.mehta@aegisacademy.edu", address: "45, Residency Road, Bangalore" },
  { id: "tch_3", name: "Dr. Ananya Rao", subject: "Science", assignedClass: 3, mobile: "+91 98765 43213", email: "ananya.rao@aegisacademy.edu", address: "78, Palace Road, Bangalore" },
  { id: "tch_4", name: "Mrs. Ira Bose", subject: "Social", assignedClass: 4, mobile: "+91 98765 43214", email: "ira.bose@aegisacademy.edu", address: "90, Richmond Road, Bangalore" },
  { id: "tch_5", name: "Mr. Amit Shah", subject: "Hindi", assignedClass: 5, mobile: "+91 98765 43215", email: "amit.shah@aegisacademy.edu", address: "112, Commercial Street, Bangalore" },
  { id: "tch_6", name: "Ms. Zara Hashmi", subject: "Computer", assignedClass: 6, mobile: "+91 98765 43216", email: "zara.hashmi@aegisacademy.edu", address: "34, Koramangala, Bangalore" },
  { id: "tch_7", name: "Mr. Neil D'Cruz", subject: "Science", assignedClass: 7, mobile: "+91 98765 43217", email: "neil.dcruz@aegisacademy.edu", address: "56, Indiranagar, Bangalore" },
  { id: "tch_8", name: "Mrs. Kiara Kapoor", subject: "English", assignedClass: 8, mobile: "+91 98765 43218", email: "kiara.kapoor@aegisacademy.edu", address: "72, Jayanagar, Bangalore" },
  { id: "tch_9", name: "Dr. Yuvan Das", subject: "Mathematics", assignedClass: 9, mobile: "+91 98765 43219", email: "yuvan.das@aegisacademy.edu", address: "88, Whitefield, Bangalore" },
  { id: "tch_10", name: "Mrs. Sneha Patel", subject: "Computer", assignedClass: 10, mobile: "+91 98765 43220", email: "sneha.patel@aegisacademy.edu", address: "104, Electronic City, Bangalore" }
];

// Main generator function
export const generateInitialData = () => {
  const students = [];
  
  // 1. Generate 100 students
  for (let classNum = 1; classNum <= 10; classNum++) {
    const names = STUDENT_NAMES_BY_CLASS[classNum];
    names.forEach((name, idx) => {
      const studentId = `std_${classNum}_${idx + 1}`;
      const termMarks = generateRandomTermMarks();
      const fees = generateRandomFees(classNum);
      const mobile = `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`;
      const parentName = `${name.split(" ")[0]}'s Parent`;
      const address = `${idx + 12}, Main Road, Sector ${classNum}, Bangalore`;
      
      students.push({
        id: studentId,
        name,
        class: classNum,
        rollNo: idx + 1,
        mobile,
        parentName,
        address,
        termMarks,
        feePayments: fees
      });
    });
  }

  // 2. Generate attendance history for last 5 weekdays (excluding weekends)
  const dates = ["2026-06-05", "2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11"];
  const attendance = {};

  dates.forEach(date => {
    attendance[date] = {};
    students.forEach(student => {
      const rand = Math.random();
      let status = "Present";
      if (rand > 0.95) {
        status = "Holiday";
      } else if (rand > 0.85) {
        status = "Absent";
      }
      attendance[date][student.id] = status;
    });
  });

  return { students, attendance, teachers: MOCK_TEACHERS };
};
