# Document 12: Project Setup & Operations – TechPulse AI

## 1. Local Development Setup

### 1.1 Prerequisites
- **Node.js:** v18.0.0 or higher (v22 LTS recommended)
- **npm:** v9.0.0 or higher
- **Git:** Installed and configured
- **MongoDB Atlas Cluster:** An active MongoDB Atlas URI with IP whitelist `0.0.0.0/0`
- **Groq API Key:** Free key from [console.groq.com](https://console.groq.com)

---

### 1.2 Clone Repository & Install Dependencies
Clone the private repository:
```bash
git clone https://github.com/nithyashreej11/techpulse-ai.git
cd techpulse-ai
```

Install root, backend, and frontend dependencies:
```bash
# Install root script orchestrator
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### 1.3 Configure Environment Variables
Inside the `server/` directory, create your local `.env` file from the provided template:
```bash
cd ../server
cp .env.example .env
```

Populate the `.env` file with your verified credentials:
```env
PORT=5001
NODE_ENV=development

# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://techpulse_admin:TechPulse2026%21@cluster0.h81emnk.mongodb.net/techpulse?retryWrites=true&w=majority

# JWT Security
JWT_SECRET=f9a8b1c4e2d3e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0
JWT_EXPIRES_IN=7d

# Groq AI Provider
GROQ_API_KEY=gsk_your_groq_key_here
GROQ_MODEL=openai/gpt-oss-120b
GROQ_FALLBACK_MODEL=qwen/qwen3.8-27b

# Tavily AI Search (Grounding)
TAVILY_API_KEY=tvly-your_tavily_key_here

# Cron Webhook Secret
CRON_SECRET=techpulse_secure_cron_webhook_key_2026

# Local Client Origin
CLIENT_URL=http://localhost:5173
```

---

### 1.4 Start Development Servers
From the root directory, launch both the backend server and frontend client concurrently:
```bash
# From project root:
npm run dev
```

Alternatively, run them in separate terminal windows:
```bash
# Terminal 1: Backend API (runs on http://localhost:5001)
cd server
npm run dev

# Terminal 2: Vite PWA Frontend (runs on http://localhost:5173)
cd client
npm run dev
```

Open your browser and navigate to:
**`http://localhost:5173`**

Log in using the pre-seeded admin credentials:
- **Email:** `admin@techpulse.ai`
- **Password:** `TechPulse2026!`

---

## 2. Testing & Quality Verification

### 2.1 Running Automated Backend Tests
Run the Jest test suite covering API routes, authentication validation, and security headers:
```bash
cd server
npm test
```

### 2.2 Testing Production TypeScript Compilation
Verify that all TypeScript types and JSX bundle cleanly:
```bash
# Server compilation check:
cd server
npm run build

# Client compilation and PWA bundle check:
cd client
npm run build
```

### 2.3 Running Standalone News Ingestion Script
Test the live ingestion pipeline directly from the command line:
```bash
cd server
npm run ingest
```

---

## 3. Operations & Maintenance

### 3.1 Inspecting Server Logs
- **Local:** Inspect terminal output formatted with `[TechPulse AI Server]`, `[NewsIngestion]`, and `[MongoDB]`.
- **Render Dashboard:** Navigate to your Web Service in [dashboard.render.com](https://dashboard.render.com/) $\rightarrow$ **Logs** tab to view real-time production output, request latencies, and cron trigger executions.

### 3.2 Key Rotation Procedure
If an API key or password is compromised:
1. **Groq API Key:**
   - Generate a new key in [Groq Console](https://console.groq.com/keys).
   - Update `GROQ_API_KEY` in `server/.env` (locally) and in Render **Environment** dashboard.
   - Click **Save Changes** on Render; the service will perform a zero-downtime redeployment.
2. **MongoDB Password:**
   - In MongoDB Atlas $\rightarrow$ **Database Access** $\rightarrow$ **Edit Password**.
   - URL-encode any special characters in the connection string.
   - Update `MONGODB_URI` in Render and local `.env`.
3. **JWT Secret:**
   - Generate a new 256-bit hex secret using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - Update `JWT_SECRET` on Render. *(Note: Active sessions will expire, requiring re-login).*
