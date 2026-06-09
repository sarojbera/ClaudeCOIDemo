# COI Disclosure System

A full-stack web application for managing **Conflict of Interest (COI) disclosures** within an organization. Employees submit COI questionnaires triggered by onboarding, annual certification, or ad-hoc events. The Legal & Compliance team reviews submissions, updates workflow status, and adds internal notes.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started from Git](#getting-started-from-git)
- [Running the Application](#running-the-application)
- [Test Credentials](#test-credentials)
- [Application Walkthrough](#application-walkthrough)
- [API Reference](#api-reference)

---

## Overview

### User Roles

| Role | Description |
|------|-------------|
| **Employee (TM)** | Submits COI disclosures, views their own submission history and current status |
| **Legal / Compliance Admin** | Views all disclosures, updates workflow status, and adds internal review notes |

### Disclosure Triggers

Each submission must be associated with one of three trigger types:

| Trigger | Description |
|---------|-------------|
| **Onboarding** | Post-offer disclosure for new hires before starting employment |
| **Annual** | Scheduled yearly compliance certification for all employees |
| **Ad-hoc** | Unscheduled disclosure when a new conflict arises during employment |

### Workflow Statuses

`PENDING` → `UNDER_REVIEW` → `CLEARED` or `ACTION_REQUIRED`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| ORM | Prisma |
| Database | SQLite (file-based, zero config) |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| HTTP Client | Axios |

---

## Project Structure

```
coi-disclosure-system/
├── package.json                  # Root — concurrently scripts
├── backend/
│   ├── server.js                 # Express app entry point
│   ├── seed.js                   # Database seeder (test data)
│   ├── .env                      # Port and JWT secret
│   ├── prisma/
│   │   └── schema.prisma         # Data models (User, Disclosure)
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   └── routes/
│       ├── auth.js               # POST /api/auth/login, /register
│       └── disclosures.js        # GET/POST/PUT /api/disclosures
└── frontend/
    ├── vite.config.js            # Vite + proxy to backend
    └── src/
        ├── App.jsx               # Routes + protected route logic
        ├── api.js                # Axios instance with auth header
        ├── context/
        │   └── AuthContext.jsx   # Auth state (login/logout/user)
        ├── data/
        │   └── questions.js      # The 7 COI questionnaire questions
        ├── components/
        │   └── Navbar.jsx        # Top navigation bar
        └── pages/
            ├── Login.jsx         # Sign-in page
            ├── Register.jsx      # New account registration
            ├── EmployeeDashboard.jsx  # Employee history + stats
            ├── COIForm.jsx       # 3-step disclosure form
            └── LegalDashboard.jsx     # Admin review table + modal
```

---

## Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** v9 or higher (bundled with Node.js)
- **Git** — [Download](https://git-scm.com/)

Verify your installation:

```bash
node --version
npm --version
git --version
```

---

## Getting Started from Git

Follow these steps to clone the repository and get the application running from scratch.

### 1. Clone the repository

```bash
git clone https://github.com/sarojbera/ClaudeCOIDemo.git
cd ClaudeCOIDemo
```

### 2. Create the backend environment file

The `.env` file is not committed to the repository for security reasons. Create it manually:

```bash
# From the project root
cd backend
```

Create a file named `.env` with the following content:

```
PORT=3001
JWT_SECRET=coi-jwt-secret-2024-xk9m3p7qr
```

Then go back to the project root:

```bash
cd ..
```

### 3. Install all dependencies

```bash
# Root dependencies (concurrently)
npm install

# Backend dependencies
cd backend && npm install && cd ..

# Frontend dependencies
cd frontend && npm install && cd ..
```

### 4. Set up the database

```bash
cd backend
npx prisma generate
npx prisma db push
```

Expected output:
```
SQLite database coi.db created at file:./coi.db
Your database is now in sync with your Prisma schema.
```

### 5. Seed test data

```bash
node seed.js
cd ..
```

Expected output:
```
✅ Seed complete!

📋 Test Credentials:
   Employee:  john.doe@example.com    /  password123
   Legal:     legal.admin@example.com /  admin123
```

The application is now ready to run.

---

## Running the Application

Start the backend and frontend in **two separate terminals**:

**Terminal 1 — Backend** (runs on port 3001):
```bash
cd c:\claude_demo\backend
node server.js
```

Expected output:
```
✅ COI Backend running on http://localhost:3001
```

**Terminal 2 — Frontend** (runs on port 5173):
```bash
cd c:\claude_demo\frontend
npx vite
```

Expected output:
```
VITE v5.x  ready in Xms
➜  Local:   http://localhost:5173/
```

Then open **http://localhost:5173** in your browser.

> **One-command start (optional):** If your system allows npm script execution, you can run `npm run dev` from the project root (`c:\claude_demo`) to start both servers at once using `concurrently`. On Windows, this requires running `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once in an Administrator PowerShell.

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Employee (Team Member) | `john.doe@example.com` | `password123` |
| Legal / Compliance Admin | `legal.admin@example.com` | `admin123` |

> The Login page includes **quick-fill buttons** for both accounts — no typing required.

---

## Application Walkthrough

### Employee Flow

1. **Login** with employee credentials → redirected to the Employee Dashboard
2. **Dashboard** displays:
   - Stats strip: Total submissions, Pending/Under Review, Cleared, Action Required
   - Full disclosure history table with trigger type and status badges
   - Click **View Details** on any row to see the full Q&A and any Legal notes in a modal
3. Click **+ New Disclosure** (navbar or dashboard button) to open the COI Form
4. **COI Form** — three steps:
   - **Step 1:** Select trigger type (Onboarding / Annual / Ad-hoc)
   - **Step 2:** Answer 7 yes/no questions with optional explanation fields (explanation encouraged when answering "Yes")
   - **Step 3:** Read and check the certification statement
5. Submit → success screen shows Disclosure ID and PENDING status

### Legal / Compliance Flow

1. **Login** with legal credentials → redirected to the Legal Dashboard
2. **Dashboard** displays:
   - Summary stats across all employees
   - Filterable disclosure table: **All / Pending / Under Review / Cleared / Action Required**
   - "Conflicts Flagged" column shows how many "Yes" answers each disclosure contains
3. Click **Review** on any row to open the Review Modal:
   - Employee info, trigger type, and submission date
   - Full questionnaire Q&A (Yes answers highlighted in red with the employee's explanation)
   - **Workflow Management** section: change status via dropdown, add/edit Legal notes
4. Click **Save Changes** → table updates in place

### Registration

New accounts can be created at `/register`. Role can be set to Employee or Legal/Compliance Admin during registration.

---

## API Reference

All protected routes require the header: `Authorization: Bearer <token>`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | None | Create a new user account |
| `POST` | `/api/auth/login` | None | Authenticate and receive a JWT |
| `GET` | `/api/disclosures` | Required | Employees see own; Legal sees all |
| `POST` | `/api/disclosures` | Employee only | Submit a new COI disclosure |
| `PUT` | `/api/disclosures/:id` | Legal only | Update status and/or legal notes |
| `GET` | `/api/health` | None | Server health check |

### Example: Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@example.com","password":"password123"}'
```

### Example: Submit a Disclosure

```bash
curl -X POST http://localhost:3001/api/disclosures \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "triggerType": "ANNUAL",
    "answers": {
      "q1": { "answer": "no", "explanation": "" },
      "q2": { "answer": "yes", "explanation": "Part-time consulting on weekends." },
      "q3": { "answer": "no", "explanation": "" },
      "q4": { "answer": "no", "explanation": "" },
      "q5": { "answer": "no", "explanation": "" },
      "q6": { "answer": "no", "explanation": "" },
      "q7": { "answer": "no", "explanation": "" }
    }
  }'
```

### Example: Update Disclosure Status (Legal)

```bash
curl -X PUT http://localhost:3001/api/disclosures/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"status":"CLEARED","legalNotes":"Reviewed and cleared. No action required."}'
```
