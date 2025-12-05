
import { Service, Booking, BusinessConfig, BookingStatus, WorkingHour, BlockedTime, DayAvailability } from '../types';

// Initial Data
const INITIAL_SERVICES: Service[] = [
  { id: '1', name: 'Přezutí pneumatik (osobní)', durationMinutes: 45, price: 800, description: 'Kompletní výměna kol včetně vyvážení.' },
  { id: '2', name: 'Geometrie kol', durationMinutes: 30, price: 500, description: 'Seřízení geometrie náprav.' },
  { id: '3', name: 'Plnění klimatizace', durationMinutes: 60, price: 1200, description: 'Vyčištění a doplnění chladiva.' },
];

const INITIAL_HOURS: WorkingHour[] = [
  { dayOfWeek: 1, isOpen: true, start: '08:00', end: '17:00' }, // Po
  { dayOfWeek: 2, isOpen: true, start: '08:00', end: '17:00' }, // Út
  { dayOfWeek: 3, isOpen: true, start: '08:00', end: '17:00' }, // St
  { dayOfWeek: 4, isOpen: true, start: '08:00', end: '17:00' }, // Čt
  { dayOfWeek: 5, isOpen: true, start: '08:00', end: '15:00' }, // Pá
  { dayOfWeek: 6, isOpen: false, start: '09:00', end: '12:00' }, // So
  { dayOfWeek: 0, isOpen: false, start: '00:00', end: '00:00' }, // Ne
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    serviceId: '1',
    customerName: 'Jan Novák',
    customerEmail: 'jan@novak.cz',
    customerPhone: '777 111 222',
    date: new Date().toISOString().split('T')[0], // Today
    startTime: '09:00',
    endTime: '09:45',
    status: BookingStatus.CONFIRMED,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_BLOCKED: BlockedTime[] = [];

// In-memory storage simulation
let services = [...INITIAL_SERVICES];
let bookings = [...INITIAL_BOOKINGS];
let blockedTimes = [...INITIAL_BLOCKED];
let businessConfig: BusinessConfig = {
  name: 'Rychlý Pneuservis s.r.o.',
  industry: 'Auto-moto',
  address: 'Poděbradská 541/29, 190 00 Praha 9-Vysočany',
  workingHours: INITIAL_HOURS,
  showPrices: true,
  primaryColor: '#2563eb', // Default Blue
  logoUrl: ''
};

// --- API Simulation Methods ---

export const getServices = async (): Promise<Service[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...services]), 300));
};

export const addService = async (service: Omit<Service, 'id'>): Promise<Service> => {
  const newService = { ...service, id: Math.random().toString(36).substr(2, 9) };
  services.push(newService);
  return newService;
};

export const deleteService = async (id: string): Promise<void> => {
  services = services.filter(s => s.id !== id);
};

export const getBookings = async (): Promise<Booking[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...bookings]), 300));
};

export const updateBooking = async (id: string, updates: Partial<Booking>): Promise<Booking> => {
    return new Promise((resolve, reject) => {
        const index = bookings.findIndex(b => b.id === id);
        if (index === -1) {
            reject(new Error("Booking not found"));
            return;
        }

        // If time/service changed, recalculate end time
        let endTime = bookings[index].endTime;
        if (updates.startTime || updates.serviceId) {
             const serviceId = updates.serviceId || bookings[index].serviceId;
             const service = services.find(s => s.id === serviceId);
             const startTime = updates.startTime || bookings[index].startTime;
             
             if (service) {
                 const [startH, startM] = startTime.split(':').map(Number);
                 const startDate = new Date();
                 startDate.setHours(startH, startM, 0, 0);
                 const endDate = new Date(startDate.getTime() + service.durationMinutes * 60000);
                 endTime = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;
             }
        }

        const updatedBooking = { ...bookings[index], ...updates, endTime };
        bookings[index] = updatedBooking;
        setTimeout(() => resolve(updatedBooking), 300);
    });
};

export const createBooking = async (bookingData: Omit<Booking, 'id' | 'createdAt' | 'endTime' | 'status'>): Promise<Booking> => {
  const service = services.find(s => s.id === bookingData.serviceId);
  if (!service) throw new Error("Service not found");

  // Calculate End Time
  const [startH, startM] = bookingData.startTime.split(':').map(Number);
  const startDate = new Date();
  startDate.setHours(startH, startM, 0, 0);
  const endDate = new Date(startDate.getTime() + service.durationMinutes * 60000);
  const endTime = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;

  const newBooking: Booking = {
    ...bookingData,
    id: Math.random().toString(36).substr(2, 9),
    endTime,
    status: BookingStatus.CONFIRMED,
    createdAt: new Date().toISOString()
  };
  
  bookings.push(newBooking);
  return newBooking;
};

export const cancelBooking = async (id: string): Promise<void> => {
  bookings = bookings.map(b => b.id === id ? { ...b, status: BookingStatus.CANCELLED } : b);
};

export const getBusinessConfig = async (): Promise<BusinessConfig> => {
  return new Promise((resolve) => setTimeout(() => resolve({ ...businessConfig }), 200));
};

export const updateBusinessConfig = async (config: BusinessConfig): Promise<BusinessConfig> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      businessConfig = { ...config };
      resolve(businessConfig);
    }, 500);
  });
};

// --- Blocked Time Methods ---

export const getBlockedTimes = async (): Promise<BlockedTime[]> => {
     return new Promise((resolve) => setTimeout(() => resolve([...blockedTimes]), 200));
};

export const addBlockedTime = async (block: Omit<BlockedTime, 'id'>): Promise<BlockedTime> => {
    const newBlock = { ...block, id: Math.random().toString(36).substr(2, 9) };
    blockedTimes.push(newBlock);
    return newBlock;
};

export const deleteBlockedTime = async (id: string): Promise<void> => {
    blockedTimes = blockedTimes.filter(b => b.id !== id);
};


// --- Scheduler Logic ---

// Helper to calculate slots (reused in single day and month view)
const calculateSlotsForDay = (date: string, serviceId: string): string[] => {
    const service = services.find(s => s.id === serviceId);
    if (!service) return [];
  
    const dayOfWeek = new Date(date).getDay();
    const hours = businessConfig.workingHours.find(h => h.dayOfWeek === dayOfWeek);
  
    if (!hours || !hours.isOpen) return [];
  
    const [openH, openM] = hours.start.split(':').map(Number);
    const [closeH, closeM] = hours.end.split(':').map(Number);
    
    const openTimeMinutes = openH * 60 + openM;
    const closeTimeMinutes = closeH * 60 + closeM;
    const serviceDuration = service.durationMinutes;
  
    const dayBookings = bookings.filter(b => b.date === date && b.status !== BookingStatus.CANCELLED);
    const dayBlocks = blockedTimes.filter(b => b.date === date);
  
    const availableSlots: string[] = [];
    const toMin = (time: string) => {
        const [h, m] = time.split(':').map(Number);
        return h * 60 + m;
    };
  
    for (let current = openTimeMinutes; current + serviceDuration <= closeTimeMinutes; current += 15) {
      const slotStart = current;
      const slotEnd = current + serviceDuration;
  
      const isBookingCollision = dayBookings.some(b => {
        const bStart = toMin(b.startTime);
        const bEnd = toMin(b.endTime);
        return slotStart < bEnd && slotEnd > bStart;
      });
  
      const isBlockCollision = dayBlocks.some(b => {
          const bStart = toMin(b.startTime);
          const bEnd = toMin(b.endTime);
          return slotStart < bEnd && slotEnd > bStart;
      });
  
      if (!isBookingCollision && !isBlockCollision) {
        const h = Math.floor(current / 60);
        const m = current % 60;
        availableSlots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      }
    }
    return availableSlots;
};

export const getAvailableSlots = async (date: string, serviceId: string): Promise<string[]> => {
    return new Promise((resolve) => {
        const slots = calculateSlotsForDay(date, serviceId);
        setTimeout(() => resolve(slots), 200);
    });
};

// New method to fetch availability for the whole month
export const getMonthAvailability = async (year: number, month: number, serviceId: string): Promise<DayAvailability[]> => {
    return new Promise((resolve) => {
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const results: DayAvailability[] = [];

        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d);
            const dateStr = date.toISOString().split('T')[0];
            
            // Check if it's in the past
            const today = new Date();
            today.setHours(0,0,0,0);
            
            if (date < today) {
                 results.push({ date: dateStr, status: 'CLOSED' });
                 continue;
            }

            const dayOfWeek = date.getDay();
            const hours = businessConfig.workingHours.find(h => h.dayOfWeek === dayOfWeek);

            if (!hours || !hours.isOpen) {
                results.push({ date: dateStr, status: 'CLOSED' });
            } else {
                // Calculate slots to check if FULL or AVAILABLE
                const slots = calculateSlotsForDay(dateStr, serviceId);
                results.push({ 
                    date: dateStr, 
                    status: slots.length > 0 ? 'AVAILABLE' : 'FULL' 
                });
            }
        }
        
        setTimeout(() => resolve(results), 500); // Simulate network
    });
};