# Document 9: Deployment Guide – TechPulse AI

## 1. Prerequisites Checklist
Before initiating production deployment, ensure you have:
1. **GitHub Account:** Access to the private repository `https://github.com/nithyashreej11/techpulse-ai`.
2. **MongoDB Atlas Account:** Active M0 Free Cluster with Network Access IP `0.0.0.0/0`.
3. **Groq API Key:** Active key from [console.groq.com](https://console.groq.com).
4. **Vercel Account:** Free Hobby tier at [vercel.com](https://vercel.com).
5. **Render Account:** Free Web Service tier at [render.com](https://render.com).

---

## 2. Environment Variables Matrix

### Backend (Render Web Service)
| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production optimizations and sanitized logs |
| `PORT` | `10000` | Port assigned by Render |
| `MONGODB_URI` | `mongodb+srv://techpulse_admin:TechPulse2026%21@cluster0.h81emnk.mongodb.net/techpulse?retryWrites=true&w=majority` | Cloud connection string |
| `JWT_SECRET` | `f9a8b1c4e2d3e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0` | 256-bit random secret for signing tokens |
| `JWT_EXPIRES_IN`| `7d` | Session expiration window |
| `GROQ_API_KEY` | `gsk_...` | Groq inference API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Primary high-performance reasoning model |
| `GROQ_FALLBACK_MODEL` | `qwen/qwen3.8-27b` | Automatic fallback model |
| `TAVILY_API_KEY` | `tvly-...` | Web search grounding key for current event queries |
| `CRON_SECRET` | `techpulse_secure_cron_webhook_key_2026` | Webhook authorization secret for scheduled cron |
| `CLIENT_URL` | `*` (or your Vercel URL) | Allowed CORS origin |

### Frontend (Vercel)
| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `https://techpulse-ai-server.onrender.com/api` | HTTPS URL of your deployed Render backend |

---

## 3. Step-by-Step Backend Deployment (Render)
1. Sign in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** $\rightarrow$ **Web Service**.
3. Select **Build and deploy from a Git repository** and connect `nithyashreej11/techpulse-ai`.
4. Configure the service settings:
   - **Name:** `techpulse-ai-server`
   - **Region:** Any (e.g., Singapore or Oregon)
   - **Branch:** `main`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. Click **Advanced** $\rightarrow$ **Add Environment Variable** and enter the backend variables listed above.
6. Click **Create Web Service**.
7. Once deployment finishes, copy your live backend HTTPS URL (e.g., `https://techpulse-ai-server.onrender.com`).
8. Test the health endpoint: `https://techpulse-ai-server.onrender.com/api/health`. It will return `{ "status": "healthy" }`.

---

## 4. Step-by-Step Frontend Deployment (Vercel)
1. Sign in to [Vercel Dashboard](https://vercel.com/).
2. Click **Add New...** $\rightarrow$ **Project**.
3. Import your GitHub repository `nithyashreej11/techpulse-ai`.
4. Configure the Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** Edit and select `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Expand **Environment Variables**:
   - Key: `VITE_API_URL`
   - Value: `https://techpulse-ai-server.onrender.com/api` *(your Render backend URL)*
6. Click **Deploy**.
7. Vercel will build and assign a permanent HTTPS domain (e.g., `https://techpulse-ai.vercel.app`).

---

## 5. Automated Daily Ingestion Setup (GitHub Actions)
To ensure the news pipeline runs daily at **7:00 AM IST** without relying on an open browser:
1. In your GitHub repository `nithyashreej11/techpulse-ai`, navigate to **Settings** $\rightarrow$ **Secrets and variables** $\rightarrow$ **Actions**.
2. Click **New repository secret** and add:
   - `BACKEND_API_URL`: `https://techpulse-ai-server.onrender.com`
   - `CRON_SECRET`: `techpulse_secure_cron_webhook_key_2026`
3. The workflow defined in `.github/workflows/daily-ingestion.yml` will automatically execute every day at `01:30 UTC` (7:00 AM IST) and wake the server to ingest fresh stories.

---

## 6. Mobile PWA Installation Instructions
### Android (Google Chrome):
1. Open your live Vercel URL (e.g. `https://techpulse-ai.vercel.app`) in Google Chrome.
2. Log in using your admin credentials.
3. Chrome will automatically display an **"Install app"** banner, or click the **"Install App"** floating card at the bottom right.
4. Alternatively, tap the **three-dot menu (⋮)** in the upper right corner and select **"Add to Home screen"** / **"Install app"**.
5. The **TechPulse AI** icon will appear on your phone's home screen and app launcher.
6. Tap the icon to launch TechPulse AI in standalone fullscreen mode without any browser address bar.

### iOS (Apple Safari):
1. Open the URL in Safari on your iPhone.
2. Tap the **Share icon** (rectangle with an arrow pointing upward) at the bottom toolbar.
3. Scroll down and tap **"Add to Home Screen"**.
4. Confirm by tapping **Add**. The app icon is now installed on your iOS home screen.

---

## 7. Production Troubleshooting
- **Backend Slow on First Load (Cold Starts):** Render free tier spins down after 15 minutes of inactivity. The first request after spin-down takes $\sim 30\text{s}$ to boot. Subsequent requests respond in $< 200\text{ms}$. The GitHub Actions 7:00 AM cron ping helps keep the server primed each morning.
- **CORS Error in Browser Console:** Verify that the `CLIENT_URL` environment variable on Render is set to `*` or matches your Vercel deployment domain.
- **MongoDB Authentication Error:** Verify that special characters in the database password are URL-encoded (e.g., `@` encoded as `%40`, `!` encoded as `%21`).
