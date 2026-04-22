# Campus Facility Damage Report

A web application for reporting and tracking campus facility damage. Built with Go backend, React frontend, and Supabase database.

## Project Structure

```
campus-damage-report/
├── backend/          # Go backend with Gin
├── frontend/         # React frontend with Vite
├── database.sql      # Supabase database schema
└── README.md
```

## Prerequisites

- Go 1.21+
- Node.js 18+
- Supabase account

## Setup

### 1. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor
3. Copy and paste the contents of `database.sql`
4. Run the SQL to create the table

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your Supabase credentials:
```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run the backend:
```bash
go run main.go
```

The API will be available at http://localhost:8080

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:5173

## Features

- **Submit Report**: Students can submit damage reports with details
- **View Reports**: View all submitted reports
- **Track Status**: Track your reports using your email
- **Admin Panel**: Admin can update report status (pending → in-progress → completed)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/reports | Create new report |
| GET | /api/reports | Get all reports |
| GET | /api/reports/:id | Get single report |
| PUT | /api/reports/:id/status | Update report status |
| GET | /api/reports/track/:email | Track reports by email |

## Environment Variables

### Backend (.env)
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anon key (found in Settings → API)