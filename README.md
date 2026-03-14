# Abhivyakti Game Stalls

Welcome to the **Abhivyakti Game Stalls** platform! This system is designed to manage games, pricing tiers, and online Razorpay payments for the Abhivyakti college fest. 

## Tech Stack
- **Frontend**: React, Vite, Zustand, React Query, Tailwind CSS (via local vanilla CSS integration)
- **Backend**: Node.js, Express, Zod
- **Database**: Supabase (PostgreSQL)
- **Payments**: Razorpay

## Getting Started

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
The recommended way to deploy the frontend on platforms like Vercel or Netlify is to connect your Git repository directly:
1. Push your project to GitHub/GitLab.
2. Connect the repository to your Vercel/Netlify account.
3. Configure the required frontend environment variables (`VITE_API_BASE_URL`, `VITE_RAZORPAY_KEY_ID`, `VITE_GOOGLE_CLIENT_ID`) in the platform's project settings.
4. The platform will automatically run the build command (`npm run build`) and host the output `dist/` folder.

*Manual Build (if not using automated deployments):*
```bash
cd frontend
npm install
npm run build
```
This generates a `dist/` folder containing the static production assets.

**Backend (Node.js ES Modules)**:  
The Node API **does not require a build step**. It runs the raw JavaScript natively. Simply install the dependencies and execute the entry point.
```bash
cd backend
npm install
node src/index.js
```
For production environments (like Render, Railway, or VPS), you can directly use `node src/index.js` or a process manager like PM2 (`pm2 start src/index.js --name "gamestalls-api"`).
