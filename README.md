# collegeView - College Discovery Platform

A production-grade, Full Stack College Discovery and Decision-Making Platform built using **ReactJS (Vite)**, **Tailwind CSS**, **Node.js (Express)**, and **PostgreSQL**.

## 🚀 Features Implemented
1. **College Listing, Search & Filters**: Search colleges dynamically by name or location. Apply multiple filters simultaneously, such as Maximum Annual Fees, Minimum Rating, and Institution Type (Public vs. Private). Sorted by Rating or Fees.
2. **College Detail View**: Open a modal to view an in-depth profile of any college including:
   - Description & overview.
   - List of offered courses and their duration/fees.
   - Placement statistics (Average vs. Highest salary packages).
   - Real-time student reviews with star ratings.
   - Add Review form to submit reviews dynamically.
3. **Compare Colleges**: Compare up to 3 colleges side-by-side. Displays a structured table comparing Location, Estd. Year, Rating, Annual Fees, Average Placement, and Highest Placement.
4. **Authentication & Saved Shortlist**:
   - Register and Login endpoints using secure password hashing (`bcryptjs`) and JSON Web Tokens (`jwt`).
   - Private shortlist bookmarks: Bookmarked colleges are saved directly to the database for logged-in users.
   - Custom tab displaying the user's shortlisted colleges.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Axios.
- **Backend**: Node.js, Express, pg (PostgreSQL Client), JWT, Bcrypt.js.
- **Database**: PostgreSQL.

---

## 💻 Local Setup

### 1. Database Configuration
1. Make sure you have a **PostgreSQL** instance running.
2. Create a database named `collegedunia_db`.
3. Open `backend/.env` and update the `DATABASE_URL`:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://postgres:Pappu@2003@localhost:5432/collegedunia_db?schema=public
   JWT_SECRET=your_jwt_secret
   ```

### 2. Seed Database
Run the following scripts to seed initial data:
```bash
cd backend
npm install
node seed.js         # Seeds core college data from colleges.csv
node seed-iit-nit.js # Seeds premium IIT, IIM, and NIT colleges
```

### 3. Running the Backend
```bash
npm run dev
```
The server will start on `http://localhost:5000`.

### 4. Running the Frontend
1. Open `frontend/.env` and make sure it has:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
2. Start the Vite server:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
The frontend will start on `http://localhost:5173`.

---

## 🌐 Production Deployment

This project is built to work seamlessly both locally and in production.

### Step 1: Database Setup (Neon / Supabase / Render)
1. Provision a free PostgreSQL database on [Neon.tech](https://neon.tech), [Supabase](https://supabase.com), or directly on Render.
2. Copy the database connection URL (e.g. `postgresql://user:password@ep-something.aws.neon.tech/dbname?sslmode=require`).

### Step 2: Deploy Backend to Render
1. Push your code to GitHub.
2. Log into [Render.com](https://render.com) and click **New > Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Click **Advanced** and add the following **Environment Variables**:
   - `DATABASE_URL` = *(Your PostgreSQL URL from Step 1)*
   - `PORT` = `5000`
   - `JWT_SECRET` = *(Choose a secure random string)*
6. Click **Deploy**. Copy your live URL once it's up (e.g. `https://college-discovery-backend.onrender.com`).

### Step 3: Deploy Frontend to Vercel
1. Log into [Vercel.com](https://vercel.com) and click **Add New > Project**.
2. Connect your GitHub repository.
3. Configure the following project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
4. Add the following **Environment Variable**:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api` *(Use your actual Render URL from Step 2)*
5. Click **Deploy**.

Your frontend is now connected to your live backend and database!
