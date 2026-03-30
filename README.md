# DocVault — Full Stack SOP & Document Manager

## Stack
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: MySQL
- **Frontend**: Vanilla HTML/CSS/JS (single file)

## Project Structure
```
docvault/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # DB schema
│   ├── src/
│   │   ├── index.js            # Express server entry
│   │   └── routes/
│   │       └── docs.js         # CRUD routes
│   ├── .env                    # DB connection string
│   └── package.json
└── frontend/
    └── index.html              # Full app UI
```

## Setup

### 1. MySQL — create database
```sql
CREATE DATABASE docvault;
```

### 2. Backend setup
```bash
cd backend
npm install
# Edit .env with your MySQL credentials
npx prisma migrate dev --name init
npm run dev
```

### 3. Frontend
Open `frontend/index.html` in your browser.
Or serve it: `npx serve ../frontend`

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/docs | Get all docs |
| GET | /api/docs/:id | Get single doc |
| POST | /api/docs | Create doc |
| PUT | /api/docs/:id | Update doc |
| DELETE | /api/docs/:id | Delete doc |
| GET | /api/docs/search?q= | Search docs |
