# Examination Portal - Technology and System Documentation

## 1) Project Overview

This software is an **Examination Portal** for managing online exams, students, teachers, results, and college-level administration workflows.

The repository currently contains a **hybrid architecture**:

- A **React + TypeScript frontend** (single page application)
- A **Node.js + Express backend API** (TypeScript)
- A **Django backend application** (Python) with ORM models, templates, and role-based login

Because both backend stacks exist in the same project, this looks like a transitional or parallel implementation.

---

## 2) Programming Languages Used

1. **TypeScript**
   - Frontend source and Node backend source
2. **JavaScript**
   - Runtime output target for browser and Node ecosystem
3. **Python**
   - Django backend and business/domain models
4. **HTML/CSS**
   - Django templates and frontend styling

---

## 3) Frameworks and Core Technologies

## 3.1 Frontend Stack

- **React 18** for UI component development
- **React Router** for client-side routing
- **Vite** as frontend bundler and dev server
- **TypeScript** for type-safe frontend code
- **Tailwind CSS** is present in styles (`@import 'tailwindcss'`)
- UI ecosystem includes shadcn/radix-style component usage in code

## 3.2 Node Backend Stack

- **Node.js + Express** for REST API
- **CORS** middleware for cross-origin access
- **dotenv** for environment variable management
- **bcrypt** for password hashing
- **jsonwebtoken (JWT)** for token-based authentication
- **pg** PostgreSQL database driver

## 3.3 Django Backend Stack

- **Django** for server-side architecture
- **Django ORM** for relational data modeling
- **django.contrib.auth** with a custom user model
- **Gunicorn** listed for production WSGI serving
- `djangorestframework` and `django-cors-headers` are listed in requirements, though current base settings do not clearly enable them in `INSTALLED_APPS`

---

## 4) Important Packages (Observed in Manifests)

## 4.1 Root Frontend `package.json`

- `react`, `react-dom`
- `react-router-dom`
- `@mui/material`, `@mui/icons-material`, `@mui/x-date-pickers`
- `@emotion/react`, `@emotion/styled`
- Dev tools: `vite`, `typescript`, `eslint`, `@typescript-eslint/*`, `@vitejs/plugin-react`

## 4.2 Backend `backend/package.json`

- `express`
- `cors`
- `bcrypt`
- `jsonwebtoken`
- `dotenv`
- `pg`
- Dev tools: `typescript`, `ts-node-dev`, `@types/*`

## 4.3 Python `requirements.txt`

- `Django==6.0.4`
- `djangorestframework==3.17.1`
- `python-dotenv==1.2.2`
- `psycopg2-binary==2.9.9`
- `pillow==10.1.0`
- `django-cors-headers==4.3.1`
- `gunicorn==21.2.0`

---

## 5) Build and Development Tooling

## 5.1 Frontend Scripts

- `npm run dev` -> starts Vite dev server
- `npm run build` -> runs TypeScript compile + Vite production build
- `npm run lint` -> runs ESLint checks
- `npm run preview` -> serves production build preview

## 5.2 Node Backend Scripts

- `npm run dev` -> `ts-node-dev` hot reload server
- `npm run build` -> TypeScript compilation
- `npm start` -> run compiled server from `dist/server.js`

## 5.3 Django Runtime

- Uses standard Django `manage.py` command workflow (runserver, migrations, admin)

---

## 6) Database Technologies and Data Storage Design

## 6.1 Node/Express Database Layer

- Database technology: **PostgreSQL**
- Driver: **pg**
- Connection configured using environment variables:
  - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- Schema initialization is handled in code (`backend/src/db.ts`) via SQL:
  - `users`
  - `admins`
  - `students`
  - `exams`
  - `results`
- Design traits:
  - UUID primary keys for users/admins/students
  - Foreign keys and uniqueness constraints
  - CHECK constraints for role/status values

## 6.2 Django Database Layer

- Current configured DB in settings: **SQLite**
- Engine: `django.db.backends.sqlite3`
- File: `db.sqlite3`
- ORM-driven schema with migrations in each app

## 6.3 Data Model Design (Django Domain Model)

High-level entity relationships observed:

1. **User and Roles**
   - `accounts.CustomUser` uses email as username
   - Role-based access: `COLLEGE_ADMIN`, `TEACHER`, `STUDENT`
2. **Exam Domain**
   - `exams.Exam` linked to teacher and optionally college
   - `exams.Question` linked to exam, options stored in JSON field
3. **Result Domain**
   - `results.StudentAttempt` stores one exam attempt per student
   - `results.StudentAnswer` stores answer per question per attempt
4. **Integrity Rules**
   - Unique constraints (example: one attempt per student per exam)
   - Indexes for frequently queried fields
   - Marking constraints (negative marking kept non-positive)

## 6.4 Architectural Database Observation

The repository currently reflects **dual database strategy**:

- Express side expects PostgreSQL
- Django side currently runs SQLite by default

This should be treated as a key point in your assignment analysis (possible migration stage).

---

## 7) Authentication and Authorization

## 7.1 React + Express Path

- Login API returns **JWT token**
- Token and user data are stored in `localStorage` on frontend pages
- Suitable for stateless API auth pattern

## 7.2 Django Path

- Uses Django authentication/session mechanism
- Role checks are implemented in backend views
- Session values are used during exam attempt flows

---

## 8) Routing and Application Flow

## 8.1 Frontend Routing

- Uses `createBrowserRouter`
- Includes routes for:
  - student login/dashboard/exam/results/profile
  - admin login/dashboard/exam creation/students/results/analytics

## 8.2 Backend Routing

- Express API routes mounted under `/api/*`
- Django URL configuration in project and app `urls.py` files

---

## 9) Configuration and Environment Management

Main configuration files:

- Frontend:
  - `vite.config.ts`
  - `tsconfig.json`
  - `tsconfig.node.json`
- Node backend:
  - `backend/tsconfig.json`
- Django:
  - `config/settings/base.py`
  - `config/settings/development.py`
  - `config/settings/production.py`

Environment variables are used in both Node and Django. No committed `.env` file was observed.

---

## 10) Deployment and Production Readiness

Deployment-related indicators:

- Django:
  - `wsgi.py`, `asgi.py`
  - `gunicorn` dependency listed
- Node:
  - production `start` script from compiled `dist`
- Frontend:
  - Vite production build flow

Missing common enterprise deployment files in current snapshot:

- Dockerfile / docker-compose
- CI/CD workflow files
- reverse proxy/server infra config (for example Nginx)

---

## 11) Testing and Quality Assurance Status

- ESLint is configured as npm script for frontend linting
- Automated test coverage appears limited in current repository
- Some Django test files exist but appear minimal/placeholder

For a college assignment, you can mention this as an improvement area:

- Unit tests (frontend + backend)
- API integration tests
- End-to-end testing (exam lifecycle)

---

## 12) Important Technical Findings (For Assignment Discussion)

1. **Hybrid/parallel architecture** exists (React + Express + Django).
2. **Database approach differs** between stacks (PostgreSQL vs SQLite default).
3. **Authentication is implemented in two styles** (JWT and session-based).
4. **Good relational design practices** are present (constraints, indexes, unique rules).
5. **Modern frontend tooling** (Vite + TypeScript + React Router) is used.
6. **Production hardening and testing** can be expanded for enterprise-grade readiness.

---

## 13) Suggested Assignment Write-Up Sections

You can structure your college report as:

1. Introduction and project objective
2. System architecture (frontend + backend + database)
3. Technology stack justification
4. Module-wise implementation
5. Database design (ER and constraints)
6. Authentication and security approach
7. Build/deployment process
8. Testing strategy and limitations
9. Challenges and future enhancements
10. Conclusion

This repository provides enough content to document all the above sections with practical examples.
