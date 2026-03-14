# Application Structure

The Abhivyakti Game Stalls platform uses a monorepo setup, strictly splitting the Client (Frontend) and the Server (Backend).

## directory: `/.github`
Contains CI/CD and repository automation configurations.
- **`dependabot.yml`**: A GitHub-native configuration file instructing Dependabot to scan the `/frontend` and `/backend` `package.json` matrices weekly, automatically opening Pull Requests to patch vulnerable or outdated ecosystem dependencies.

## directory: `/backend`
Node.js + Express REST API managing the application's business logic, state mutations, and payment verifications. 
- **`src/config/`**: Sets up DB clients, standardizes environment variables using Zod, handles Razorpay SDK configurations, and initializes the Google OAuth2Client.
- **`src/middleware/`**: Handles authentication (JWT verification), admin access roles, error handling, and express rate limits.
- **`src/controllers/`**: Extracts data from requests and passes it to services. Includes the `googleLogin` controller which auto-registers students using Google ID tokens.
- **`src/services/`**: The core business logic layer. Handles computing revenue cuts, determining house points, verifying razorpay payload signatures, etc.
- **`src/routes/`**: Simple mapping of endpoints to the correct middleware + controller.

## directory: `/frontend`
React single-page-application built heavily on modern hooks architecture and a custom design system.
- **`src/components/`**: Reusable generic pieces of the UI like navbars, stall lists, payment modals, and the Google Login button wrapper.
- **`src/pages/`**: Routable views connecting different components together (e.g. `HomePage`, `StallPage`, `LoginPage`).
- **`src/store/`**: Global state management powered by Zustand (e.g. tracking the authenticated student JWT token & auth state).
- **`src/utils/`**: Shared helpers. Includes standard pre-configured Axios instances intercepting outgoing requests to attach Bearer tokens.

### Data Flow
1. User clicks "Pay" on the Frontend.
2. Frontend calls `POST /api/payments/create-order` -> Backend speaks to Razorpay & creates an order ID, saving it as `pending`.
3. Frontend uses `order_id` to open Razorpay UI.
4. User completes payment successfully.
5. Frontend calls `POST /api/payments/verify` -> Backend verifies `x-razorpay-signature`, updates internal DB to `captured`, computes revenue shares, awards points to the user's house.
6. Frontend navigates to Receipt page on 200 OK.
