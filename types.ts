
export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price?: number;
  description?: string;
}

export interface WorkingHour {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  isOpen: boolean;
  start: string; // "09:00"
  end: string; // "17:00"
}

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export interface Booking {
  id: string;
  serviceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  note?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm (calculated from start + duration)
  status: BookingStatus;
  createdAt: string;
}

export interface BlockedTime {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export interface BusinessConfig {
  name: string;
  industry: string;
  address?: string; // New address field
  workingHours: WorkingHour[];
  showPrices: boolean; // Toggle price display in widget
  primaryColor: string; // HEX code
  logoUrl?: string; // URL to image
}

export interface DayAvailability {
  date: string;
  status: 'AVAILABLE' | 'FULL' | 'CLOSED';
}