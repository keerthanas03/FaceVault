# FaceVault 🛡️👁️

> **AI-Powered Facial Recognition & Intelligent Customer Relationship Platform**

FaceVault is a modern enterprise solution that combines real-time facial recognition (powered by Face++ API) with customer relationship management and security analytics. Designed for retail branches, banking hubs, and high-security environments, FaceVault enables seamless customer identification, VIP arrival alerts, visitor analytics, issue resolution workflows, and role-based staff management.

---

## ✨ Features

- **⚡ Real-Time Arrival Monitoring**: Live webcam/camera face detection with instant customer match scores and profile lookup.
- **🌟 Priority Customer Management**: Track VIP and priority visitors with instant staff notification upon entry.
- **📊 Interactive Analytics & Dashboards**: Visual metrics for daily visitor count, VIP frequency, issue resolution rates, and branch performance.
- **🏢 Multi-Branch Management**: Configure security protocols, camera feeds, and staff roles per branch location.
- **📝 Requests & Issues Management**: Log security alerts, manage customer requests, and track pending approvals.
- **🔒 Role-Based Access Control**: Staff authentication powered by Express and Supabase RLS.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + Custom Design System
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) + [Express.js](https://expressjs.com/)
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL & Row Level Security)
- **Facial Recognition**: [Face++ API](https://www.faceplusplus.com/)
- **Utilities**: `dotenv`, `cors`, `morgan`

---

## 📁 Repository Structure

```
FaceVault/
├── backend/                  # Express REST API Server
│   ├── config/               # Supabase & Face++ configurations
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Auth and error handling middleware
│   ├── models/               # Data schemas & queries
│   ├── routes/               # Express API endpoints
│   ├── seed.js               # Database initial seed script
│   ├── server.js             # API entry point (Port 5000)
│   └── supabase_schema.sql   # SQL schema for Supabase tables
│
├── src/                      # React Frontend Application
│   ├── components/           # Reusable UI elements (Card, Button, Layout, Topbar, Sidebar)
│   ├── pages/                # Application routes & views
│   │   ├── auth/             # Login & Signup screens
│   │   ├── Dashboard.jsx     # Staff Dashboard
│   │   ├── ManagerDashboard.jsx # Branch Manager Overview
│   │   ├── MonitorArrival.jsx# Real-time Facial Recognition Monitor
│   │   ├── Customers.jsx     # Customer Directory
│   │   └── ...               # Additional feature pages
│   ├── App.jsx               # App routing configuration
│   └── main.jsx              # React mounting point
│
├── index.html                # HTML entry document
├── vite.config.js            # Vite configuration & API proxy setup
└── package.json              # Project dependencies & scripts
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (`>= v18.0.0`)
- npm (`>= 9.0.0`)
- A Supabase project & Face++ API key

---

### Installation & Local Setup

#### 1. Clone the repository
```bash
git clone https://github.com/keerthanas03/FaceVault.git
cd FaceVault
```

#### 2. Install dependencies
```bash
# Install root (Frontend) dependencies
npm install

# Install Backend dependencies
cd backend
npm install
cd ..
```

#### 3. Environment Variables Setup
Create a `.env` file inside the `backend/` directory:
```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
FACEPP_API_KEY=your_face++_api_key
FACEPP_API_SECRET=your_face++_api_secret
```

#### 4. Setup Database Schema
Execute the SQL script located at `backend/supabase_schema.sql` in your Supabase SQL Editor.

Optionally, run the seed script to populate demo data:
```bash
cd backend
node seed.js
cd ..
```

---

### Running the Application

Start both the backend API server and frontend development server:

#### Terminal 1: Backend Server
```bash
cd backend
npm start
```
*Backend API will run on `http://localhost:5000`*

#### Terminal 2: Frontend App
```bash
npm run dev
```
*Frontend will run on `http://localhost:5173`*

---

## 🛰️ API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Employee registration |
| `POST` | `/api/auth/login` | Employee authentication |
| `GET` | `/api/customers` | Retrieve customer database |
| `POST` | `/api/recognition/detect` | Perform facial recognition scan |
| `GET` | `/api/dashboard/stats` | Retrieve metrics and analytics |
| `GET` | `/api/notifications` | Fetch system & arrival notifications |
| `GET` | `/api/issues-management` | Fetch logged issues and security tickets |

---

## 📜 License

This project is licensed under the ISC License.