import { Router, Response } from "express";
import { randomUUID } from "crypto";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.post(
  "/events/:id/book",
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const eventId = req.params.id;
      const userId = req.user!.id;
      const tickets = req.body?.tickets;

      if (!Number.isSafeInteger(tickets) || tickets < 1 || tickets > 10) {
        res.status(400).json({ message: "Tickets must be an integer between 1 and 10" });
        return;
      }

      const event = await prisma.event.findUnique({ where: { id: eventId } });

      if (!event) {
        res.status(404).json({ message: "Event not found" });
        return;
      }
      if (event.dateTime <= new Date()) {
        res.status(400).json({ message: "This event has already started" });
        return;
      }

      // 1. Atomic conditional update prevents overselling (No transaction needed!)
      const seatUpdate = await prisma.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          dateTime: { gt: new Date() }
        },
        data: { seatsAvailable: { decrement: tickets } }
      });

      if (seatUpdate.count !== 1) {
        res.status(409).json({ message: "Not enough seats available" });
        return;
      }

      // 2. Create the booking
      const booking = await prisma.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          total: event.price * tickets,
          status: "CONFIRMED",
          bookingRef: `KATA-${randomUUID()}`
        },
        include: { event: true }
      });

      res.status(201).json({ message: "Tickets booked successfully", booking });
    } catch (error) {
      console.error("Booking error:", error);
      res.status(500).json({ message: "Unable to complete booking" });
    }
  }
);

router.post(
  "/bookings/:id/cancel",
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const bookingId = req.params.id;
      const userId = req.user!.id;

      const booking = await prisma.booking.findFirst({
        where: { id: bookingId, userId },
        include: { event: true }
      });

      if (!booking) {
        res.status(404).json({ message: "Booking not found" });
        return;
      }
      if (booking.status !== "CONFIRMED") {
        res.status(409).json({ message: "Booking is already cancelled or unavailable" });
        return;
      }
      if (booking.event.dateTime <= new Date()) {
        res.status(400).json({ message: "Cannot cancel after the event has started" });
        return;
      }

      // 1. Change status to CANCELLED
      const changed = await prisma.booking.updateMany({
        where: { id: bookingId, userId, status: "CONFIRMED" },
        data: { status: "CANCELLED" }
      });

      if (changed.count !== 1) {
        res.status(409).json({ message: "Booking is already cancelled or unavailable" });
        return;
      }

      // 2. Increment seats back to the pool
      await prisma.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } }
      });

      res.json({ message: "Booking cancelled successfully", bookingId, status: "CANCELLED" });
    } catch (error) {
      console.error("Cancellation error:", error);
      res.status(500).json({ message: "Unable to cancel booking" });
    }
  }
);

router.get(
  "/bookings/me",
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const bookings = await prisma.booking.findMany({
        where: { userId: req.user!.id },
        include: { event: true },
        orderBy: { createdAt: "desc" }
      });

      res.json({ count: bookings.length, bookings });
    } catch (error) {
      console.error("Get bookings error:", error);
      res.status(500).json({ message: "Unable to fetch bookings" });
    }
  }
);

export default router;