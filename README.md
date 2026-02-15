# Customer Spending Insights Dashboard

A production-grade, responsive financial analytics dashboard built with **React**, **Chart.js**, **Tailwind CSS**, and **Express.js**. Displays a customer's spending data with interactive charts, budget goals, and a filterable transaction list — all powered by mock data.

![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![React](https://img.shields.io/badge/React-18-blue)
![Chart.js](https://img.shields.io/badge/Chart.js-4-orange)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Development](#local-development)
  - [Docker](#docker)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Architecture Decisions](#architecture-decisions)
- [Screenshots](#screenshots)

---

## Features

- **Customer Profile** header with aggregate spending stats
- **Spending Summary** cards showing total spent, transaction count, average, and top category — with period-over-period comparison
- **Category Breakdown** — interactive doughnut chart (Chart.js) with progress bars
- **Monthly Spending Trends** — line chart with fill, dual datasets (total + average)
- **Transaction Volume** — bar chart showing monthly transaction counts
- **Budget Goals Tracker** — progress bars with on-track / warning / exceeded states
- **Transaction List** — paginated, sortable, filterable by category
- **Period Selector** — 7D / 30D / 90D / 1Y toggle that refreshes all widgets
- **Responsive** — fully mobile-first design with Tailwind CSS
- **Skeleton loading** states and error boundaries with retry
- **Production-ready** — Helmet, CORS, rate limiting, compression, health check

---

## Tech Stack

| Layer     | Technology                            |
|-----------|---------------------------------------|
| Frontend  | React 18, Chart.js 4 (react-chartjs-2), Tailwind CSS 3, Lucide Icons |
| Backend   | Node.js 20, Express 4                |
| Testing   | Jest, Supertest, React Testing Library |
| Tooling   | Docker (multi-stage), ESLint, Nodemon |

---

## Project Structure

```
customer-spending-insights/
├── Dockerfile                  # Multi-stage production build
├── .dockerignore
├── .gitignore
├── .env.example
├── package.json                # Root scripts (install, dev, test)
│
├── backend/
│   ├── server.js               # Express app entry point
│   ├── package.json
│   ├── __tests__/
│   │   └── api.test.js         # 20+ API integration tests
│   └── src/
│       ├── config/env.js       # Environment configuration
│       ├── controllers/        # Route handlers
│       ├── data/mockData.js    # Mock data generation & queries
│       ├── middleware/         # Error handler, rate limiter
│       └── routes/             # Express routers
│
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/index.html
    └── src/
        ├── App.js              # Main dashboard layout
        ├── index.js
        ├── index.css           # Tailwind + custom utilities
        ├── api/                # API client layer
        ├── components/         # React components
        │   ├── Header.js
        │   ├── SpendingSummary.js
        │   ├── CategoryBreakdown.js
        │   ├── SpendingTrends.js
        │   ├── TransactionVolumeChart.js
        │   ├── GoalsTracker.js
        │   ├── TransactionList.js
        │   ├── PeriodSelector.js
        │   └── common.js       # Loading, Error, Empty states
        ├── hooks/useApi.js     # Data fetching hook
        ├── utils/formatters.js # Currency, date, percentage formatters
        └── __tests__/          # Frontend unit & component tests
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 18 (recommended: 20 LTS)
- **npm** >= 9
- **Docker** (optional, for containerised run)

### Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd customer-spending-insights

# 2. Install all dependencies (root, backend, frontend)
npm run install:all

# 3. (Optional) Copy and edit environment config
cp .env.example backend/.env

# 4. Start both backend and frontend in development mode
npm run dev
```

This starts:
- **Backend API** on `http://localhost:5000`
- **Frontend dev server** on `http://localhost:3000` (proxies API requests to backend)

### Docker

Build and run the entire application in a single container:

```bash
# Build the Docker image
docker build -t spending-insights .

# Run the container
docker run -p 5000:5000 spending-insights
```

Then open **http://localhost:5000** in your browser.

> The Docker image uses a multi-stage build: Stage 1 builds the React frontend, Stage 2 serves it alongside the Express API from a minimal Alpine image. A `HEALTHCHECK` is included.

---

## API Endpoints

All endpoints are prefixed with `/api` and use mocked data.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/customers/:id/profile` | Customer profile |
| `GET` | `/api/customers/:id/spending/summary?period=30d` | Spending summary with period comparison |
| `GET` | `/api/customers/:id/spending/categories?period=30d` | Spending by category (doughnut chart) |
| `GET` | `/api/customers/:id/spending/trends?months=12` | Monthly spending trends (line chart) |
| `GET` | `/api/customers/:id/transactions?limit=20&offset=0&category=&sortBy=date_desc` | Paginated transactions |
| `GET` | `/api/customers/:id/goals` | Budget goals & progress |
| `GET` | `/api/customers/:id/filters` | Available categories & date range presets |

**Available customer IDs:** `12345`, `67890`

---

## Testing

### Run all tests

```bash
npm test
```

### Run backend tests only

```bash
npm run test:backend
```

Expected: 20+ integration tests covering all API endpoints, edge cases, pagination, filtering, sorting, and 404 handling.

### Run frontend tests only

```bash
npm run test:frontend
```

Expected: Formatter unit tests (currency, dates, percentages) and App component integration tests.

### View test coverage

```bash
cd backend && npm test
# Coverage report is generated in backend/coverage/
```

---

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Chart.js** over D3 | Simpler API, smaller bundle, excellent React bindings via `react-chartjs-2`. Perfect for standard financial charts. |
| **Tailwind CSS** | Utility-first approach enables rapid, responsive UI development with consistent design tokens. |
| **Mock data in-memory** | Deterministic data generation allows full API exploration without a database. Each customer's transactions are generated from a seed. |
| **Multi-stage Docker build** | Minimises image size (~150MB). Frontend is pre-built and served statically by Express in production. |
| **Custom `useApi` hook** | Centralises loading/error/refetch logic, keeps components focused on presentation. |
| **Express middleware stack** | Helmet (security headers), CORS, compression, rate limiting, morgan (logging) — production-grade defaults. |
| **Absolute period selector** | All dashboard sections react to the same period toggle for a unified view. |
| **No auth** | Intentionally omitted for this demo to focus on the dashboard experience. The API structure supports adding auth middleware trivially. |

---

## License

MIT

---

*Built as a Customer Spending Insights Dashboard demonstration project.*
