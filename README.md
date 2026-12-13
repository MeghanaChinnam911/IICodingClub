# Vignan Coding Club — DSA Program Portal (MERN)

Official full-stack **MongoDB Atlas, Express.js, React.js (Tailwind CSS), Node.js** platform for the **Vignan Coding Club DSA Program**.

## Core Features

1. **Registration No-Based Student Accounts & Fixed Coordinator Login**
   - Student registration uses **Registration No** (`251FA04XXX`) as the unique primary identifier (one account per Registration No), Name, any valid Email (e.g. `vu.251fa04001@gmail.com`), Section (`1`–`18`), and an 8+ character password.
   - Sign in using either **Registration No** or **Email**.
   - Single fixed Coordinator account configured via `COORDINATOR_EMAIL` and `COORDINATOR_PASSWORD` environment variables.

2. **Problem Hub & Direct LeetCode Navigation**
   - Complete curriculum of **104 LeetCode problems** organized across **10 Learning Modules** (Module 1 to Module 10).
   - Each card displays the problem number, exact title, module name, primary algorithm, difficulty badge (`Easy` / `Medium` / `Hard`), and opens `https://leetcode.com/problems/<slug>/` directly in a new tab.
   - Personal progress tracking with `"Solved"` and `"Needs Review"` toggles and module-wise completion bars.

3. **Conceptual Syllabus & Resources**
   - Shared theoretical guide for all 10 modules: **Definition**, **Why to Use**, **When to Use**, **Applications**, **Basic Algorithm & Approach**, complexity notes, and linked module problems.

4. **Peer Group & Overall Leaderboard**
   - Toggle between **My Peer Group** and **Overall Club** rankings by Section and top solvers (identified by Registration No).

5. **Coordinator Dashboard**
   - Role-protected admin panel showing batch/section completion rates, module completion breakdown, and registered student progress.

## Live Deployment (Render Backend + Vercel Frontend)

### Backend (Render: `https://iicodingclub.onrender.com`)
- **Build Command**: `npm --prefix server install` (or `npm run build`)
- **Start Command**: `npm start`
- **Environment Variables**: `MONGO_URI`, `JWT_SECRET`, `COORDINATOR_EMAIL`, `COORDINATOR_PASSWORD`, `CLIENT_URL` (optional comma-separated custom domains; `*.vercel.app` origins are allowed automatically).

### Frontend (Vercel)
- **Root Directory**: `client`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**: `VITE_API_URL=https://iicodingclub.onrender.com` (also pre-configured in `client/.env.production`).
