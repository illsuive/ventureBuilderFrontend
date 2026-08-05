# 🎓 University Portal & Application Management System (Frontend)

A modern, responsive, and high-performance Web Application built with **React**, **Vite**, **Tailwind CSS**, and **Zustand**. Designed for multi-role workflows supporting **Students**, **Counselors**, and **Administrators** to streamline program discovery, AI-assisted eligibility evaluations, and application tracking.

---

## 📑 Table of Contents
- [Features & Role Capabilities](#-features--role-capabilities)
- [Tech Stack](#-tech-stack)
- [Architecture Decisions](#-architecture-decisions)
- [System Assumptions](#-system-assumptions)
- [Environment Configuration](#-environment-configuration)
- [Setup & Installation Instructions](#-setup--installation-instructions)
- [Project Directory Structure](#-project-directory-structure)
- [Available Scripts](#-available-scripts)

---

## ✨ Features & Role Capabilities

### 👨‍🎓 **Student Workspace**
- **Dashboard & AI Recommendations:** Receive real-time academic program suggestions tailored to IELTS scores, budget constraints, and target fields.
- **Program Catalog:** Search and filter academic programs by degree type, country, and tuition. Toggle saved/bookmarked programs.
- **Application Tracker:** Monitor active application statuses (`Applied`, `Under Review`, `Verified`, `Accepted`, `Rejected`) with counselor feedback.
- **Profile & Preferences:** Update academic criteria, preferred destination, and target fields of study.

### 👨‍💼 **Counselor Portal**
- **Student Applications Overview:** Review assigned student applications, inspect AI eligibility scores, and add official review remarks.
- **Status Progression:** Progress applications through various review stages.

### 🛡️ **Administrator Dashboard**
- **System Metrics & Analytics:** Track total users, active applications, published programs, and review statuses.
- **Program Management:** Full CRUD capabilities to publish, update, and manage academic offerings with Mongoose schema validation constraints.
- **User Management:** Oversee system users, search profiles, and adjust role access.

---

## 🛠️ Tech Stack

- **Framework:** React 18+ (Vite bundle builder)
- **Routing:** React Router v6
- **State Management:** Zustand (with localStorage hydration middleware)
- **Styling & UI:** Tailwind CSS, DaisyUI
- **HTTP Client:** Axios (Interceptors for Bearer Token handling)
- **Icons & Notifications:** Lucide React, React Hot Toast

---

## 🏗️ Architecture Decisions

1. **Centralized Axios Client & API Service Layer:**
   - All network calls are abstracted into `src/api/services.js`.
   - An Axios interceptor automatically attaches JWT bearer tokens from `localStorage` to outbound request headers and handles global `401 Unauthorized` token expiry redirects.

2. **Modular Role-Based Access Control (RBAC):**
   - Protected routes are wrapped with a flexible `<ProtectedRoute allowedRoles={['...']} />` wrapper.
   - Prevents unauthorized route switching and automatically redirects unauthenticated users to `/login` or their authorized home dashboard.

3. **Lightweight Global State with Zustand:**
   - Auth and session hydration state are managed centrally with Zustand (`useAuthStore`).
   - Keeps global state minimal while avoiding unnecessary prop-drilling or Context API re-render overhead.

4. **Query Parameter vs. Page Route Separation:**
   - Standalone features use dedicated RESTful React Router paths (e.g., `/student/profile`) rather than query-string modal hacks (`?modal=profile`), ensuring clean browser history and bookmarkable URLs.

---

## 📋 System Assumptions

- **JWT Authentication:** The backend uses Bearer Tokens issued via JSON Web Tokens upon authentication/verification, stored in local browser storage.
- **Data Payload Conventions:** API response payloads return structured JSON objects wrapped inside `{ success: true, data: ... }` or specific entity keys (`programs`, `applications`).
- **Academic Standard Metrics:** Tuition fees are normalized in **USD**, IELTS band scores range from **0.0 to 9.0**, and durations are calculated in **months**.

---

## ⚙️ Environment Configuration

Create a `.env` file in the root directory of your frontend project:

```env
# API Base URL pointing to the Express Backend
VITE_API_BASE_URL=http://localhost:5000/api
