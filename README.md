# Aegis Academy - Administrative Board Management System

A high-fidelity, responsive, glassmorphic single-page administrative management application for Aegis Academy. This portal provides administrators with full visual and programmatic oversight of academic grades, daily attendance ledgers, term fee structures, student/teacher directories, and rank honor boards.

---

## 🌟 Visual Theme & Design Systems

The design system incorporates modern web layout patterns using custom CSS variables supporting a native **Light/Dark theme toggle**:
- **Design Paradigm**: Glassmorphic card surfaces (`backdrop-filter: blur(12px)`) with subtle double-glow accents.
- **Micro-Animations**: Hover-elevations on cards, glowing active navigation buttons, slide-in lists, and trophy triggers.
- **Typography**: The geometric geometric 'Poppins' typeface is imported dynamically from Google Fonts for uniform layout scale.
- **Hardware Acceleration**: GPU-backed view entrances (`@keyframes view-slide-up`) for fluid tab transitions.

---

## 🚀 Key Modules & System Architecture

### 1. Admin Dashboard
- **Consolidated Metrics**: Real-time counters showing enrolled student rosters, active courses, and today's attendance percentages.
- **Visual Analytics**: Interactive, lightweight SVGs for Class Performance (Academic Averages) and Fee Collection statuses.
- **Honor Board Teaser**: Gilded cards displaying the top 3 scholars across all grades.
- **Attendance Audit**: Daily check summaries (Present, Absent, Holiday, Unmarked alerts).

### 2. Daily Attendance Register
- **Roster Toggles**: Double-state selectors (Present: Green, Absent: Red, Holiday: Orange) that persist status updates instantly.
- **Add Record Portal**: Directly add new entries. Pre-populates default scores (0s) and billing splits to keep data integrity.
- **Delete & Re-sequence**: Permanent deletion triggers ascending roll number adjustments to prevent index fragmentation.

### 3. Marks Entry & Gradebook
- **Interactive Grid**: Edit names or grades (English, Math, Science, Social, Hindi, Computer) inline.
- **Automatic Ranks**: Real-time rank compilation and grade evaluation (A+ to F) on update.
- **Distribution Charts**: Horizontal and vertical SVG charts showing subject performance and the Top 5 leaderboard.

### 4. Fee Management & Invoices
- **Four Term Allocation**: Fee ledger split by Term (each equal to 25% of total class fees).
- **History Ledger**: Track paid transactions, pending balance accounts, and payment methods (Online, Cash, Card).
- **Printable Invoices**: Generate a high-fidelity bill receipt and open the print dialog (the sidebar automatically collapses in print layouts).

### 5. Academic Honor Board
- **Class Valedictorians**: Automatic compilation of the Rank 1 scholar from each of the 10 classes.
- **Overall Topper Award**: Gold medal certificate celebrating the school average champion.

### 6. Teacher & Faculty Management
- **Subject Specialization Directory**: Cards detailing email registers, classes, contact phone lines, and home addresses.
- **Faculty Shift Register**: Track daily attendance lists for teachers independently.

---

## 🛠️ Technology Stack & Dev Guide

- **Runtime Engine**: Node.js & React 18+
- **Bundler & Dev Server**: Vite 6+
- **Styling Core**: Vanilla CSS with customized variable mappings in `index.css`
- **Icon Index**: Lucide React

### Development Execution
To start the local development server:
```bash
npm install
npm run dev
```

### Production Build compilation
To build static production-ready files in the `dist/` directory:
```bash
npm run build
```

---

## 🔒 Administrative Access Credentials

The portal implements simulated login gateways. Use the following details on the Lock Screen:
- **Username**: `admin`
- **Password**: `admin123`
*(Signing out clears active session indices from browser storage).*

---

## 💾 Database Seeding & Persistence

All database operations reside within browser-persisted local storage layers:
- `school_students_db` (100 student records across classes 1-10)
- `school_teachers_db` (15 active teacher profiles)
- `school_attendance_db` (5 days of daily attendance history)
- `school_admin_auth` (simulated board session key)
