# University Fees Management Portal — Implementation Plan

## Overview

A full-stack web application using **React** (frontend), **Node.js/Express** (backend), and **MySQL** (database) following **MVC architecture**. The portal enables students to view fees, scholarships, and dues, while admins, scholarship officers, and finance officers manage their respective domains.

---

## User Review Required

> [!IMPORTANT]
> **MySQL must be running locally** on your machine with root access and the password specified in `.env`. The plan assumes MySQL is already installed and accessible at `localhost:3306`.

> [!IMPORTANT]
> **Email notifications** use Gmail SMTP with an App Password. The credentials in `.env` must be valid for emails to work.

> [!WARNING]
> The `.env` file contains real credentials. It will be added to `.gitignore` but ensure you never commit it.

---

## Project Structure

```
mini project/
├── backend/
│   ├── config/
│   │   └── db.js                  # Sequelize + MySQL connection
│   ├── models/
│   │   ├── index.js               # Sequelize model index + associations
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Fee.js
│   │   ├── Scholarship.js
│   │   ├── Payment.js
│   │   └── Query.js
│   ├── controllers/
│   │   ├── authController.js      # Login, register, JWT
│   │   ├── studentController.js   # Student CRUD (admin)
│   │   ├── feeController.js       # Fee viewing + calculation
│   │   ├── scholarshipController.js
│   │   ├── paymentController.js
│   │   ├── queryController.js
│   │   └── adminController.js     # Working days, dashboard stats
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── feeRoutes.js
│   │   ├── scholarshipRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── queryRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   └── roleMiddleware.js      # Role-based access control
│   ├── utils/
│   │   └── emailService.js        # Nodemailer Gmail SMTP
│   ├── seeders/
│   │   └── seed.js                # Sample data seeder
│   ├── .env
│   ├── server.js                  # Express app entry point
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # Axios instance with interceptors
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── FeeCard.jsx
│   │   │   ├── QueryCard.jsx
│   │   │   └── StatsCard.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ScholarshipDashboard.jsx
│   │   │   ├── FinanceDashboard.jsx
│   │   │   ├── ManageStudents.jsx
│   │   │   ├── ManageQueries.jsx
│   │   │   ├── ManageScholarships.jsx
│   │   │   ├── ManagePayments.jsx
│   │   │   └── ManageWorkingDays.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Auth state + JWT management
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Database Schema (MySQL)

### Tables & Relationships

```mermaid
erDiagram
    users ||--o| students : "has"
    students ||--o| fees : "has"
    students ||--o| scholarships : "has"
    students ||--o{ payments : "makes"
    students ||--o{ queries : "raises"

    users {
        int id PK
        string name
        string email UK
        string password
        enum role "student|admin|scholarship_officer|finance_officer"
        datetime createdAt
        datetime updatedAt
    }

    students {
        int id PK
        int user_id FK
        string course
        int year
    }

    fees {
        int id PK
        int student_id FK
        decimal tuition_fee "default 50500"
        int working_days "default 0"
        decimal hostel_fee "computed: 110 × working_days"
        decimal total_fee "computed: tuition + hostel"
        decimal paid_amount "default 0"
        decimal due_amount "computed: total - paid - scholarship"
    }

    scholarships {
        int id PK
        int student_id FK
        decimal scholarship_amount "default 0"
    }

    payments {
        int id PK
        int student_id FK
        decimal amount_paid
        datetime payment_date
    }

    queries {
        int id PK
        int student_id FK
        text message
        text response "nullable"
        enum status "pending|resolved"
        datetime createdAt
        datetime updatedAt
    }
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Authenticated | Get current user profile |

### Students (Admin)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/students` | Admin | List all students |
| GET | `/api/students/:id` | Admin/Student | Get student details |
| POST | `/api/students` | Admin | Create student + user |
| PUT | `/api/students/:id` | Admin | Update student |
| DELETE | `/api/students/:id` | Admin | Delete student |

### Fees
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/fees/:studentId` | Student/Admin | Get fee details |
| GET | `/api/fees` | Admin | Get all fees |

### Working Days (Admin)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| PUT | `/api/admin/working-days` | Admin | Update working days (bulk) |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |

### Scholarships
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/scholarships` | Scholarship Officer | List all scholarships |
| PUT | `/api/scholarships/:studentId` | Scholarship Officer | Update scholarship amount |

### Payments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/payments` | Finance Officer | List all payments |
| POST | `/api/payments/:studentId` | Finance Officer | Record payment |

### Queries
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/queries` | Student | Raise a query |
| GET | `/api/queries/my` | Student | Get my queries |
| GET | `/api/queries` | Admin | Get all queries |
| PUT | `/api/queries/:id` | Admin | Respond to query |

---

## Key Technical Decisions

### Backend
- **ORM**: Sequelize with `mysql2` driver — provides model definitions, associations, migrations, and seeders
- **Auth**: JWT tokens stored in `localStorage` on frontend, sent as `Authorization: Bearer <token>` header
- **Password Security**: bcryptjs for hashing (12 salt rounds)
- **Email**: Nodemailer with Gmail SMTP (App Password) — sends notifications on payment recording and query responses
- **Fee Calculation**: Computed fields — `hostel_fee = 110 × working_days`, `total_fee = tuition_fee + hostel_fee`, `due_amount = total_fee - paid_amount - scholarship_amount`

### Frontend
- **Framework**: React via Vite (fast dev server, modern build)
- **Routing**: React Router v6 with protected routes
- **State**: React Context API for auth state
- **HTTP**: Axios with interceptors for automatic JWT header attachment
- **Styling**: Vanilla CSS with a premium dark theme, glassmorphism cards, gradient accents, smooth animations
- **Role-based UI**: Different dashboards and sidebar menus per role

### Security
- JWT expiry: 24 hours
- Role middleware blocks unauthorized access per route
- Passwords never stored in plain text
- `.env` for all secrets

---

## Proposed Changes

### Phase 1: Backend Setup

#### [NEW] backend/package.json
Node.js project with dependencies: express, sequelize, mysql2, bcryptjs, jsonwebtoken, nodemailer, dotenv, cors

#### [NEW] backend/.env
Environment variables for DB, email, and JWT

#### [NEW] backend/config/db.js
Sequelize instance configured from `.env`

#### [NEW] backend/models/*.js
Six Sequelize models with proper associations and computed fields

#### [NEW] backend/middleware/authMiddleware.js + roleMiddleware.js
JWT verification and role-based authorization

#### [NEW] backend/controllers/*.js
Seven controllers implementing all business logic

#### [NEW] backend/routes/*.js
Seven route files mapping endpoints to controllers

#### [NEW] backend/utils/emailService.js
Nodemailer transporter for Gmail SMTP

#### [NEW] backend/seeders/seed.js
Seeder script that creates sample users (one per role), students, fees, scholarships, and queries

#### [NEW] backend/server.js
Express app entry point with middleware, routes, and DB sync

---

### Phase 2: Frontend Setup

#### [NEW] frontend/ (via Vite)
React project scaffolded with Vite

#### [NEW] frontend/src/index.css + App.css
Premium dark theme with glassmorphism, gradients, and micro-animations

#### [NEW] frontend/src/context/AuthContext.jsx
Auth context with login/logout, JWT persistence, and role tracking

#### [NEW] frontend/src/api/axios.js
Configured Axios instance with base URL and auth interceptor

#### [NEW] frontend/src/components/*.jsx
Reusable components: Sidebar, Navbar, ProtectedRoute, FeeCard, QueryCard, StatsCard

#### [NEW] frontend/src/pages/*.jsx
Role-based dashboards and management pages (10 pages total)

#### [NEW] frontend/src/App.jsx
React Router setup with protected routes per role

---

### Phase 3: Integration & Polish

#### [NEW] README.md
Complete setup instructions, sample credentials, and architecture overview

---

## Sample Data (Seeder)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@university.com | admin123 |
| Student | john@university.com | student123 |
| Scholarship Officer | scholar@university.com | scholar123 |
| Finance Officer | finance@university.com | finance123 |

The student "John Doe" will have:
- Course: B.Tech CSE, Year: 2
- Tuition fee: ₹50,500
- Working days: 200 → Hostel fee: ₹22,000
- Scholarship: ₹10,000
- Paid: ₹30,000
- Due: ₹32,500

---

## Open Questions

> [!IMPORTANT]
> 1. **MySQL Setup**: Is MySQL already installed and running on your machine? The plan assumes `localhost:3306` with root credentials as specified in your `.env`.

> [!NOTE]
> 2. **Email Notifications**: The plan sends emails on payment recording and query responses. Should any other events trigger emails (e.g., scholarship updates, new student registration)?

> [!NOTE]
> 3. **Working Days**: Should working days be set per-student or as a global value applied to all students at once?

---

## Verification Plan

### Automated Tests
1. **Database**: Run `node seeders/seed.js` to verify DB connection, table creation, and sample data insertion
2. **Backend**: Start server with `npm run dev` and test all API endpoints via browser subagent
3. **Frontend**: Start Vite dev server and verify:
   - Login flow for all 4 roles
   - Role-based dashboard rendering
   - Fee calculation display
   - Query submission and resolution
   - Payment recording
   - Scholarship update

### Manual Verification
- Visual inspection of all dashboards via browser screenshots
- End-to-end flow: login → view dashboard → perform role action → verify data update
