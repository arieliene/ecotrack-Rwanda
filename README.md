# Rwanda Community Waste Management API

## Problem
Residents often have no structured way to report overflowing bins or illegal waste dumping, and municipal teams lack a traceable way to assign and complete collection work.

## Objectives
- Let residents submit and track waste reports.
- Let administrators manage collection zones and reports.
- Let collectors receive and update assigned tasks.
- Provide role-based access, validation and audit-friendly status records.

## Intended users and functional requirements
- **Residents:** register, login, create reports, update/delete their reports, and view their report history.
- **Collectors:** view assigned tasks and update collection status.
- **Administrators:** manage zones, view all reports, manage collector zone coverage, assign tasks and change report status.
- **All authenticated users:** access only the resources permitted by their role.

## Technology
- Node.js 22 and Express 5
- SQLite relational database
- JWT bearer authentication
- bcrypt password hashing
- Zod request validation
- Helmet and CORS security middleware
- Swagger UI / OpenAPI 3

## Setup
```powers
Copy-Item .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open:
- API health: `http://localhost:3000/health`
- Swagger UI: `http://localhost:3000/docs`

## Frontend
Run the API from the project root as shown above, then open a second terminal:
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The frontend reads the API base URL from `VITE_API_BASE_URL`; the example configuration points to `http://localhost:3000`.

Useful frontend checks:
```powershell
npm run lint
npm run build
```

The interface includes public registration/login, resident reporting, collector task updates, and administrator report, zone, collector coverage, and assignment workflows. Resident totals remain unavailable because the API does not expose a resident directory.

Seed accounts:
- Admin: `admin@waste.rw` / `Admin123!`
- Collector: `collector@waste.rw` / `Collector123!`
- Resident: `resident@waste.rw` / `Resident123!`

## Main endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register resident |
| POST | `/api/auth/login` | Public | Obtain JWT |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/collectors` | Admin | List collectors with their zone coverage; accepts optional `zone_id` to filter eligible collectors |
| PUT | `/api/collectors/:id/zones` | Admin | Replace a collector's covered zones with `{ "zone_ids": [1, 2] }` |
| GET | `/api/zones` | Authenticated | List zones |
| POST | `/api/zones` | Admin | Create zone |
| PUT | `/api/zones/:id` | Admin | Update zone |
| DELETE | `/api/zones/:id` | Admin | Delete unused zone |
| GET | `/api/reports` | Authenticated | List permitted reports |
| POST | `/api/reports` | Resident/Admin | Create report |
| GET | `/api/reports/:id` | Authenticated owner/Admin/Collector | Read report |
| PUT | `/api/reports/:id` | Owner/Admin | Update report |
| DELETE | `/api/reports/:id` | Owner/Admin | Delete report |
| PATCH | `/api/reports/:id/status` | Admin/Collector | Change report status |
| GET | `/api/tasks` | Admin/Collector | List collection tasks |
| POST | `/api/tasks` | Admin | Assign task to a collector covering the report's zone |
| PATCH | `/api/tasks/:id/status` | Assigned collector/Admin | Update task status |

Use the administrator **Collectors** page to assign one or more zones to each collector. The task assignment form then filters collectors to those who cover the selected report's zone. The API also rejects assignments outside a collector's configured coverage. On an existing installation, run `npm run db:migrate` to create the coverage table, then configure each collector's zones in the admin UI. The seeded demo collector is automatically assigned to the seeded reporting zones when `npm run db:seed` is run.

## Example request
```http
POST /api/auth/login
Content-Type: application/json

{"email":"admin@waste.rw","password":"Admin123!"}
```

Response:
```json
{"message":"Login successful","token":"<JWT>","user":{"id":1,"name":"System Administrator","email":"admin@waste.rw","role":"admin"}}
```

Use it as:
```http
Authorization: Bearer <JWT>
```

## Tests
```powers
npm test
```

## Deployment
The included Dockerfile can deploy to Render, Railway or a VPS:
```powers
docker build -t waste-api .
docker run --rm -p 3000:3000 -e JWT_SECRET="<strong-secret>" waste-api
```

Set `JWT_SECRET` as a secret environment variable, configure `DATABASE_PATH` to persistent storage, set `CORS_ORIGIN`, and expose port 3000. Keep `/.env` out of source control.
