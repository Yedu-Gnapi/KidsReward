# ⭐ Kids Reward System

A complete full-stack web app to help parents improve children's discipline, study habits, and responsibility through task management, reward points, and daily habit tracking.

---

## 🌟 Key Features

### 👨‍👧 Parent (Web App)
- Register/Login with JWT authentication
- Add multiple kid profiles with avatar selection
- **Generate QR Code** for each kid (kids scan to login)
- Create, assign, and manage tasks with point values
- **Approve/Reject** task completions with photo proof review
- Create reward store items (toys, screen time, chocolate, etc.)
- **Approve/Reject** reward redemption requests
- Assign daily habits for kids to track
- View progress charts and point history
- Badge system automatically awards kids

### 👶 Kid (QR Code Access Only)
- Kids login **only via QR code** from parent
- View personal dashboard with points and level
- See assigned tasks and mark them as complete
- Upload **photo proof** when completing tasks
- Request reward redemption (needs parent approval)
- Complete daily habits to earn bonus points
- View earned badges and achievements

---

## 🔄 Workflow

```
Parent creates task → Kid sees task → Kid marks done (with photo) 
→ Parent gets notification → Parent approves → Points awarded ✅

Kid requests reward → Points deducted → Parent approves 
→ Reward granted (or rejected & refund) 🎁
```

---

## 🚀 Step-by-Step Setup Guide

### Prerequisites
- Node.js v18+
- PostgreSQL 14+
- npm or yarn

---

### STEP 1: Clone / Extract the Project

```bash
# Extract the project zip
unzip KidsRewardSystem.zip
cd KidsRewardSystem
```

---

### STEP 2: Setup PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE kids_reward;

# Exit psql
\q
```

---

### STEP 3: Configure Backend Environment

```bash
cd backend
```

Create `.env` file (already included, edit if needed):
```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres        ← Change to your postgres password
POSTGRES_SERVER=localhost
POSTGRES_PORT=5432
POSTGRES_DB=kids_reward
JWT_SECRET_KEY=kidsreward_super_secret_key_2024
PORT=8010
FRONTEND_URL=http://localhost:3010
BACKEND_URL=http://localhost:8010
```

---

### STEP 4: Install & Start Backend

```bash
cd backend
npm install
npm start
```

✅ You should see:
```
✅ Database initialized successfully
🚀 Kids Reward System Backend running on port 8010
```

> The backend **auto-creates all database tables** on first run!

---

### STEP 5: Install & Start Frontend

Open a **new terminal tab**:

```bash
cd frontend
npm install
npm start
```

✅ The app opens at: **http://localhost:3000**

---

### STEP 6: Create Your Parent Account

1. Go to `http://localhost:3000`
2. Click **"Create Account"**
3. Enter your name, email, password
4. You're now on the Parent Dashboard!

---

### STEP 7: Add a Kid Profile

1. Click **"My Kids"** in the sidebar
2. Click **"Add Kid"**
3. Enter name, age, choose avatar
4. Click **"Add Kid"** ✅

---

### STEP 8: Generate QR Code for Kid

1. On the Kids page, click **"📱 Show QR Code"** for your child
2. A QR code appears with a token
3. The kid scans this OR copies the token to login

---

### STEP 9: Kid Logs In

**Option A - Scan QR:**
- Kid opens `http://localhost:3000/kid-login`
- Scans QR code (if device has camera)

**Option B - Copy Token:**
- Parent copies the token
- Kid goes to `http://localhost:3000/kid-login`
- Pastes the token in the box
- Clicks "Enter My Space!" 🚀

---

### STEP 10: Create Tasks & Rewards

**As Parent:**
1. Go to **Tasks** → Click "New Task"
2. Assign to kid, set points, add due date
3. Go to **Rewards** → Click "Add Reward"
4. Create rewards kids can earn (chocolate 🍫, screen time 📺, toys 🧸)

---

### STEP 11: Create Daily Habits

1. Go to **Habits** → Click "Add Habit"
2. Assign to kid (homework 📚, exercise 🏃, brush teeth 🦷)
3. Kids complete habits daily to earn bonus points

---

### STEP 12: Approval Flow

**Kid side:**
- Sees task in "My Tasks"
- Clicks "I Did It!" → optionally uploads photo
- Status becomes "Waiting for Mom/Dad"

**Parent side:**
- Goes to **Approvals** tab → sees notification count
- Views photo proof (if uploaded)
- Clicks **"Approve"** → points auto-awarded
- OR clicks **"Reject"** → task goes back to kid

**Reward Redemption:**
- Kid goes to Rewards Shop → clicks "Request This!"
- Parent sees it in Approvals → Reward Requests tab
- Parent approves → reward granted
- Parent rejects → points refunded automatically

---

## 🐳 Docker Setup (Alternative)

```bash
# Build and start everything
docker-compose up --build

# Access:
# Frontend: http://localhost:3010
# Backend:  http://localhost:8010
```

---

## 📁 Project Structure

```
KidsRewardSystem/
├── backend/
│   ├── routes/
│   │   ├── auth.js         # Login, Register, Kid QR Login
│   │   ├── kids.js         # Kid profiles + QR generation
│   │   ├── tasks.js        # Task CRUD + approve/reject
│   │   ├── rewards.js      # Rewards + redemption workflow
│   │   └── habits.js       # Daily habits + dashboard stats
│   ├── middleware/
│   │   └── auth.js         # JWT verification
│   ├── db.js               # PostgreSQL + auto table creation
│   ├── server.js           # Express server
│   └── .env                # Environment config
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Login.js           # Parent login
│       │   ├── Register.js        # Parent registration
│       │   ├── KidLogin.js        # Kid QR login
│       │   ├── Dashboard.js       # Parent dashboard
│       │   ├── Kids.js            # Kid profiles + QR codes
│       │   ├── Tasks.js           # Task management
│       │   ├── Rewards.js         # Reward store management
│       │   ├── Habits.js          # Habit management
│       │   ├── Approvals.js       # Approve tasks & rewards
│       │   ├── Progress.js        # Charts & analytics
│       │   ├── KidDashboard.js    # Kid home page
│       │   ├── KidTasks.js        # Kid task view
│       │   ├── KidRewards.js      # Kid reward shop
│       │   ├── KidHabits.js       # Kid daily habits
│       │   └── KidBadges.js       # Kid achievements
│       ├── components/
│       │   └── Sidebar.js         # Navigation sidebar
│       ├── context/
│       │   └── AuthContext.js     # Auth state management
│       ├── utils/
│       │   └── api.js             # Axios API client
│       └── App.js                 # Routing
│
└── docker-compose.yml
```

---

## 🗄️ Database Tables

| Table | Description |
|-------|-------------|
| users | Parent accounts |
| kids | Kid profiles with QR tokens |
| tasks | Tasks assigned to kids |
| rewards | Reward store items |
| redeemed_rewards | Redemption requests |
| habits | Daily habits |
| habit_logs | Daily habit completions |
| badges | Kid achievements |
| point_history | Full points audit trail |

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Parent register |
| POST | /api/auth/login | Parent login |
| POST | /api/auth/kid-login | Kid QR login |
| GET | /api/kids | Get all kids |
| POST | /api/kids | Create kid |
| GET | /api/kids/:id/qr | Generate QR code |
| GET | /api/tasks | Get tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id/complete | Kid completes task |
| PUT | /api/tasks/:id/approve | Parent approves task |
| PUT | /api/tasks/:id/reject | Parent rejects task |
| GET | /api/rewards | Get rewards |
| POST | /api/rewards | Create reward |
| POST | /api/rewards/redeem | Kid redeems reward |
| GET | /api/rewards/redemptions | Get redemption requests |
| PUT | /api/rewards/redemptions/:id/approve | Approve redemption |
| POST | /api/habits | Create habit |
| POST | /api/habits/:id/complete | Kid completes habit |

---

## 🎯 Badge System

Badges are automatically awarded when conditions are met:

| Badge | Condition |
|-------|-----------|
| 🌟 First Step | Complete first task |
| 🦸 Task Hero | Complete 5 tasks |
| ⭐ Super Star | Complete 10 tasks |
| 💰 Point Master | Earn 100 points |
| 🏆 Champion | Earn 500 points |

---

## 💡 Tech Stack

- **Frontend:** React 18, React Router v6, Chart.js, Axios
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Auth:** JWT (JSON Web Tokens)
- **QR Code:** `qrcode` npm package
- **File Upload:** Multer (photo proof)
- **Docker:** docker-compose for easy deployment

---

## 🛠️ Troubleshooting

**Q: Backend won't start?**
- Check PostgreSQL is running: `pg_ctl status`
- Verify `.env` has correct postgres password

**Q: "Invalid QR code" error?**
- Make sure you copy the token exactly (no spaces)
- Token expires if kid profile is deleted

**Q: CORS errors?**
- Make sure `FRONTEND_URL` in backend `.env` matches where frontend runs

**Q: Photos not showing?**
- Backend must be running (it serves `/uploads/` folder)
- Image limit is 5MB
