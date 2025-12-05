import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
// import { reportBookingUsage } from '../lib/stripe'; // Uncomment when subscription is fully ready

const prisma = new PrismaClient();

// Public: Get Available Slots
export const getAvailability = async (req: Request, res: Response) => {
  try {
    const { businessId } = req.params;
    const { date, serviceId } = req.query; // date in YYYY-MM-DD

    if (!date || !serviceId) return res.status(400).json({ error: 'Chybí datum nebo služba' });

    const service = await prisma.service.findUnique({ where: { id: String(serviceId) } });
    if (!service) return res.status(404).json({ error: 'Služba nenalezena' });

    const dateObj = new Date(String(date));
    const dayOfWeek = dateObj.getDay();

    // 1. Get working hours
    const workingHours = await prisma.workingHour.findUnique({
      where: { businessId_dayOfWeek: { businessId, dayOfWeek } }
    });

    if (!workingHours || !workingHours.isOpen) {
      return res.json([]); // Closed
    }

    // 2. Get existing bookings
    const bookings = await prisma.booking.findMany({
      where: {
        businessId,
        date: String(date),
        status: { not: 'CANCELLED' }
      }
    });

    // 3. Get blocked times
    const startOfDay = new Date(`${date}T00:00:00`);
    const endOfDay = new Date(`${date}T23:59:59`);
    const blocks = await prisma.blockedTime.findMany({
      where: {
        businessId,
        OR: [
          { startDateTime: { lte: endOfDay }, endDateTime: { gte: startOfDay } }
        ]
      }
    });

    // 4. Calculate Slots
    const slots: string[] = [];
    const [startH, startM] = workingHours.startTime.split(':').map(Number);
    const [endH, endM] = workingHours.endTime.split(':').map(Number);
    
    let currentMin = startH * 60 + startM;
    const endMin = endH * 60 + endM;
    const duration = service.durationMinutes;

    const toMin = (time: string) => {
      const [h, m] = time.split(':').map(Number);
      return h * 60 + m;
    };

    while (currentMin + duration <= endMin) {
      const slotStartMin = currentMin;
      const slotEndMin = currentMin + duration;

      // Check collision with bookings
      const bookingCollision = bookings.some(b => {
        const bStart = toMin(b.startTime);
        const bEnd = toMin(b.endTime);
        return slotStartMin < bEnd && slotEndMin > bStart;
      });

      // Check collision with blocks
      const blockCollision = blocks.some(b => {
        const bStart = b.startDateTime.getHours() * 60 + b.startDateTime.getMinutes();
        const bEnd = b.endDateTime.getHours() * 60 + b.endDateTime.getMinutes();
        // Simplified check for single day blocks
        return slotStartMin < bEnd && slotEndMin > bStart;
      });

      if (!bookingCollision && !blockCollision) {
        const h = Math.floor(currentMin / 60);
        const m = currentMin % 60;
        slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      }

      currentMin += 15; // 15 min step
    }

    res.json(slots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Chyba při výpočtu dostupnosti' });
  }
};

// Public: Create Booking
export const createBooking = async (req: Request, res: Response) => {
  try {
    const { businessId } = req.params;
    const { serviceId, date, startTime, name, email, phone, note } = req.body;

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return res.status(404).json({ error: 'Služba nenalezena' });

    // Calculate End Time
    const [h, m] = startTime.split(':').map(Number);
    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(startDateTime.getTime() + service.durationMinutes * 60000);
    const endTime = `${String(endDateTime.getHours()).padStart(2, '0')}:${String(endDateTime.getMinutes()).padStart(2, '0')}`;

    const booking = await prisma.booking.create({
      data: {
        businessId,
        serviceId,
        date,
        startTime,
        endTime,
        startDateTime,
        endDateTime,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        note,
        status: 'CONFIRMED' // In MVP, confirm immediately
      }
    });

    // TODO: Trigger Stripe Usage Record here if business has active subscription
    // const business = await prisma.business.findUnique({ where: { id: businessId }});
    // if (business.stripeSubscriptionId) { ... reportBookingUsage(...) }

    res.status(201).json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Nepodařilo se vytvořit rezervaci' });
  }
};

// Admin: Get Bookings
export const getAdminBookings = async (req: Request, res: Response) => {
    // @ts-ignore
    const businessId = req.user.businessId;
    const bookings = await prisma.booking.findMany({
        where: { businessId },
        orderBy: { startDateTime: 'asc' }
    });
    res.json(bookings);
};

// Admin: Update Status
export const updateBookingStatus = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    
    const booking = await prisma.booking.update({
        where: { id },
        data: { status }
    });
    
    // Billing logic: If changing to CONFIRMED/COMPLETED from something else, report usage
    if (status === 'CONFIRMED' || status === 'COMPLETED') {
       // ... trigger Stripe usage
    }

    res.json(booking);
};
