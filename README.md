# 🐝 HelpHive — Local Services, Simply Done

A clean, minimalist full-stack MERN application for booking local home services.

## Stack
- **Frontend**: React.js 18, React Router v6, custom CSS (warm minimal design)
- **Backend**: Node.js + Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT tokens

## Quick Start

```bash
# 1. Install all dependencies
npm run install-all

# 2. Set up environment
cp backend/.env.example backend/.env
# Edit MONGO_URI in backend/.env

# 3. Seed demo data
node backend/utils/seed.js

# 4. Run both servers
npm run dev
```

Open **http://localhost:3000**

## Demo Logins
| Role     | Email                | Password |
|----------|----------------------|----------|
| Customer | user@demo.com        | demo123  |
| Provider | provider@demo.com    | demo123  |
| Admin    | admin@demo.com       | demo123  |

## Commands
```bash
npm run dev          # Start both servers (port 3000 + 5000)
npm run server       # Backend only
npm run client       # Frontend only
node backend/utils/seed.js  # Seed demo data
```

## Features
- Browse and search services by category
- 3-step booking flow with urgent/scheduled options
- Provider dashboard with accept/start/complete workflow
- Admin panel for KYC verification and user management
- Review system after completed bookings
- Role-based access (User, Provider, Admin)
