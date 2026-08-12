# Startups & SME Monitoring System

A modern, high-performance web platform designed to streamline **registration**, **follow-up interventions**, and **transformation metrics tracking** for Startups and Small-to-Medium Enterprises (SMEs).

---

## 🚀 Features

- **📊 Comprehensive Analytics Dashboard**
  - Monitor aggregate digital maturity scores, transformation indices, and sector distributions.
  - Interactive data visualisations powered by **Chart.js**.

- **🏢 Enterprise Master Directory (`smes`)**
  - Register and manage startups and SMEs with stage tracking (*Ideation*, *Seed*, *Growth*, *Scale-up*).
  - Track digital maturity scores, employee headcount, annual revenue, and status (*Submitted*, *Verified*, *In-Transformation*, *Graduated*).

- **📝 Follow-Up & Intervention Logging (`followup_logs`)**
  - Record officer interactions including Site Visits, Advisory Calls, Audits, and Workshops.
  - Track actionable tasks, status (*Pending*, *In-Progress*, *Completed*), and officer notes.

- **📈 Transformation Diagnostics (`transformation_metrics`)**
  - Evaluate digital maturity across 5 core pillars:
    - Digitalization Score
    - Operational Efficiency
    - Market Expansion Score
    - Financial Health Score
    - ESG Sustainability Score

- **🔐 Supabase Integration & RLS Security**
  - Fully integrated with PostgreSQL via Supabase JS SDK.
  - Configured Row-Level Security (RLS) policies for granular data access control.

---

## 🛠️ Tech Stack

- **Frontend Core**: TypeScript, HTML5, Modular CSS
- **Build Tool**: Vite
- **Icons & Visuals**: Lucide Icons, Chart.js
- **Database & Auth**: Supabase (PostgreSQL)
- **Type Checking**: TypeScript (`tsc`)

---

## 📁 Project Structure

```
├── public/                # Static public assets
├── src/
│   ├── components/        # UI Components & Modal dialogs
│   ├── lib/               # Utility libraries & Supabase client initialization
│   ├── services/          # API & Database services
│   ├── styles/            # App-wide CSS styles and design system
│   ├── types/             # TypeScript data models and interfaces
│   ├── utils/             # Helper functions and formatting utilities
│   ├── views/             # Page views & dashboards
│   └── main.ts            # Application entry point
├── supabase/
│   └── schema.sql         # PostgreSQL schema definition & RLS policies
├── .env.example           # Environment variable template
├── package.json           # Scripts and dependencies
└── tsconfig.json          # TypeScript compiler configuration
```

---

## ⚡ Getting Started

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **npm** installed on your system.

### 2. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/mikii-john/startup-follow-up.git
cd startup-follow-up
npm install
```

### 3. Environment Setup
Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Database Setup
1. Log in to your [Supabase Dashboard](https://supabase.com/).
2. Navigate to the **SQL Editor**.
3. Copy and run the contents of [`supabase/schema.sql`](supabase/schema.sql) to set up tables and security policies.

### 5. Running the Application

- **Development Server**:
  ```bash
  npm run dev
  ```
- **Type Checking**:
  ```bash
  npm run typecheck
  ```
- **Production Build**:
  ```bash
  npm run build
  ```
- **Preview Production Build**:
  ```bash
  npm run preview
  ```

---

## 📄 License

This project is proprietary software for SME & Startup Follow-Up and Transformation Monitoring.
