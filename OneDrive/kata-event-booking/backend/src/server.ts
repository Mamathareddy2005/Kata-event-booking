import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import eventRoutes from "./routes/events";
import bookingRoutes from "./routes/bookings";
import { prisma } from "./lib/prisma";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from backend/.env");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from backend/.env");
}

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
// Add a simple logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Kata Event Booking API is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", bookingRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

app.use((
  error: Error,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error("Unhandled server error:", error);
  res.status(500).json({ message: "Internal server error" });
});

async function startServer(): Promise<void> {
  try {
    await prisma.$connect();
    console.log("PostgreSQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Kata API running at http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

void startServer();

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
