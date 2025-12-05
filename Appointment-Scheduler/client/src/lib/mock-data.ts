import { z } from "zod";
import { format, addDays, setHours, setMinutes } from "date-fns";

// --- Types ---

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "admin"]),
  password: z.string(), // In a real app, this would be hashed!
});

export type User = z.infer<typeof UserSchema>;

export const SlotSchema = z.object({
  id: z.string(),
  date: z.string(), // ISO Date string YYYY-MM-DD
  time: z.string(), // HH:mm
  isBooked: z.boolean(),
});

export type Slot = z.infer<typeof SlotSchema>;

export const BookingSchema = z.object({
  id: z.string(),
  userId: z.string(),
  slotId: z.string(),
  status: z.enum(["confirmed", "cancelled"]),
  createdAt: z.string(),
  patientName: z.string(),
  reason: z.string().optional(),
});

export type Booking = z.infer<typeof BookingSchema>;

// --- Mock Data Seeding ---

const SEED_USERS: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "user@demo.com",
    password: "password",
    role: "user",
  },
  {
    id: "2",
    name: "Dr. Admin",
    email: "admin@demo.com",
    password: "admin",
    role: "admin",
  },
];

const generateSlots = () => {
  const slots: Slot[] = [];
  const today = new Date();
  
  // Generate slots for the next 7 days
  for (let i = 1; i <= 7; i++) {
    const date = addDays(today, i);
    const dateStr = format(date, "yyyy-MM-dd");
    
    // 9 AM to 5 PM slots
    for (let hour = 9; hour < 17; hour++) {
      slots.push({
        id: `${dateStr}-${hour}`,
        date: dateStr,
        time: `${hour}:00`,
        isBooked: false,
      });
    }
  }
  return slots;
};

const INITIAL_SLOTS = generateSlots();

// --- LocalStorage Helpers ---

const getStorage = <T>(key: string, initial: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(stored);
};

const setStorage = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// --- API Simulation ---

const DELAY = 600;

export const api = {
  auth: {
    login: async (email, password) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const users = getStorage<User[]>("db_users", SEED_USERS);
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) throw new Error("Invalid credentials");
      
      // Return a fake token and user info
      return {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token: "fake-jwt-token-" + Date.now(),
      };
    },
    register: async (name, email, password) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const users = getStorage<User[]>("db_users", SEED_USERS);
      
      if (users.find((u) => u.email === email)) {
        throw new Error("User already exists");
      }

      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        password,
        role: "user",
      };

      users.push(newUser);
      setStorage("db_users", users);

      return {
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        token: "fake-jwt-token-" + Date.now(),
      };
    },
  },
  slots: {
    getAll: async () => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      return getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
    },
    getAvailable: async () => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      return slots.filter((s) => !s.isBooked);
    },
    create: async (date: string, time: string) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      const newSlot: Slot = {
        id: Math.random().toString(36).substr(2, 9),
        date,
        time,
        isBooked: false,
      };
      slots.push(newSlot);
      setStorage("db_slots", slots);
      return newSlot;
    }
  },
  bookings: {
    create: async (userId: string, slotId: string, reason?: string) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      const bookings = getStorage<Booking[]>("db_bookings", []);
      const users = getStorage<User[]>("db_users", SEED_USERS);

      const slotIndex = slots.findIndex((s) => s.id === slotId);
      if (slotIndex === -1) throw new Error("Slot not found");
      if (slots[slotIndex].isBooked) throw new Error("Slot already booked");

      const user = users.find(u => u.id === userId);
      if (!user) throw new Error("User not found");

      // Update slot
      slots[slotIndex].isBooked = true;
      setStorage("db_slots", slots);

      // Create booking
      const newBooking: Booking = {
        id: Math.random().toString(36).substr(2, 9),
        userId,
        slotId,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        patientName: user.name,
        reason,
      };
      
      bookings.push(newBooking);
      setStorage("db_bookings", bookings);
      
      return newBooking;
    },
    getMyBookings: async (userId: string) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const bookings = getStorage<Booking[]>("db_bookings", []);
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      
      // Join with slots
      return bookings
        .filter((b) => b.userId === userId)
        .map((b) => ({
          ...b,
          slot: slots.find((s) => s.id === b.slotId),
        }));
    },
    getAllBookings: async () => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const bookings = getStorage<Booking[]>("db_bookings", []);
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      
      // Join with slots
      return bookings.map((b) => ({
          ...b,
          slot: slots.find((s) => s.id === b.slotId),
        }));
    },
    cancel: async (bookingId: string) => {
      await new Promise((resolve) => setTimeout(resolve, DELAY));
      const bookings = getStorage<Booking[]>("db_bookings", []);
      const slots = getStorage<Slot[]>("db_slots", INITIAL_SLOTS);
      
      const bookingIndex = bookings.findIndex(b => b.id === bookingId);
      if (bookingIndex === -1) throw new Error("Booking not found");
      
      const booking = bookings[bookingIndex];
      
      // Free up the slot
      const slotIndex = slots.findIndex(s => s.id === booking.slotId);
      if (slotIndex !== -1) {
        slots[slotIndex].isBooked = false;
        setStorage("db_slots", slots);
      }
      
      // Remove booking (or mark cancelled)
      bookings.splice(bookingIndex, 1);
      setStorage("db_bookings", bookings);
      
      return { success: true };
    }
  }
};
