# HOAM — Hostel Outpass & Allocation Management System

HOAM is a full-stack, enterprise-grade web application built to streamline hostel room allocations, room vacate requests, outpass applications, guard gate verifications, and administrative management for educational institutions.

---

## 🚀 Technology Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, Vanilla CSS (Design Tokens, Dark/Light elements)
- **Backend**: Node.js, Express.js, JWT (JSON Web Tokens), bcryptjs
- **Database & ORM**: PostgreSQL, Prisma ORM (Class Table Inheritance / Supertype-Subtype pattern)

---

## 📌 Features Overview

### 1. 🎓 Student Module
- **Registration & Authentication**: Student registration requiring Registration Number, Branch, and Semester.
- **Dynamic Hostel & Room Requests**: Select available hostels and filtered rooms with free capacity.
- **Room Request Tracking**: Track room request status (Pending, Approved, Rejected) with warden comments.
- **Room Vacate Requests**: Apply to vacate current room allocation and track request status.
- **Outpass Applications**: Apply for gate outpasses with reason, destination, and date-time window validation.
- **Student Profile**: View personal profile, assigned hostel & room details, room request history, vacate request history, and outpasses.

### 2. 🛡️ Warden Module
- **Room Allotment Management**: Review pending room requests; approve with auto room assignment and capacity check or reject with remarks.
- **Hostel & Room Administration**: Create new hostels, add rooms with custom capacities, update room capacities, and clear student room allocations (`Empty Room`).
- **Vacate Request Processing**: Review vacate applications; approval automatically unassigns the student's room allocation.
- **Outpass Management**: Review and approve/reject outpass applications with hostel and status filters.
- **Occupancy Monitoring**: Paginated occupancy views with room number and student name search filters.
- **Student Profile Inspection**: Inspect comprehensive profiles for any student in the system.

### 3. 👮 Guard Module
- **Real-Time Approved Outpasses**: View all currently approved student outpasses.
- **Verification by Reg No**: Search student outpasses by Registration Number to verify active valid date windows.
- **Gate Verification Stamping**: Stamp outpass at the security gate (logs guard ID, verification timestamp, and sets `guardVerified = true`).

### 4. 👑 Admin Module
- **Staff User Creation**: Create Warden and Guard accounts with system credentials.
- **User Administration**: View and remove Wardens, Guards, or Students.
- **System-Wide Analytics**: High-level dashboard reports covering total students, wardens, guards, hostels, total/occupied/available rooms, pending room requests, and pending outpasses.
- **Hostel & Room Control**: Administrative creation and deletion of hostels and rooms.

---

## 🗄️ Database Architecture (Prisma ORM)

The database utilizes **Class Table Inheritance (Shared Primary Key Pattern)** for user specialization:

- **`User` (Supertype)**: Holds core credentials (`id`, `name`, `email`, `passwordHash`, `phone`, `role`).
- **`StudentProfile` (Subtype)**: Inherits `userId` as primary key (`regNo`, `branch`, `semester`, `currentRoomId`).
- **`WardenProfile` (Subtype)**: Inherits `userId` as primary key.
- **`Hostel` & `Room`**: Manages hostel blocks and room numbers with capacity tracking.
- **`RoomRequest`**: Tracks room application lifecycle (`pending`, `approved`, `rejected`).
- **`VacateRequest`**: Tracks room vacate application lifecycle.
- **`Outpass`**: Tracks outpass requests, warden approval status, and guard gate verifications.

---

## 🛠️ Project Setup & Installation

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database

### 1. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/hoam_db?schema=public"
JWT_SECRET="your_jwt_secret_key"
```

Apply Prisma Database Schema:
```bash
npx prisma db push
```

Start Backend Server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Start Frontend Dev Server:
```bash
npm run dev
```

---

## 📡 Key API Endpoints Summary

### Auth Routes (`/api/auth`)
- `POST /api/auth/register` — Register student account
- `POST /api/auth/login` — Login (All roles)
- `GET /api/auth/user` — Fetch authenticated user credentials

### Student Routes (`/api/student`)
- `GET /api/student/hostels` — List all hostels
- `GET /api/student/rooms-by-hostel?hostelId=:id` — List available rooms with free capacity
- `POST /api/student/room-request` — Submit room request
- `GET /api/student/room-request` — Fetch student room requests
- `POST /api/student/vacate-request` — Submit room vacate request
- `GET /api/student/vacate-requests` — Fetch vacate requests
- `POST /api/student/outpass` — Apply for outpass
- `GET /api/student/outpass` — Fetch student outpasses

### Warden Routes (`/api/warden`)
- `GET /api/warden/room-requests` — List room requests
- `PATCH /api/warden/room-requests/:id` — Approve/Reject room request
- `GET /api/warden/hostels` — List hostels and rooms
- `POST /api/warden/hostels` — Create hostel
- `POST /api/warden/rooms` — Create room
- `PATCH /api/warden/rooms/:id` — Update room capacity/number
- `POST /api/warden/empty-room/:studentId` — Clear student room allocation
- `GET /api/warden/vacate-requests` — List vacate requests
- `PATCH /api/warden/vacate-requests/:id` — Approve/Reject vacate request
- `GET /api/warden/outpasses` — List outpasses
- `PATCH /api/warden/outpasses/:id` — Approve/Reject outpass
- `GET /api/warden/occupancy` — Paginated room occupancy view
- `GET /api/warden/students/:studentId` — Detailed student profile

### Guard Routes (`/api/guard`)
- `GET /api/guard/outpasses` — List approved outpasses
- `GET /api/guard/outpasses/verify/:regNo` — Verify outpass by Reg No
- `PATCH /api/guard/outpasses/:id/verify` — Stamp gate verification

### Admin Routes (`/api/admin`)
- `POST /api/admin/wardens` — Create warden user
- `POST /api/admin/guards` — Create guard user
- `GET /api/admin/wardens` — List wardens
- `GET /api/admin/guards` — List guards
- `GET /api/admin/students` — List students
- `DELETE /api/admin/users/:id` — Delete user account
- `GET /api/admin/reports` — Fetch system dashboard statistics
- `GET /api/admin/hostels` — List hostels and rooms
- `POST /api/admin/hostels` — Create hostel
- `DELETE /api/admin/hostels/:id` — Delete hostel
- `POST /api/admin/rooms` — Create room
- `DELETE /api/admin/rooms/:id` — Delete room
- `PATCH /api/admin/rooms/:id` — Update room
- `GET /api/admin/occupancy` — System-wide room occupancy
- `GET /api/admin/outpasses` — System-wide outpasses
