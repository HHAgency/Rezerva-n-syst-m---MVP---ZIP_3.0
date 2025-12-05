import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

// Controllers
import * as authController from './controllers/auth.controller';
import * as bookingController from './controllers/booking.controller';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

app.use(cors());
app.use(express.json());

// Middleware for Auth
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- Routes ---

// Auth
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/business/me', authenticateToken, authController.getMe);

// Settings (Admin) - Simply implemented directly here for brevity
app.put('/api/business/me', authenticateToken, async (req: any, res) => {
    const businessId = req.user.businessId;
    const { name, industry, address, primaryColor, logoUrl, showPrices, workingHours } = req.body;
    
    // Update Business
    const updated = await prisma.business.update({
        where: { id: businessId },
        data: { name, industry, address, primaryColor, logoUrl }
    });

    // Update Working Hours
    if (workingHours && Array.isArray(workingHours)) {
        for (const wh of workingHours) {
            await prisma.workingHour.upsert({
                where: { businessId_dayOfWeek: { businessId, dayOfWeek: wh.dayOfWeek }},
                update: { isOpen: wh.isOpen, startTime: wh.start, endTime: wh.end },
                create: { businessId, dayOfWeek: wh.dayOfWeek, isOpen: wh.isOpen, startTime: wh.start, endTime: wh.end }
            });
        }
    }
    
    res.json(updated);
});

// Services (Admin)
app.get('/api/services', authenticateToken, async (req: any, res) => {
    const services = await prisma.service.findMany({ where: { businessId: req.user.businessId } });
    res.json(services);
});

app.post('/api/services', authenticateToken, async (req: any, res) => {
    const { name, durationMinutes, price } = req.body;
    const service = await prisma.service.create({
        data: { businessId: req.user.businessId, name, durationMinutes, price }
    });
    res.json(service);
});

app.delete('/api/services/:id', authenticateToken, async (req, res) => {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.json({ success: true });
});

// Admin Bookings
app.get('/api/bookings', authenticateToken, bookingController.getAdminBookings);
app.put('/api/bookings/:id', authenticateToken, bookingController.updateBookingStatus);

// Public Widget Routes
app.get('/api/public/:businessId/config', async (req, res) => {
    const business = await prisma.business.findUnique({ 
        where: { id: req.params.businessId },
        include: { workingHours: true }
    });
    if(!business) return res.status(404).json({error: "Business not found"});
    
    // Map to frontend format
    const formattedHours = business.workingHours.map(wh => ({
        dayOfWeek: wh.dayOfWeek,
        isOpen: wh.isOpen,
        start: wh.startTime,
        end: wh.endTime
    }));

    res.json({
        name: business.name,
        industry: business.industry,
        address: business.address,
        logoUrl: business.logoUrl,
        primaryColor: business.primaryColor,
        showPrices: true,
        workingHours: formattedHours
    });
});

app.get('/api/public/:businessId/services', async (req, res) => {
    const services = await prisma.service.findMany({ where: { businessId: req.params.businessId } });
    res.json(services);
});

app.get('/api/public/:businessId/availability', bookingController.getAvailability);
app.post('/api/public/:businessId/bookings', bookingController.createBooking);


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
