# AgriConnect AI

A responsive web platform that connects farmers and buyers directly through crop listings, stock-market-style live bidding, AI assistance, regional-language support, farmer rewards, an equipment marketplace, market intelligence and a buyer prepaid wallet.

## Problem

Farmers often sell through middlemen and have little visibility into fair prices or competing buyers. AgriConnect AI lets farmers list crops for free, receive competing bids from verified buyers, and make better decisions with AI guidance in their own language.

## Core features

| Module | Feature | Owner |
|---|---|---|
| 1 | Farmer registration and digital profile | Member A |
| 2 | Direct farmer-to-buyer marketplace | Member B |
| 3 | Stock-market-style live bidding | Member B |
| 4 | AI agricultural agent | Member C |
| 5 | Multilingual voice assistant | Member C |
| 6 | Farmer rewards and points | Member A |
| 7 | Agricultural tools and equipment marketplace | Member B |
| 8 | AI-based market intelligence dashboard | Member C |
| 9 | Buyer prepaid wallet | Member A |
| - | Admin dashboard and transaction management | Member A |

## Tech stack

- Database and auth: Supabase (PostgreSQL, Supabase Auth, Row Level Security, Realtime)
- Backend: Python (backend/) plus Postgres functions (RPC) for atomic operations
- Frontend: React (frontend/)
- AI / ML: LLM-based assistant, speech-to-text and text-to-speech, Scikit-learn / XGBoost for price forecasting

## Repository structure

```
agriconnect-ai/
├── supabase/
│   ├── migrations/        # Numbered SQL files (schema, RLS, functions)
│   ├── functions/         # Reward, wallet and bid-accept logic
│   └── seed.sql           # Demo data
├── backend/
│   ├── common.py          # Supabase client, auth helpers, shared utilities
│   ├── wallet.py          # Wallet logic
│   └── agent.py           # AI assistant backend
├── frontend/
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── lib.js         # API utilities and language dictionary
│       └── pages/         # Auth, Market, Mine, Equipment, Wallet, Rewards,
│                          # Assistant, Prices, Admin
├── ml/                    # Model, notebook and evaluation
├── docs/                  # Schema, API reference, architecture
├── .env.example
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Git
- Node.js 18+ and npm
- Python 3.10+
- A free Supabase project (https://supabase.com)

### 1. Clone the repository

```
git clone https://github.com/s93837722-design/agriconnect-ai.git
cd agriconnect-ai
```

### 2. Configure environment variables

Copy .env.example to .env and fill in your own values:

```
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Never commit .env. The service role key bypasses Row Level Security and must only be used in backend code, never in the frontend.

### 3. Set up the database

1. Open your Supabase project and go to SQL Editor.
2. Run the files in supabase/migrations/ in numeric order.
3. Run supabase/seed.sql to load demo data.

### 4. Run the backend

```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Start command to be added once the backend framework is finalised.

### 5. Run the frontend

```
cd frontend
npm install
npm run dev
```

## Demo flow

1. Farmer registers for free and completes their profile.
2. Farmer lists a crop with a minimum acceptable price.
3. Buyers search for and view the crop.
4. Multiple buyers place bids (backed by their wallet balance).
5. Farmer compares bids and accepts one.
6. The transaction is recorded and the winning buyer's funds are settled.
7. Reward points are credited to the farmer.

Secondary flows: wallet add-funds (sandbox), reward redemption, AI and voice assistant, market price dashboard, equipment marketplace, and admin overview.

## Backend design highlights

- Row Level Security: users can only read and modify their own data. Admins have a separate role.
- Atomic operations: bid acceptance, wallet holds and releases, refunds and reward credits run as database functions inside transactions, so a failure never leaves money or points half-updated.
- Duplicate protection: reward credits are keyed by user, event type and reference ID, so the same action cannot award points twice.
- Wallet integrity: balances change only through recorded transactions, and a balance can never go negative.
- Sandbox payments: the add-funds flow uses a payment gateway sandbox or a simulation. No real money is processed.

## Documentation

- Database schema and setup: docs/ (to be added)
- API / database function reference: docs/ (to be added)
- Architecture overview: docs/ (to be added)
- ML implementation and evaluation: ml/

## Data sources and attribution

- Agmarknet / data.gov.in (market prices)
- eNAM (market information)
- AI4Bharat and Bhashini (Indian-language support)

Sample or synthetic data used for demos is clearly labelled and is never presented as live market data.

## Team and workflow

| Member | Focus | Branch |
|---|---|---|
| Member A | Backend, database, wallet, rewards, admin | member-a-backend |
| Member B | Frontend, marketplace, bidding, equipment | member-b-frontend |
| Member C | AI, voice assistant, market intelligence, ML | member-c-ai |

Rules:

- Each member mainly edits their own files. Discuss before changing someone else's file.
- Commit small changes often and pull the latest changes before starting work.
- Merge into main only after checking for conflicts and testing.
- Keep API keys, passwords and .env files out of GitHub.

## Roadmap

1. Priority 1: registration, crop listing, multiple bids, bid acceptance, transaction record and reward points.
2. Priority 2: wallet sandbox, AI assistant, equipment marketplace, market intelligence.
3. Priority 3: voice support improvements, UI polish, admin features, documentation.
