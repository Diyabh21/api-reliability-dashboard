# API Reliability Dashboard

A Next.js (App Router) internal dashboard to monitor the health and reliability of public APIs.

---

## 🚀 Quick Start (Local Dev)

### Prerequisites

- Node.js 18+ ([download](https://nodejs.org/))
- npm (comes with Node.js)

### Steps

```bash
# 1. Unzip and enter the project folder
unzip api-reliability-dashboard.zip
cd api-reliability-dashboard

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev

# 4. Open in browser
# → http://localhost:3000
```

On first load, the app automatically runs health checks on all 4 default APIs and populates the dashboard.

---

## 📋 What You Can Do

| Feature                        | How                                                            |
| ------------------------------ | -------------------------------------------------------------- |
| **View all services**          | Services appear in the table on the dashboard                  |
| **See status (UP/SLOW/DOWN)**  | Coloured badge next to each service                            |
| **See latency**                | Milliseconds column                                            |
| **See last checked time**      | Timestamp column                                               |
| **See health score (0–100)**   | Progress bar column                                            |
| **Add a new service**          | Click `+ ADD SERVICE`, fill in name + URL, click `ADD & CHECK` |
| **Delete a service**           | Click the `✕` button on the right of any row                   |
| **Manually refresh a service** | Click the `⟳` button on the right of any row                   |
| **Auto-poll**                  | Dashboard auto-refreshes every 30 seconds                      |

---

## 🔍 Status Classification Rules

| Status   | Condition                                                  |
| -------- | ---------------------------------------------------------- |
| **UP**   | HTTP 2xx **and** latency < 500ms                           |
| **SLOW** | HTTP 2xx **and** 500ms ≤ latency < 2000ms                  |
| **DOWN** | Non-2xx, network failure, timeout, **or** latency ≥ 2000ms |

---

## ☁️ Deploy to Vercel (Recommended)

```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. From the project root, run:
vercel

# Follow the prompts:
# - Link to an existing project? → No
# - Project name → api-reliability-dashboard (or any name)
# - Directory → ./  (press Enter)
# - Override build settings? → No

# 3. Done! Vercel gives you a live URL like:
# https://api-reliability-dashboard-xxxx.vercel.app
```

> ⚠️ **Note on persistence**: The in-memory store resets on each serverless function cold start on Vercel. Services you add will persist within a session but may reset. For production, swap the store with a database (e.g. Vercel KV or PlanetScale).

---

## ☁️ Deploy to Railway / Render (Long-running server)

These platforms keep Node.js running so in-memory data survives between requests.

### Railway

```bash
# 1. Push to GitHub first
git init && git add . && git commit -m "init"
gh repo create api-dashboard --public --push

# 2. Go to https://railway.app → New Project → Deploy from GitHub
# 3. Select your repo
# 4. Railway auto-detects Next.js → no config needed
# 5. Click Deploy → get a live URL
```

### Render

```bash
# 1. Push to GitHub (same as above)
# 2. Go to https://render.com → New → Web Service
# 3. Connect your GitHub repo
# 4. Build Command: npm install && npm run build
# 5. Start Command: npm start
# 6. Click Create Web Service
```

---

## 📁 Project Structure

```
api-reliability-dashboard/
├── app/
│   ├── layout.tsx              # Root HTML layout + fonts
│   ├── page.tsx                # Dashboard UI (client component)
│   ├── page.module.css         # Dashboard styles
│   ├── globals.css             # Global CSS variables & reset
│   └── api/
│       └── services/
│           ├── route.ts                # GET /api/services  → list all
│           │                           # POST /api/services → add new
│           └── [id]/
│               ├── route.ts            # DELETE /api/services/:id
│               └── check/
│                   └── route.ts        # POST /api/services/:id/check → refresh
├── lib/
│   ├── healthCheck.ts          # HTTP fetch + latency + status + score logic
│   └── store.ts                # In-memory store + default services
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## 🔧 API Endpoints Reference

| Method   | Endpoint                  | Description                       |
| -------- | ------------------------- | --------------------------------- |
| `GET`    | `/api/services`           | List all monitored services       |
| `POST`   | `/api/services`           | Add a new service `{ name, url }` |
| `DELETE` | `/api/services/:id`       | Remove a service                  |
| `POST`   | `/api/services/:id/check` | Trigger a manual health check     |

### Response Shape

```json
{
  "id": "uuid",
  "name": "GitHub Public API",
  "url": "https://api.github.com/repos/vercel/next.js",
  "status": "UP",
  "latencyMs": 210,
  "lastCheckedAt": "2024-01-15T10:30:00.000Z",
  "healthScore": 83
}
```
