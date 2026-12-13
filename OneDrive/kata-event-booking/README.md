# Kata — Explore (कट)

A full-stack Event Ticket Booking System built with React (Vite + Tailwind), Node.js (Express), Prisma, and PostgreSQL. Features a custom Indian Maximalist UI, atomic seat booking logic, JWT authentication, and Google OAuth.

## How to Run Locally
1. **Database:** `docker run --name kata-db -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=kata -p 5432:5432 -d postgres:16`
2. **Backend:** `cd backend && npm install && npx prisma migrate dev && npm run dev`
3. **Frontend:** `cd frontend && npm install && npm run dev`

## Test Report
*(Run `npm test` in the backend folder, copy the terminal output showing the green checkmarks, and paste it here)*

## Screenshots
*(Drag and drop your screenshots here)*

## My AI Usage
I used AI tools (ChatGPT/Copilot) to generate the initial React frontend components and the Express/Prisma backend boilerplate.

**Key Usage & Manual Fixes:**
- I used AI to scaffold the UI and API endpoints.
- **Critical Fix 1:** The AI initially used a Prisma `$transaction` for the booking logic, which caused a `P2028` timeout error. I manually refactored it to use an atomic `updateMany` query to prevent overselling and improve performance.
- **Critical Fix 2:** I resolved a 401 Unauthorized JWT token issue by aligning frontend local storage with the backend middleware.
- **Critical Fix 3:** I integrated Google OAuth using `@react-oauth/google` and a custom backend verification route.
- **Critical Fix 4:** I resolved environment-specific build errors (Windows Smart App Control blocking Vite, Prisma v8 vs v6 conflicts).

**Reflection:**
AI is an incredible accelerator for boilerplate and styling, but human oversight is mandatory for database concurrency, security, and environment debugging. This project taught me how to effectively leverage AI while remaining responsible for the final production-ready code.