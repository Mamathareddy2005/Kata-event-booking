export type User = { id: string; name: string; email: string; role: 'member'|'admin' };
export type Event = { id: string; code: string; name: string; venue: string; city: string; category: string; dateTime: string; price: number; seatsAvailable: number; theme: string; devanagariWord: string };
export type Booking = { id: string; eventId: string; tickets: number; total: number; status: 'confirmed'|'cancelled'; bookingRef: string; createdAt: string; event?: Event };
export type AuthResponse = { token: string; user: User };
