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
   - `VITE_API_URL`
   - `VITE_RAZORPAY_KEY_ID`
3. Execute the SQL schema (`backend/database.sql`) in your Supabase project.

### Running the App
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
