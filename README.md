# AI-Based Food Donation System

A full-stack web application that reduces food waste by connecting surplus food donors with verified NGOs and delivery volunteers, supported by an AI Food Donation Assistant.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, JWT Authentication, bcryptjs
- **Database:** MongoDB with Mongoose
- **AI Chatbot:** Google Gemini API (`@google/genai`)

## Project Structure

```text
├── client/src/
│   ├── components/     # Navbar, Footer, ChatbotWidget, StatusLabel, ProtectedRoute
│   ├── context/        # AuthContext (in-memory session & token state)
│   ├── dashboards/     # DonorDashboard, NGODashboard, VolunteerDashboard
│   ├── hooks/          # useAuth
│   ├── pages/          # HomePage, LoginPage, RegisterPage, ConnectNGOsPage, ChatbotPage, AdminVerifyPage
│   ├── services/       # Axios API service
│   └── types/          # TypeScript interfaces
├── server/
│   ├── config/         # db.ts, auth.ts
│   ├── controllers/    # auth, donation, ngo, request, volunteer, chatbot, admin
│   ├── middleware/     # JWT auth, role authorization, input validation
│   ├── models/         # User, NGO, Donation, DonationRequest, VolunteerAssignment, AdminCredential
│   ├── routes/         # Express REST routers
│   ├── services/       # geminiService.ts
│   └── seed.ts         # Optional sample database seed script
├── server.ts           # Express + Vite server entry point
├── .env.example        # Environment variable template
└── package.json
```

## Setup Instructions (Windows & VS Code)

### Prerequisites
1. Install **Node.js** (v20 or later): https://nodejs.org/
2. Install **MongoDB Community Server** (or create a free MongoDB Atlas cluster): https://www.mongodb.com/try/download/community
3. Open the project folder in **Visual Studio Code**.

### Step 1: Install Dependencies
Open the VS Code terminal (`Ctrl + ~`) and run:
```bash
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Edit `.env` and set your values:
```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/food_donation_db
JWT_SECRET=replace_with_a_long_random_secret_string
ADMIN_PASSCODE=choose_an_admin_passcode
```
> Note: Keep `.env` private and never commit it to GitHub.

### Step 3: (Optional) Seed Sample Data
If you have `MONGODB_URI` configured and want sample users, NGOs, and donations:
```bash
npm run seed
```
Sample accounts created by the seed script (password `Password@123`):
- Donor: `donor@example.com`
- Verified NGO: `ngo1@example.com`
- Pending NGO: `pendingngo@example.com`
- Volunteer: `volunteer@example.com`

### Step 4: Run the Application
Start the full-stack development server (Express API + Vite frontend on port `3000`):
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### Production Build
```bash
npm run build
npm start
```

## REST API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a Donor, NGO, or Volunteer account.
- `POST /api/auth/login` — Authenticate and receive a JWT token.
- `POST /api/auth/logout` — Log out current session.
- `GET /api/auth/me` — Fetch the authenticated user's profile.

### Donations (`/api/donations`)
- `GET /api/donations` — Browse available food donations (supports `search`, `category`, `foodType`, `location`).
- `GET /api/donations/my` — (Donor) View own donations, NGO requests, and volunteer status.
- `GET /api/donations/:id` — View single donation details.
- `POST /api/donations` — (Donor) Create a new surplus food donation.
- `PUT /api/donations/:id` — (Donor owner) Edit an `Available` or `Requested` donation.
- `DELETE /api/donations/:id` — (Donor owner) Delete an `Available` or `Requested` donation.

### NGOs (`/api/ngos`)
- `GET /api/ngos` — List admin-verified NGOs.
- `GET /api/ngos/search?q=...&city=...` — Search verified NGOs by city, name, or address.
- `GET /api/ngos/me` — (NGO) Get logged-in NGO profile and verification status.
- `POST /api/ngos/register` — (NGO) Submit or update NGO organization details.

### Donation Requests (`/api/requests`)
- `POST /api/requests` — (Verified NGO) Request an available donation.
- `GET /api/requests` — (Donor / NGO) View incoming or submitted donation requests.
- `PATCH /api/requests/:id/respond` — (Donor owner) Accept or reject a pending request (`{ action: 'accept' | 'reject' }`).
- `PATCH /api/requests/:id/confirm-received` — (NGO owner) Confirm food received and mark donation `Completed`.

### Volunteers (`/api/volunteer`)
- `GET /api/volunteer/tasks` — (Volunteer) View unassigned donor-accepted delivery tasks (contact numbers hidden until assigned).
- `GET /api/volunteer/my-tasks` — (Volunteer) View assigned and completed deliveries with donor and NGO contact info.
- `POST /api/volunteer/tasks/:donationId/accept` — (Volunteer) Accept an available delivery task.
- `PATCH /api/volunteer/assignments/:id/pickup` — (Assigned Volunteer) Mark food as `Picked Up`.
- `PATCH /api/volunteer/assignments/:id/deliver` — (Assigned Volunteer) Mark food as `Delivered`.

### AI Chatbot (`/api/chatbot`)
- `POST /api/chatbot/message` — Send a message and conversation history to the Gemini-powered Food Donation Assistant.

### NGO Verification (`/api/admin`)
- `GET /api/admin/status` — Check whether admin passcode is configured.
- `POST /api/admin/setup` — One-time admin passcode setup when `ADMIN_PASSCODE` env var is unset.
- `POST /api/admin/login` — Authenticate to the NGO verification portal.
- `GET /api/admin/ngos` — (Admin) List all NGO registrations.
- `PATCH /api/admin/ngos/:id/verify` — (Admin) Approve (`verified`) or reject (`rejected`) an NGO.
