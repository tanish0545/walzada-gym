# Walzade Health & Fitness Club — Full-Stack Web Application

A vibrant, colourful light-theme, pure 2D web application and admin platform built for **Walzade Health & Fitness Club** in Nashik, Maharashtra, India.

---

## Tech Stack

- **Frontend:** React.js (JavaScript / JSX only — no TypeScript), Vite, Tailwind CSS, Framer Motion, Lottie (`lottie-react`), React Router DOM, Lucide React, and custom 2D SVG anatomical & fitness illustrations (no Three.js / no 3D).
- **Backend:** PHP 8.2+ REST API with PDO prepared statements, HTTP-only session authentication, CSRF protection, login rate limiting, and validated file uploads.
- **Database:** MySQL 8+ normalized schema (`backend/database/database.sql`).

---

## Directory Structure

```text
c:\Walzada gym\
├── frontend/
│   ├── public/
│   │   ├── images/             # 2D WebP photography & flat 2D SVG anatomical diagrams
│   │   ├── favicon.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── components/         # Navbar, Footer, MembershipModal, GoalSelector2D, AnatomyDiagram2D, LottiePulseBadge
│   │   ├── context/            # SiteDataContext, AuthContext
│   │   ├── data/               # Confirmed baseline defaults, 35 exercises, Indian nutrition guide
│   │   ├── layouts/            # PublicLayout
│   │   ├── pages/              # Public pages + /admin/login + /admin/dashboard (12 modules)
│   │   └── services/           # REST API client
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── api/                    # REST API front controller (index.php + .htaccess)
│   ├── config/                 # Env loader, PDO Database factory, validation & upload helpers
│   ├── controllers/            # PublicController, AuthController, AdminController
│   ├── database/               # database.sql & seed.sql
│   ├── middleware/             # CORS, session, CSRF, rate limit & requireAdmin middleware
│   ├── models/                 # SiteContentModel, EnquiryModel
│   ├── setup/                  # CLI installer (install.php) & admin provisioning (create_admin.php)
│   ├── uploads/                # Secure image & video storage (.htaccess hardened)
│   ├── .env.example
│   └── router.php              # Local PHP dev router (/api and /uploads with byte-range video support)
└── README.md
```

---

## Setup & Installation

1. **Configure Backend Environment:**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Configure `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, and `FRONTEND_ORIGIN`.

2. **Initialize Database & Seed Data:**
   ```bash
   php backend/setup/install.php
   ```

3. **Create Administrator Account (CLI-only):**
   ```bash
   php backend/setup/create_admin.php --email="owner@yourdomain.com" --name="Club Administrator"
   ```
   Sign in at `/admin/login` using the generated one-time password and set your permanent password when prompted.

4. **Install Frontend Dependencies:**
   ```bash
   cd frontend
   npm install
   ```

5. **Run Development Servers:**
   ```bash
   # Terminal 1 — PHP REST API & uploads server
   php -d upload_max_filesize=100M -d post_max_size=105M -S 127.0.0.1:8000 backend/router.php

   # Terminal 2 — Vite dev server
   cd frontend
   npm run dev
   ```

6. **Production Build:**
   ```bash
   cd frontend
   npm run build
   ```
