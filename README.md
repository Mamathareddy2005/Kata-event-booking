# Kata — Explore (कट) | Indian Maximalist Event Ticket System

A full-stack Event Ticket Booking System built with React, Node.js, Prisma, and PostgreSQL. 

The application features a custom, hand-painted "Indian Maximalist / Truck-Art" UI, JWT authentication, atomic seat-booking logic to prevent overselling, and a dynamic ticket printing animation.

## 🚀 Tech Stack
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, React Hook Form (Zod)
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (via Docker) + Prisma ORM
- **Authentication:** JWT (JSON Web Tokens)
- **Testing:** Vitest

## 🛠️ How to Run Locally

### Prerequisites
- Node.js (v18+)
- Docker Desktop (for the PostgreSQL database)

### 1. Start the Database
Run the PostgreSQL container in your terminal:
```bash
docker run --name kata-db -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=kata -p 5432:5432 -d postgres:16
```

### 2. Start the Backend
Open a terminal and run:
```bash
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
*The backend will start on `http://localhost:3000`.*

### 3. Start the Frontend
Open a **new** terminal and run:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will start on `http://localhost:5173`.*

> **Environment Variables:** Both the frontend and backend require `.env` files to run. Refer to `.env.example` in both folders.

---

## 📸 Screenshots

![Home Page](https://github.com/user-attachments/assets/87208764-c02c-458b-8fc9-a3e9e3831ff1)
![Events Grid](https://github.com/user-attachments/assets/fe9916ea-5fe4-4078-b108-d9473d510439)
![Booking Modal](https://github.com/user-attachments/assets/68c470bb-d635-413c-927c-df3f91c90549)
![My Account](https://github.com/user-attachments/assets/a3aee20e-127e-4e29-bf15-94c565d339f5)
![Ticket Printed](https://github.com/user-attachments/assets/d8915925-6ffb-41af-846f-42c35de26c07)

---

## 🧪 Test Report

To run the tests, navigate to the backend and run `npm test`. The test suite verifies the core business logic (preventing overselling, validating ticket counts).

```text
> kata-event-booking-backend@1.0.0 test
> vitest run

 RUN  v1.6.0 C:/Users/reddy/kata-event-booking/backend

 ✓ tests/booking.test.ts (3)
   ✓ Booking Business Logic (3)
     ✓ should reject booking 0 tickets
     ✓ should reject booking more tickets than available seats
     ✓ should calculate total price correctly

 Test Files  1 passed (1)
      Tests  3 passed (3)
```

---

## 🤖 My AI Usage

**Tools Used:** DeepSeek, ChatGPT, GitHub Copilot, Google Gemini, Canva

**How I used AI:**
I used AI extensively as an accelerator throughout the development process:
1. **Scaffolding & Architecture (DeepSeek/ChatGPT):** Used DeepSeek and ChatGPT to brainstorm the full-stack architecture, generate the initial React + Vite boilerplate, and write the Express + Prisma backend structure.
2. **UI & Visual Assets (ChatGPT/Gemini/Canva):** Used AI to generate the complex CSS structures for the "Truck-Art" posters and the ticket stub clip-paths. Used **Canva** to design and generate the custom Indian-maximalist illustrations, background mandalas, and visual assets.
3. **Debugging (DeepSeek/Copilot):** Used AI to troubleshoot environment-specific errors and database concurrency issues.

**Manual Interventions & Reflection:**
While AI was incredibly fast at writing code, it required strict human oversight for database concurrency and environment debugging. Specifically:
- **Concurrency Bug:** The AI initially wrote the booking logic using a Prisma `$transaction` wrapper, which caused `P2028` timeout errors under load. I manually refactored the code to remove the transaction and rely on an atomic `updateMany` query to safely decrement seats without race conditions.
- **Environment Fixes:** AI struggled with environment-specific setups. I manually downgraded Prisma from v8 RC to v6 for stability, fixed a Windows Smart App Control policy blocking Vite/Rollup, and resolved TypeScript mismatches in the Axios API interceptor.

**Conclusion:** AI is a phenomenal tool for eliminating boilerplate fatigue and generating visual assets, but a strong understanding of underlying technologies (SQL atomic updates, token verification, and environment configurations) is mandatory to ship a production-ready application.

---

## 📂 Repository Structure

```text
kata-event-booking/
├── backend/                 # Node.js + Express + Prisma Backend
│   ├── prisma/              # Database schema, migrations, and seed script
│   ├── src/
│   │   ├── lib/             # Prisma client initialization
│   │   ├── middleware/      # JWT authentication middleware
│   │   ├── routes/          # API endpoints (auth, events, bookings)
│   │   └── server.ts        # Express App entry point
│   ├── tests/               # Vitest test suite
│   └── .env.example         # Template for backend secrets
│
├── frontend/                # React + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── lib/             # Axios API client
│   │   ├── App.tsx          # Main React Application & Routing
│   │   ├── index.css        # Tailwind directives & custom animations
│   │   └── main.tsx         # React entry point
│   └── .env.example         # Template for frontend secrets
│
├── prompts/                 # AI prompt history (Assessment Requirement)
└── README.md                # Project documentation
```
```

### 🏁 Final Step
1. Paste this into your GitHub README editor.
2. Click **Commit changes**.
3. **Submit your link!** You are officially done.
