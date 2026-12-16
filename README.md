# 🏢 SocietyHub — Multi-Society Management Platform

A full-stack platform where **any apartment society can register itself and go digital**. The person who registers a society becomes its **Society Admin**: they add members, post notices, generate bills and manage visitors. Every society's data is **completely isolated** — complaints, notices, bills and visitor logs are visible only inside that society.

Replaces the WhatsApp-and-paper-register chaos with proper records for complaints, notices, maintenance bills and visitor logs.

---

## ✨ How it works

1. **Register your society** — one short form (name, address, city + your admin account). A unique registration code like `GVR-2026` is generated automatically.
2. **Add your members** — as the Society Admin you add members with their flat and contact details. Each member gets login credentials.
3. **Go digital** — complaints, notices, bills and visitors, all recorded in your society's own space.

| Module | Member | Society Admin |
|---|---|---|
| **Auth** | Sign in with credentials created by the admin | Same + registers the society, manages members |
| **Complaints** | File new, track status, delete own | View all society complaints, update status (Pending → In Progress → Resolved), respond |
| **Notices** | View pinned + categorized notices | Post, edit, pin, delete notices |
| **Maintenance Bills** | View own bills, pay via UPI (demo) | Generate itemised bills for any member, view all, delete |
| **Visitor Log** | Log visitors to own flat, view own flat's visitors | Approve, check-in, check-out, reject any visitor in the society |
| **Dashboard** | Personal stats + charts | Society-wide stats + charts |
| **Members** | — | Add / remove members, list with details |

**Data isolation:** every query is scoped by `society_id`. A member or admin of Society A can never see Society B's records — verified by API tests.

## 🧱 Tech Stack

- **Backend:** Java 17, Spring Boot 3.2, Spring Security (JWT), Spring Data JPA, Hibernate, Maven
- **Database:** MySQL 8 (prod), H2 in-memory (dev)
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide icons
- **API docs:** Springdoc OpenAPI 3 (Swagger UI)
- **Containerization:** Docker + docker-compose
- **Deployment:** Render (backend), Vercel/Netlify (frontend)

## 📁 Project Structure

```
societyhub/
├── backend/                # Spring Boot app
│   ├── src/main/java/com/societyhub/
│   │   ├── config/         # SecurityConfig, SwaggerConfig, DataInitializer
│   │   ├── controller/     # AuthController, SocietyController, ComplaintController,
│   │   │                   # NoticeController, BillController, VisitorController,
│   │   │                   # DashboardController
│   │   ├── dto/            # Request/Response DTOs
│   │   ├── entity/         # Society, User, Complaint, Notice, MaintenanceBill, Visitor
│   │   ├── exception/      # GlobalExceptionHandler, custom exceptions
│   │   ├── repository/     # JPA repositories (society-scoped queries)
│   │   ├── security/       # JwtService, JwtAuthFilter, CustomUserDetailsService, SecurityUtils
│   │   └── service/        # Business logic (AuthService, SocietyService, ...)
│   ├── src/main/resources/
│   │   ├── application.yml       # Dev config (H2)
│   │   └── application-prod.yml  # Prod config (MySQL)
│   ├── Dockerfile
│   └── pom.xml
├── frontend/               # React app
│   ├── src/
│   │   ├── api/client.js   # Axios + all API endpoints
│   │   ├── components/     # Layout, Modal, Badges, Toast
│   │   ├── context/        # AuthContext (user + society)
│   │   ├── pages/          # Landing, Login, RegisterSociety, Dashboard, Members,
│   │   │                   # Complaints, Notices, Bills, Visitors, Profile
│   │   └── utils/format.js # Date/currency formatters
│   ├── dist/               # Pre-built production bundle (ready to serve)
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml      # Run all 3 services
└── README.md
```

## 🚀 Quick Start (Docker Compose)

```bash
git clone <your-repo-url>
cd societyhub
docker-compose up --build
```

- **Frontend:** http://localhost
- **Backend API:** http://localhost:8080/api
- **Swagger UI:** http://localhost:8080/api/swagger-ui.html
- **MySQL:** localhost:3306 (user: `societyhub`, pass: `societyhubpass`)

## 🛠️ Local Development (no Docker)

### Backend

```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080/api with H2 in-memory DB
# H2 console: http://localhost:8080/api/h2-console (URL: jdbc:h2:mem:societyhub, user: sa)
```

Requires Java 17+. Works with newer JDKs too (Lombok 1.18.48 is registered as an annotation processor for JDK 23 support).

### Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

A pre-built `frontend/dist/` is also included — `npm run preview` serves it on port 4173 (already in the backend's CORS allowlist).

## 🔐 Demo Accounts

A demo society **Green Valley Residency** (code `GVR-2026`) is seeded on first start, with sample complaints, notices, bills and visitors so the dashboard is alive immediately.

| Role | Email | Password |
|---|---|---|
| Society Admin | `admin@greenval.com` | `password123` |
| Member | `priya@greenval.com` | `password123` |
| Member | `amit@greenval.com` | `password123` |
| Member | `sneha@greenval.com` | `password123` |
| Member | `rohit@greenval.com` | `password123` |

Or click **"Register a society"** on the landing page and create your own — you'll become its admin instantly.

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register-society` | Register a society (creator becomes SOCIETY_ADMIN) |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user profile incl. society info |
| GET | `/api/society` | My society details (+ member count) |
| GET/POST | `/api/society/members` | List / add members (Society Admin) |
| DELETE | `/api/society/members/{id}` | Remove a member (Society Admin) |
| GET/POST | `/api/complaints` | List / file complaints (society-scoped) |
| PUT | `/api/complaints/{id}/status` | Update complaint status (Society Admin) |
| DELETE | `/api/complaints/{id}` | Delete complaint (owner or admin) |
| GET/POST | `/api/notices` | List / post notices (society-scoped) |
| PUT/DELETE | `/api/notices/{id}` | Update / delete notice (Society Admin) |
| GET/POST | `/api/bills` | List / generate bills (society-scoped) |
| POST | `/api/bills/{id}/pay` | Mark bill as paid (own bills) |
| GET/POST | `/api/visitors` | List / log visitors (society-scoped) |
| POST | `/api/visitors/{id}/approve` | Approve visitor (Society Admin) |
| POST | `/api/visitors/{id}/check-in` | Check-in visitor (Society Admin) |
| POST | `/api/visitors/{id}/check-out` | Check-out visitor (Society Admin) |
| POST | `/api/visitors/{id}/reject` | Reject visitor (Society Admin) |
| GET | `/api/dashboard/stats` | Dashboard stats (admin: society-wide, member: own) |

## ☁️ Production Deployment

### Backend → Render

1. Create a new Web Service on Render, connect your GitHub repo
2. Settings:
   - Build Command: `cd backend && mvn clean package -DskipTests`
   - Start Command: `cd backend && java -jar target/societyhub-1.0.0.jar`
   - Environment Variables: `SPRING_PROFILES_ACTIVE=prod`, `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`
3. Add a Render MySQL database and use its connection string in `DATABASE_URL`

### Frontend → Vercel/Netlify

1. Import the repo on Vercel
2. Settings:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Set `VITE_API_URL` env var to your deployed backend URL (e.g. `https://societyhub-backend.onrender.com/api`)

## 📝 Resume Bullet (ready to copy)

> **SocietyHub — Multi-Society Management Platform** | Java, Spring Boot, React, MySQL, Docker
> • Built a multi-tenant society management platform where any community can self-register, with JWT auth and role-based access (SOCIETY_ADMIN / MEMBER) using Spring Security
> • Enforced per-society data isolation across 6 JPA entities via society-scoped repository queries and service-layer authorization checks
> • Designed 20+ REST APIs with Spring Boot 3 and a React 18 frontend with Tailwind CSS and Recharts dashboards
> • Containerized with Docker Compose (backend + frontend + MySQL) and deployed backend on Render, frontend on Vercel
> • **Live demo:** [your-render-url] • **GitHub:** [your-github-url]

## 📄 License

MIT — free to use for learning, portfolios, and resumes.
