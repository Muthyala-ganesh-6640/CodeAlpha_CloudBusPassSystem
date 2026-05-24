# 🚌 CloudPass — Smart Cloud-Based Bus Pass System

A production-ready, full-stack cloud bus pass and ticket booking platform built with the **MERN Stack** (MongoDB Atlas, Express.js, React.js, Node.js).

![CloudPass](https://img.shields.io/badge/CloudPass-v1.0.0-blue?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-22.x-green?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge)

---

## ✨ Features

### 🎯 User Features
- **Smart Bus Search** — Search by source, destination, date with filters
- **Seat Selection** — Interactive seat map with real-time availability
- **Secure Booking** — JWT-authenticated booking with duplicate prevention
- **Digital Tickets** — QR-code enabled e-tickets with PDF download
- **Bus Passes** — Daily, Weekly, Monthly, Quarterly, Annual passes
- **Payment Gateway** — Dummy payment with Card, UPI, Net Banking, Wallet
- **Booking History** — Full history with cancellation support
- **Dashboard** — Analytics with charts and statistics

### 🛡️ Admin Features
- **Admin Dashboard** — Revenue analytics, booking stats, charts
- **Bus Management** — Full CRUD for buses, routes, schedules
- **User Management** — View, activate/deactivate users
- **Booking Management** — View all bookings, update status
- **Ticket Management** — Monitor all tickets and passes
- **Payment Analytics** — Revenue breakdown by method and month
- **Audit Logs** — Complete system activity trail
- **CSV Export** — Export booking data

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Auth | JWT + bcryptjs |
| Charts | Recharts |
| Animations | Framer Motion |
| PDF | PDFKit |
| QR Code | qrcode |
| Email | Nodemailer |
| Logging | Winston |
| Container | Docker + Docker Compose |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone & Setup

```bash
git clone <repo-url>
cd cloudpass
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run seed    # Seed demo data
npm run dev     # Start development server
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev     # Start Vite dev server
```

### 4. Access the App

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/health |

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cloudpass.io | Admin@123 |
| User | rahul@example.com | User@123 |
| User | priya@example.com | User@123 |

---

## 🐳 Docker Deployment

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with production values

# Build and run
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 📡 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Buses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/buses/search?source=&destination=` | Search buses |
| GET | `/api/buses/routes` | Get all routes |
| GET | `/api/buses/:id` | Get bus details |
| POST | `/api/buses` | Create bus (Admin) |
| PUT | `/api/buses/:id` | Update bus (Admin) |
| DELETE | `/api/buses/:id` | Delete bus (Admin) |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | Get my bookings |
| GET | `/api/bookings/:id` | Get booking details |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |
| GET | `/api/bookings` | All bookings (Admin) |
| GET | `/api/bookings/export` | Export CSV (Admin) |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/process` | Process payment |
| GET | `/api/payments/my` | My payments |
| GET | `/api/payments` | All payments (Admin) |
| GET | `/api/payments/summary` | Analytics (Admin) |

### Tickets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tickets/my` | My tickets |
| POST | `/api/tickets/generate-pass` | Generate bus pass |
| GET | `/api/tickets/:id/download` | Download PDF |
| GET | `/api/tickets` | All tickets (Admin) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard analytics |
| GET | `/api/admin/users` | All users |
| PUT | `/api/admin/users/:id/toggle` | Toggle user status |
| GET | `/api/admin/audit-logs` | Audit logs |
| PUT | `/api/admin/bookings/:id/status` | Update booking status |

---

## 📁 Project Structure

```
cloudpass/
├── backend/
│   ├── src/
│   │   ├── config/          # Database config
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, error, audit middleware
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # Express routes
│   │   └── utils/           # PDF, QR, email, logger, seed
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── common/      # StatCard, StatusBadge, etc.
│   │   │   └── layout/      # Sidebar, DashboardLayout
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # All page components
│   │   │   └── admin/       # Admin pages
│   │   └── utils/           # API client, helpers
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## 🗄️ Database Models

- **User** — Authentication, profile, role
- **Bus** — Fleet, routes, schedules, amenities
- **Booking** — Passenger details, journey info, status
- **Ticket** — Digital tickets, bus passes, QR codes
- **Payment** — Transaction records, gateway responses
- **AuditLog** — System activity trail

---

## 🌐 Cloud Deployment

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get connection string and update `MONGODB_URI` in `.env`

### Render / Railway / Fly.io (Backend)
```bash
# Set environment variables in dashboard
# Deploy from GitHub or Docker
```

### Vercel / Netlify (Frontend)
```bash
cd frontend
npm run build
# Deploy the dist/ folder
```

---

## 🔒 Security Features

- JWT authentication with expiry
- bcrypt password hashing (12 rounds)
- Rate limiting (100 req/15min, 20 auth req/15min)
- Helmet.js security headers
- CORS configuration
- Input validation and sanitization
- Audit logging for all critical actions

---

## 📄 License

MIT License — CloudPass © 2024
