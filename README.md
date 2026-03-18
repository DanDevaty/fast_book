<div align="center">

# FastBook — AI-Built Reservation System

### Full-stack booking app for small businesses — built in 1 day with AI tools.

![FastBook Demo](./screenshots/booking.png)

[![Live Demo](https://img.shields.io/badge/Live_Demo-000000?style=for-the-badge&logo=vercel)](https://fastbook.vercel.app)
[![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)

</div>

---

## What is this?

A reservation system for small businesses (salons, massage studios, car services).
Customers book online in 4 steps — admin manages everything from a dashboard.

**Built with GitHub Copilot Pro + Gemini in ~1 day.**

A full-stack booking and reservation web app with a React frontend and a Django REST Framework backend. 
Built using:
- **Frontend**: React (Vite) + Tailwind CSS + TypeScript
- **Backend**: Django + Django REST Framework + SimpleJWT
- **Database**: PostgreSQL

## Local Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL (or fallback to SQLite by changing `settings.py`)

### Backend (Django)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```
3. Install dependencies from `requirements.txt` (or if you don't have it, manually install them):
   ```bash
   pip install django djangorestframework djangorestframework-simplejwt psycopg2-binary django-cors-headers python-decouple
   ```
4. Copy `.env.example` to `.env` and fill in your DB/Email details.
5. Apply migrations and create a superuser for the admin panel:
   ```bash
   cd fastbook_backend
   python manage.py makemigrations api
   python manage.py migrate
   python manage.py createsuperuser
   ```
6. Run the server:
   ```bash
   python manage.py runserver
   ```
   *The API will run at http://127.0.0.1:8000/*

### Frontend (React)
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure `VITE_API_URL`.
   ```env
   VITE_API_URL=http://localhost:8000/api/
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```
   *The app will run at http://localhost:5173/*

---

## 🌍 VPS Deployment (Django + Gunicorn + Nginx)

1. Provision an Ubuntu Server and install dependencies:
   ```bash
   sudo apt update
   sudo apt install python3-pip python3-venv postgresql postgresql-contrib nginx
   ```
2. Setup the PostgreSQL Database and User.
3. Clone the repo to `/var/www/fastbook`.
4. Setup Python Virtual Env and install packages (`pip install gunicorn ...`).
5. Ensure `.env` is setup in production.
6. Collect static files:
   ```bash
   python manage.py collectstatic
   ```
7. Configure `systemd` service for Gunicorn (`/etc/systemd/system/gunicorn.service`):
   ```ini
   [Unit]
   Description=gunicorn daemon for FastBook
   After=network.target

   [Service]
   User=sammy
   Group=www-data
   WorkingDirectory=/var/www/fastbook/backend/fastbook_backend
   ExecStart=/var/www/fastbook/backend/venv/bin/gunicorn --access-logfile - --workers 3 --bind unix:/var/www/fastbook/backend/fastbook_backend/fastbook.sock fastbook_backend.wsgi:application
   ```
8. Configure Nginx (`/etc/nginx/sites-available/fastbook`):
   ```nginx
   server {
       listen 80;
       server_name your_domain.com;

       location = /favicon.ico { access_log off; log_not_found off; }
       location /static/ {
           root /var/www/fastbook/backend/fastbook_backend;
       }

       location / {
           include proxy_params;
           proxy_pass http://unix:/var/www/fastbook/backend/fastbook_backend/fastbook.sock;
       }
   }
   ```
9. Enable Nginx site and restart services.

---

## ☁️ Vercel Deployment (React Frontend)

1. Push your code to GitHub.
2. Sign in to Vercel and Import your GitHub repository.
3. **Framework Preset**: Vercel should auto-detect Vite.
4. **Root Directory**: `frontend`.
5. **Environment Variables**: Add `VITE_API_URL` pointing to your deployed Django backend API (e.g. `https://api.yourdomain.com/api/`).
6. Click **Deploy**. Vercel will install dependencies, build the React app, and deploy it.

---

### App Usage / Demo
- **Customer Booking Flow**: Navigating to the index will show step 1 (picking a service), then picking a generated TimeSlot (based on the service), entering details, and confirming. It will trigger a pending reservation.
- **Admin Panel**: Navigating to `/admin-login` allows the superuser to login, retrieve a JWT, and then manage (Confirm or Cancel) pending reservations on the `/admin-panel` page. Email notifications are triggered on creation if SMTP is configured.
