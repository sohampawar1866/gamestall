# Abhivyakti Game Stalls

Welcome to the **Abhivyakti Game Stalls** platform! This system is designed to manage games, pricing tiers, and online Razorpay payments for the Abhivyakti college fest. 

## Tech Stack
- **Frontend**: React, Vite, Zustand, React Query, Tailwind CSS (via local vanilla CSS integration)
- **Backend**: Node.js, Express, Zod
- **Database**: Supabase (PostgreSQL)
- **Payments**: Razorpay

## Getting Started
Please refer to the `STRUCTURE.md` file for an outline of the repository logic and architecture.

### Environment Setup
1. Create a `.env` in the `backend/` mirroring the required environment variables (see `backend/config/env.js`).
2. Create a `.env` in the `frontend/` containing:
   - `VITE_API_BASE_URL`
   - `VITE_RAZORPAY_KEY_ID`
   - `VITE_GOOGLE_CLIENT_ID`
3. Execute the SQL schema (`backend/database.sql`) in your Supabase project.

### Running Locally
**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Backend:**
```bash
cd backend
npm install
npm run dev
```

### Dependency Management
To ensure the project remains secure, automatic GitHub Dependabot scans are enabled. 
You can manually audit and update the project's dependencies locally using the built-in scripts on both the `/frontend` and `/backend`:
```bash
npm run audit        # Scans for vulnerabilities
npm run audit:fix    # Automatically patches safe, non-breaking vulnerability updates
npm run update:deps  # Forces an update to the latest minor/patch versions of all packages
```

### Deployment & Build Process
**Frontend (Vite + React)**:  
The frontend requires a build step to bundle the Javascript and CSS for production.
```bash
cd frontend
npm install
npm run build
```
This generates a `dist/` folder which can be hosted on static platforms like Vercel, Netlify, or AWS S3.

**Backend (Node.js ES Modules)**:  
The Node API **does not require a build step**. It runs the raw JavaScript natively. Simply install the dependencies and execute the entry point.
```bash
cd backend
npm install
node src/index.js
```
For production environments (like Render, Railway, or VPS), you can directly use `node src/index.js` or a process manager like PM2 (`pm2 start src/index.js --name "gamestalls-api"`).
