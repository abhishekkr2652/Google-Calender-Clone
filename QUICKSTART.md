# Quick Start Guide

## Prerequisites
- Node.js v18+ installed
- npm v9+ installed

## Installation (One Command)

```bash
npm run install:all
```

This installs all dependencies for both frontend and backend.

## Running the Application

### Option 1: Run Both Servers (Recommended)
```bash
npm run dev
```

This starts:
- Backend API server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Option 2: Run Separately

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Terminal 2:**
```bash
cd frontend
npm run dev
```

## First Steps

1. Open `http://localhost:3000` in your browser
2. Click the "Create" button to create your first event
3. Switch between Month, Week, and Day views using the sidebar
4. Click on any event to edit or delete it

## Troubleshooting

### Port Already in Use
If port 3000 or 5000 is already in use:
- Frontend: Edit `frontend/vite.config.ts` and change the port
- Backend: Set `PORT` environment variable: `PORT=5001 npm run dev`

### Database Issues
The SQLite database is created automatically. If you need to reset:
- Delete `backend/database.sqlite`
- Restart the backend server

### Dependencies Issues
If you encounter dependency issues:
```bash
# Clean install
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

## Next Steps

See the main [README.md](./README.md) for:
- Detailed architecture documentation
- API documentation
- Business logic explanations
- Future enhancements

