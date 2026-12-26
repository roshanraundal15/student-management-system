# Student Management System

A full-stack web application for managing student records, built as a technical assessment. Supports adding, editing, viewing, searching, filtering, and deleting students, with photo uploads and an auto-generated unique admission number for each record.

## Tech stack

**Frontend:** React (TypeScript), TanStack Start/Router, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, Axios

**Backend:** Node.js, Express.js

**Database:** PostgreSQL

**File uploads:** Multer

**Validation:** express-validator (backend), Zod (frontend)

## Project structure

```
student-management-system/
├── backend/                  Express + PostgreSQL API server
│   ├── src/
│   │   ├── config/db.js              PostgreSQL connection pool
│   │   ├── controllers/               Route handler logic
│   │   ├── middleware/                 Validation, file upload, error handling
│   │   ├── routes/                     Express route definitions
│   │   └── utils/                      Admission number generator, activity logger
│   ├── uploads/                Uploaded student photos (gitignored)
│   ├── server.js               Express app entry point
│   ├── .env.example             Environment variable template
│   └── package.json
├── database/
│   └── schema.sql               Empty placeholder; the SQL is in Step 2 below
├── src/                       React frontend (project root)
│   ├── api/studentApi.ts        Axios API client
│   ├── components/sms/           Student Management UI components
│   ├── components/ui/            shadcn/ui primitives
│   └── routes/                    TanStack Router pages
├── .env.example
└── package.json
```

## Features

- Add, edit, view, and delete student records
- Auto-generated unique admission number (format: `ADM<year><sequence>`, e.g. `ADM20260001`)
- Student photo upload with preview (JPG, PNG, WEBP — max 2MB)
- Search by name, email, or admission number
- Filter by course and year
- Server-side pagination
- Dashboard stats (total students, breakdown by course)
- Activity logging (create/update/delete events recorded in the database)
- Form validation on both frontend (Zod) and backend (express-validator)
- Fully responsive UI

## Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org) (v18 or higher)
- [PostgreSQL](https://www.postgresql.org/download/) (v14 or higher)
- [Bun](https://bun.sh) (used by the frontend — install via `npm install -g bun` or see bun.sh for platform-specific instructions)
- Git

---

## Setup instructions

This project runs as **two separate processes** — the backend API server and the frontend dev server — so you will need **two terminal windows** open at the same time.

### Step 1 — Clone the repository

```bash
git clone https://github.com/roshanraundal15/student-management-system.git
cd student-management-system
```

### Step 2 — Set up the database

Open a terminal and start the PostgreSQL CLI:

```bash
psql -U postgres
```

Inside the `psql` prompt, create the database:

```sql
CREATE DATABASE student_swift_admin;
\c student_swift_admin
```

Still inside `psql`, create the tables:

```sql
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  admission_no VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  mobile VARCHAR(10) NOT NULL,
  course VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL CHECK (year BETWEEN 1 AND 6),
  dob DATE NOT NULL,
  gender VARCHAR(10) NOT NULL,
  address TEXT NOT NULL,
  photo_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_students_course ON students (course);

CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students (id) ON DELETE SET NULL,
  admission_no VARCHAR(20),
  action VARCHAR(20) NOT NULL,
  performed_at TIMESTAMP DEFAULT NOW()
);
```

Exit with `\q`.

Verify the tables were created:

```bash
psql -U postgres -d student_swift_admin -c "\dt"
```

You should see two tables: `students` and `activity_logs`.

---

### Step 3 — Terminal 1: start the backend

Open your **first terminal window** and run:

```bash
cd backend
npm install
```

Create your environment file by copying the example:

```bash
copy .env.example .env
```
*(On macOS/Linux, use `cp .env.example .env` instead)*

Open the new `backend/.env` file and fill in your PostgreSQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=student_swift_admin
```

> If your local PostgreSQL installation has no password set, leave `DB_PASSWORD=` blank.

Now start the backend server:

```bash
npm run dev
```

You should see the following output, confirming the server and database connection are both live:

```
Server running on http://localhost:5000
PostgreSQL connected successfully
```

**Leave this terminal running.** The backend must stay active for the frontend to work.

Quick health check (optional) — in a third terminal or browser, visit:
```
http://localhost:5000/health
```
This should return `{"status":"ok"}`.

---

### Step 4 — Terminal 2: start the frontend

Open a **second, separate terminal window** (do not close Terminal 1) and run, from the project root:

```bash
bun install
```

Create your frontend environment file:

```bash
copy .env.example .env
```
*(macOS/Linux: `cp .env.example .env`)*

Confirm the `.env` file at the project root contains:

```env
VITE_API_URL=http://localhost:5000
```

Now start the frontend dev server:

```bash
bun run dev
```

The terminal will print a local URL, typically:

```
Local: http://localhost:5173
```

Open that URL in your browser. You should see the Student Management System dashboard.

---

### Step 5 — Verify everything works

With both terminals running:

1. Click **Add Student**, fill in the form, optionally upload a photo, and submit
2. Confirm the student appears in the table with an auto-generated admission number
3. Test **Edit** on that student and confirm changes save
4. Test **Delete** and confirm the confirmation dialog appears before removal
5. Test the **search bar** and **course/year filters**
6. Confirm the **stats cards** at the top update after adding/deleting students

---

## Running both servers together (summary)

| Terminal | Directory | Command | Runs on |
|---|---|---|---|
| Terminal 1 (backend) | `backend/` | `npm run dev` | `http://localhost:5000` |
| Terminal 2 (frontend) | project root | `bun run dev` | `http://localhost:5173` |

Both must be running simultaneously for the application to function, since the frontend makes live API calls to the backend.

---

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/students` | Fetch all students (supports `search`, `course`, `year`, `page`, `limit` query params) |
| GET | `/students/stats` | Fetch dashboard statistics (total count, breakdown by course and year) |
| GET | `/students/:id` | Fetch a single student by ID |
| POST | `/students` | Create a new student (multipart/form-data, supports photo upload) |
| PUT | `/students/:id` | Update an existing student (multipart/form-data, supports photo upload) |
| DELETE | `/students/:id` | Delete a student by ID |

### Request body fields (POST / PUT)

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | Yes | 2–100 characters |
| `email` | string | Yes | Valid email format, must be unique |
| `mobile` | string | Yes | Exactly 10 digits |
| `course` | string | Yes | One of the predefined course options |
| `year` | integer | Yes | 1–6 |
| `dob` | date | Yes | Format: `YYYY-MM-DD` |
| `gender` | string | Yes | `Male`, `Female`, or `Other` |
| `address` | string | Yes | Minimum 5 characters |
| `photo` | file | No | JPG/PNG/WEBP, max 2MB |

> Note: `admission_no` is never sent by the client — it is generated automatically by the backend on creation.

### Example response — `GET /students`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "admission_no": "ADM20260001",
      "name": "Asha Patil",
      "email": "asha.patil@example.com",
      "mobile": "9000000000",
      "course": "B.E. Computer Science",
      "year": 4,
      "dob": "2004-01-15",
      "gender": "Female",
      "address": "Thane, Maharashtra",
      "photo_url": "/uploads/1718900000-123456789.jpg",
      "created_at": "2026-06-19T10:00:00.000Z",
      "updated_at": "2026-06-19T10:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Example error response

```json
{
  "success": false,
  "errors": [
    { "field": "email", "message": "Enter a valid email address" }
  ]
}
```

---

## Database schema

### `students`

| Column | Type | Constraints |
|---|---|---|
| `id` | SERIAL | Primary key |
| `admission_no` | VARCHAR(20) | Unique, not null, auto-generated |
| `name` | VARCHAR(100) | Not null |
| `email` | VARCHAR(100) | Unique, not null |
| `mobile` | VARCHAR(10) | Not null |
| `course` | VARCHAR(100) | Not null |
| `year` | INTEGER | Not null, 1–6 |
| `dob` | DATE | Not null |
| `gender` | VARCHAR(10) | Not null |
| `address` | TEXT | Not null |
| `photo_url` | VARCHAR(255) | Nullable |
| `created_at` | TIMESTAMP | Default: now |
| `updated_at` | TIMESTAMP | Default: now |

Indexes: `email`, `course`, `admission_no`

### `activity_logs`

| Column | Type | Constraints |
|---|---|---|
| `id` | SERIAL | Primary key |
| `student_id` | INTEGER | References `students(id)`, set null on delete |
| `admission_no` | VARCHAR(20) | — |
| `action` | VARCHAR(20) | `CREATE`, `UPDATE`, or `DELETE` |
| `performed_at` | TIMESTAMP | Default: now |

---

## Known limitations

- Uploaded photos are stored on local disk (`backend/uploads/`). This works for local development but will not persist data across redeploys on most free-tier hosting platforms — a production deployment would move this to a service like Cloudinary or S3.
- No authentication/login system was included, as it was not part of the assessment requirements.
- Admission numbers are based on the current student count, so adding a student after deleting one can produce a number that is already taken.

## Author

Roshan Raundal
rdraundal15@gmail.com
