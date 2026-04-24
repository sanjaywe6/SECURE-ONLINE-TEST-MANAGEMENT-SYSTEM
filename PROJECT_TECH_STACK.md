# SECURE ONLINE TEST MANAGEMENT SYSTEM - Technology and System Documentation

## 1) Project Overview

This software is a **SECURE ONLINE TEST MANAGEMENT SYSTEM** for managing online exams, students, teachers, results, and college-level administration workflows.

The repository now uses a **single-backend architecture**:

- A **React + TypeScript frontend** (single page application)
- A **Django backend application** (Python) that now serves as the only backend
- A **Django JSON API layer** under `/api/*` used by the React frontend
- A **Django ORM-based relational data model** for users, colleges, exams, attempts, and results

The older Node/Express backend has been removed, and the frontend now communicates only with Django.

---

## 2) Programming Languages Used

1. **TypeScript**
   - Frontend source code
2. **JavaScript**
   - Browser/runtime ecosystem support
3. **Python**
   - Django backend, domain models, API layer, admin support
4. **HTML/CSS**
   - Django templates and frontend styling

---

## 3) Frameworks and Core Technologies

## 3.1 Frontend Stack

- **React 18** for UI component development
- **React Router** for client-side routing
- **Vite** as frontend bundler and dev server
- **TypeScript** for type-safe frontend code
- **Tailwind CSS** for utility-based styling
- UI ecosystem includes shadcn/radix-style component usage in code

## 3.2 Backend Stack

- **Django** for backend architecture
- **Django ORM** for relational data modeling
- **Django admin/auth** with a custom user model
- **Custom Django API views** for frontend-facing `/api/*` endpoints
- **Gunicorn** listed for production WSGI serving

## 3.3 Supporting Backend Libraries

- `python-dotenv` for environment variable loading
- `djangorestframework` listed in requirements, though the current API layer is implemented using Django views/JsonResponse
- `django-cors-headers` listed in requirements for possible cross-origin deployments
- `pillow` for image-related support

---

## 4) Important Packages (Observed in Manifests)

## 4.1 Root Frontend `package.json`

- `react`, `react-dom`
- `react-router-dom`
- `@mui/material`, `@mui/icons-material`, `@mui/x-date-pickers`
- `@emotion/react`, `@emotion/styled`
- `tailwindcss`
- `@tailwindcss/vite`
- Dev tools: `vite`, `typescript`, `eslint`, `@typescript-eslint/*`, `@vitejs/plugin-react`

## 4.2 Python `requirements.txt`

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

## 5.2 Django Runtime

- Uses standard Django `manage.py` command workflow
- Common commands:
  - `python manage.py runserver`
  - `python manage.py makemigrations`
  - `python manage.py migrate`
  - `python manage.py createsuperuser`

---

## 6) Database Technologies and Data Storage Design

## 6.1 Current Database Layer

- Current configured DB in settings: **SQLite**
- Engine: `django.db.backends.sqlite3`
- File: `db.sqlite3`
- ORM-driven schema with migrations in each app

## 6.2 Data Model Design

High-level entity relationships observed:

1. **User and Roles**
   - `accounts.CustomUser` uses email as username
   - Role-based access: `COLLEGE_ADMIN`, `TEACHER`, `STUDENT`
2. **College Domain**
   - `colleges.College`
   - `colleges.CollegeAdmin`
   - `colleges.StudentBatch`
3. **Profile Domain**
   - `teachers.TeacherProfile`
   - `students.StudentProfile`
4. **Exam Domain**
   - `exams.Exam` linked to teacher and optionally college
   - `exams.Question` linked to exam, options stored in JSON field
5. **Result Domain**
   - `results.StudentAttempt` stores one exam attempt per student
   - `results.StudentAnswer` stores answer per question per attempt
6. **Integrity Rules**
   - Unique constraints (example: one attempt per student per exam)
   - Indexes for frequently queried fields
   - Marking constraints (negative marking kept non-positive)

## 6.3 Database Observation

- The active application database path is now unified under Django
- The system no longer depends on a separate backend database layer
- All persisted domain data is managed through Django models and migrations

Note:
- `psycopg2-binary` is still listed in requirements, so PostgreSQL remains a possible future deployment option, but the current default runtime is SQLite

---

## 7) Authentication and Authorization

## 7.1 Current Application Path

- React login pages call Django API endpoints under `/api/*`
- User data is still stored in `localStorage` on the frontend for SPA flow continuity
- Django validates credentials against `accounts.CustomUser`
- Django role logic determines whether the user is treated as student or admin/teacher in the SPA

## 7.2 Django Server-Side Access

- Django admin uses built-in staff/superuser permissions
- Django templates and legacy views use normal Django authentication/session flow
- Role checks are implemented in Django views and model-linked profile relationships

---

## 8) Routing and Application Flow

## 8.1 Frontend Routing

- Uses `createBrowserRouter`
- Includes routes for:
  - student login/dashboard/exam/results/profile
  - admin login/dashboard/exam creation/students/results/analytics

## 8.2 Backend Routing

- Django API routes mounted under `/api/*`
- Django app URL configuration in:
  - `config/urls.py`
  - app-level `urls.py` files

## 8.3 Frontend-to-Backend Development Flow

- Vite frontend runs on port `3000`
- Django backend runs on port `8000`
- Vite proxies `/api/*` requests to Django during local development

---

## 9) Configuration and Environment Management

Main configuration files:

- Frontend:
  - `vite.config.ts`
  - `tsconfig.json`
  - `tsconfig.node.json`
- Django:
  - `config/settings/base.py`
  - `config/settings/development.py`
  - `config/settings/production.py`

Environment variables are loaded by Django using `python-dotenv` when available.

---

## 10) Deployment and Production Readiness

Deployment-related indicators:

- Django:
  - `wsgi.py`, `asgi.py`
  - `gunicorn` dependency listed
- Frontend:
  - Vite production build flow

Missing common enterprise deployment files in current snapshot:

- Dockerfile / docker-compose
- CI/CD workflow files
- reverse proxy/server infra config (for example Nginx)

---

## 11) Testing and Quality Assurance Status

- ESLint is configured as npm script for frontend linting
- Django framework checks pass via `python manage.py check`
- Automated test coverage still appears limited
- Some Django test files exist but appear minimal/placeholder

For a college assignment, you can mention this as an improvement area:

- Unit tests (frontend + backend)
- API integration tests
- End-to-end testing (exam lifecycle)

---

## 12) Important Technical Findings (Updated)

1. **The backend has been consolidated into Django only.**
2. **The React frontend now depends on Django API endpoints under `/api/*`.**
3. **The project uses a unified ORM/data-model path instead of split backend ownership.**
4. **Good relational design practices** are present (constraints, indexes, unique rules).
5. **Modern frontend tooling** (Vite + TypeScript + React Router) is used.
6. **Production hardening and testing** can still be expanded for enterprise-grade readiness.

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

This repository now reflects a cleaner architecture for documentation because the application uses a single Django backend with a React frontend.
