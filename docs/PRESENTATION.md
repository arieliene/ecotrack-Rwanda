# Project Presentation Guide

## 1. Problem
Waste reporting and collection in urban communities can be slow and difficult to trace. Residents may not know where to report, while administrators and collectors may lack a shared record of reports and assignments.

## 2. Solution
The Rwanda Community Waste Management API provides:
- Resident registration and authentication.
- Waste report submission and tracking.
- Zone and report management.
- Collector assignment and task completion.
- Role-based authorization and secure API access.

## 3. Users
- **Resident:** reports waste and manages personal reports.
- **Collector:** receives assigned work and updates task status.
- **Admin:** manages zones and users, assigns tasks and supervises reports.

## 4. Technologies
- Node.js and Express for REST endpoints.
- SQLite for a portable relational database.
- JWT for stateless authentication.
- bcrypt for password hashing.
- Zod for input validation.
- Helmet and CORS for HTTP security.
- Swagger/OpenAPI for endpoint documentation.
- Docker for repeatable deployment.

## 5. Database design
The database contains users, zones, waste reports and collection tasks. The ERD is in [ERD.md](ERD.md). Foreign keys enforce relationships and cascade/restrict rules protect data integrity.

## 6. Security demonstration
1. Call `/api/zones` without a token and show `401 Unauthorized`.
2. Login as a resident and show the JWT response.
3. Try to create a zone with the resident token and show `403 Forbidden`.
4. Login as admin and create or update a zone.
5. Explain password hashing, parameterized SQL, JWT expiry, validation, Helmet, CORS and environment variables.

## 7. Functional demonstration
1. Open Swagger at `http://localhost:3000/docs`.
2. Login as an admin.
3. Use the returned token as `Authorization: Bearer <token>`.
4. Create or list zones.
5. Login as a resident.
6. Create a waste report.
7. Login as an admin and assign a collection task.
8. Login as a collector and update the task status.
9. Show the report status progress.

## 8. Testing and deployment
- Run `npm test` to execute automated API tests.
- Run `npm run db:migrate` and `npm run db:seed` to initialize the database.
- Run `docker build -t waste-api .` and deploy the container to the selected platform.
- Verify `/health` and `/docs` on the production base URL.
