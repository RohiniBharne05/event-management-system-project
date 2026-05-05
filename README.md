# 🎉 EventHub — MERN Microservices Event Management System

A full-stack Event Management System built with **MongoDB, Express.js, React.js, Node.js** following a **microservices architecture**.

---

## 📁 Project Structure

```
event-management-system-project/
├── user-service/          # Port 5001 — Auth & User Profiles
├── event-service/         # Port 5002 — Event Catalog
├── registration-service/  # Port 5003 — Event Registrations
├── notification-service/  # Port 5004 — Notifications
├── client/                # Port 3000 — React Frontend
├── package.json           # Root convenience scripts
└── README.md
```

---

## ✅ Prerequisites

Before running this project, make sure you have:

| Tool | Version | Install |
|------|---------|---------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | Bundled with Node.js |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |

---

## 🚀 Quick Start

### Step 1 — Start MongoDB

Make sure your local MongoDB is running:

```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Or run directly
mongod --dbpath /usr/local/var/mongodb
```

### Step 2 — Install All Dependencies

From the project root:

```bash
npm run install:all
```

Or install individually:

```bash
cd user-service && npm install
cd ../event-service && npm install
cd ../registration-service && npm install
cd ../notification-service && npm install
cd ../client && npm install
```

### Step 3 — Configure Environment Variables

Each service has a `.env` file pre-configured for local development. If you need to change anything (e.g. MongoDB Atlas), edit the respective `.env` file:

| Service | File | Key Variable |
|---------|------|--------------|
| user-service | `user-service/.env` | `MONGO_URI`, `JWT_SECRET` |
| event-service | `event-service/.env` | `MONGO_URI`, `NOTIFICATION_SERVICE_URL` |
| registration-service | `registration-service/.env` | `EVENT_SERVICE_URL`, `NOTIFICATION_SERVICE_URL` |
| notification-service | `notification-service/.env` | `MONGO_URI` |
| client | `client/.env` | `VITE_*_SERVICE_URL` |

### Step 4 — Start All Services

Open **5 separate terminal windows/tabs** and run one command in each:

**Terminal 1 — User Service:**
```bash
cd user-service && npm start
# OR for auto-reload: npm run dev
```

**Terminal 2 — Event Service:**
```bash
cd event-service && npm start
```

**Terminal 3 — Registration Service:**
```bash
cd registration-service && npm start
```

**Terminal 4 — Notification Service:**
```bash
cd notification-service && npm start
```

**Terminal 5 — React Frontend:**
```bash
cd client && npm run dev
```

### Step 5 — Open the App

Navigate to **http://localhost:3000** in your browser.

---

## 🔌 Service Ports

| Service | URL |
|---------|-----|
| User Service | http://localhost:5001 |
| Event Service | http://localhost:5002 |
| Registration Service | http://localhost:5003 |
| Notification Service | http://localhost:5004 |
| React Frontend | http://localhost:3000 |

---

## 🔑 API Endpoints

### User Service (`:5001`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register user |
| POST | `/api/auth/login` | ❌ | Login user |
| GET | `/api/users/profile` | ✅ | Get my profile |
| PUT | `/api/users/profile` | ✅ | Update profile |
| GET | `/api/users/:id` | ❌ | Get user by ID |

### Event Service (`:5002`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/events` | ❌ | List events (supports `?category=&search=&date=&page=&limit=`) |
| GET | `/api/events/:id` | ❌ | Get event details |
| POST | `/api/events` | ✅ Organizer | Create event |
| PUT | `/api/events/:id` | ✅ Organizer | Update event |
| DELETE | `/api/events/:id` | ✅ Organizer | Delete event |

### Registration Service (`:5003`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/registrations` | ✅ | Register for event |
| DELETE | `/api/registrations/:eventId` | ✅ | Unregister |
| GET | `/api/registrations/user` | ✅ | My registrations |
| GET | `/api/registrations/check/:eventId` | ✅ | Check if registered |
| GET | `/api/registrations/event/:eventId` | ✅ | Event's registrations |

### Notification Service (`:5004`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | ✅ | My notifications |
| GET | `/api/notifications/unread-count` | ✅ | Unread count |
| PUT | `/api/notifications/:id/read` | ✅ | Mark as read |
| PUT | `/api/notifications/read-all` | ✅ | Mark all as read |

---

## 🏗️ Architecture

```
React Client :3000
      │
      ├── Auth & Profile ──────→ User Service :5001 ──→ ems_users DB
      ├── Events CRUD ─────────→ Event Service :5002 ──→ ems_events DB
      ├── Register/Unregister ─→ Registration Svc :5003 → ems_registrations DB
      └── Notifications ───────→ Notification Svc :5004 → ems_notifications DB

Inter-Service:
  Registration Service ──→ Event Service (capacity check)
  Registration Service ──→ Notification Service (create notification)
  Event Service ──────────→ Notification Service (on event update)
```

---

## 👥 User Roles

| Role | Capabilities |
|------|-------------|
| `user` (Attendee) | Browse events, register/unregister, view notifications, edit profile |
| `organizer` | Everything above + create/edit/delete own events |
| `admin` | Everything above + manage all events |

Select your role during registration.

---

## 🎯 Features

- ✅ JWT Authentication (7-day expiry)
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Role-based access control (user / organizer / admin)
- ✅ Event CRUD with capacity management
- ✅ Overbooking prevention
- ✅ Real-time notification bell with unread count
- ✅ Event filters (category, date, search text)
- ✅ Pagination
- ✅ Dashboard with stats, registrations, notifications, and my events
- ✅ Responsive design (mobile-friendly)
- ✅ Inter-service REST communication

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Axios |
| Backend | Node.js, Express.js 4 |
| Database | MongoDB (Mongoose ODM) |
| Auth | JSON Web Tokens (JWT) + bcryptjs |
| Styling | Vanilla CSS with CSS custom properties |

---

## 🐛 Troubleshooting

**MongoDB connection error:**
- Make sure `mongod` is running: `brew services start mongodb-community`

**Port already in use:**
- Kill the process: `lsof -ti:5001 | xargs kill -9` (replace port as needed)

**CORS errors:**
- All services allow `http://localhost:3000`. If you change the client port, update each service's `server.js`.

**401 Unauthorized:**
- Your JWT may have expired. Log out and log back in.
