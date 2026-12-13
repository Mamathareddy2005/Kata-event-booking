import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/search", async (req: Request, res: Response): Promise<void> => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";

    const events = await prisma.event.findMany({
      where: {
        dateTime: { gte: new Date() },
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { venue: { contains: q, mode: "insensitive" } }
              ]
            }
          : {}),
        ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
        ...(category ? { category: { equals: category, mode: "insensitive" } } : {})
      },
      orderBy: { dateTime: "asc" }
    });

    res.json({ count: events.length, events });
  } catch (error) {
    console.error("Search events error:", error);
    res.status(500).json({ message: "Unable to search events" });
  }
});

router.get("/", async (_req: Request, res: Response): Promise<void> => {
  try {
    const events = await prisma.event.findMany({
      where: { dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" }
    });

    res.json({ count: events.length, events });
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({ message: "Unable to fetch events" });
  }
});

export default router;
