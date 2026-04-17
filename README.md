# University Fee Management Portal

A comprehensive web application for managing university fees across multiple roles (Admin, Student, Scholarship Officer, Finance Officer).

## Features

- **Admin**: Manage students, fee settings per year, working days, queries, send emails
- **Student**: View profile, year-wise payment history, submit queries
- **Scholarship Officer**: Manage student scholarships
- **Finance Officer**: Record payments, generate bills, handle overpayments

## Tech Stack

- **Frontend**: React, Vite, React Router
- **Backend**: Node.js, Express, Sequelize
- **Database**: MySQL

## Setup

1. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Configure database in `backend/.env`

3. Start backend:
   ```bash
   cd backend && npm run dev
   ```

4. Start frontend:
   ```bash
   cd frontend && npm run dev
   ```

## Default Credentials

- Admin: admin@university.com / admin123
- Student: student@university.com / student123
- Finance Officer: finance@university.com / finance123
- Scholarship Officer: scholarship@university.com / scholarship123