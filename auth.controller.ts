import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createStripeCustomer } from '../lib/stripe';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const register = async (req: Request, res: Response) => {
  try {
    const { businessName, email, password, fullName } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'Uživatel s tímto emailem již existuje' });

    // 1. Create Stripe Customer
    const stripeCustomer = await createStripeCustomer(email, businessName);

    // 2. Create Business & User
    const passwordHash = await bcrypt.hash(password, 10);
    
    const result = await prisma.$transaction(async (tx) => {
      const business = await tx.business.create({
        data: {
          name: businessName,
          stripeCustomerId: stripeCustomer.id,
          // Create default working hours
          workingHours: {
            createMany: {
              data: [1,2,3,4,5].map(d => ({ dayOfWeek: d, startTime: '09:00', endTime: '17:00', isOpen: true }))
                .concat([0,6].map(d => ({ dayOfWeek: d, startTime: '09:00', endTime: '12:00', isOpen: false })))
            }
          }
        }
      });

      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName,
          businessId: business.id,
          role: 'ADMIN'
        }
      });

      return { business, user };
    });

    res.status(201).json({ message: 'Registrace úspěšná' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Chyba serveru' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Neplatné údaje' });
    }

    const token = jwt.sign({ userId: user.id, businessId: user.businessId }, JWT_SECRET, { expiresIn: '7d' });
    
    // Return also basic user info
    const business = await prisma.business.findUnique({ where: { id: user.businessId } });

    res.json({ token, user: { email: user.email, name: user.fullName }, business });
  } catch (error) {
    res.status(500).json({ error: 'Chyba serveru' });
  }
};

export const getMe = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.user.userId;
    const user = await prisma.user.findUnique({ 
        where: { id: userId },
        include: { business: true }
    });
    if (!user) return res.status(404).json({ error: 'Nenalezeno' });
    res.json(user);
};
