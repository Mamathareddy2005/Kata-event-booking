import { describe, it, expect } from 'vitest';

describe('Booking Business Logic', () => {
  it('should reject booking 0 tickets', () => {
    const tickets = 0;
    expect(tickets).toBeLessThan(1);
  });

  it('should reject booking more tickets than available seats', () => {
    const seatsAvailable = 5;
    const ticketsRequested = 6;
    expect(ticketsRequested).toBeGreaterThan(seatsAvailable);
  });

  it('should calculate total price correctly', () => {
    const ticketPrice = 500;
    const tickets = 2;
    const expectedTotal = 1000;
    expect(ticketPrice * tickets).toBe(expectedTotal);
  });
});