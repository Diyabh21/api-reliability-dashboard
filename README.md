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
## 📁 Vercel Link : https://api-dashboard-hazel.vercel.app/

https://github.com/user-attachments/assets/db9215cb-68bd-4931-9036-cf70c258cbe5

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
