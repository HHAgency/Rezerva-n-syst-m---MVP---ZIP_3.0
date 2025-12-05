import Stripe from 'stripe';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';

export const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export const createStripeCustomer = async (email: string, name: string) => {
  return await stripe.customers.create({
    email,
    name,
  });
};

export const reportBookingUsage = async (subscriptionItemId: string) => {
  // Report 1 unit of usage
  return await stripe.subscriptionItems.createUsageRecord(
    subscriptionItemId,
    {
      quantity: 1,
      timestamp: Math.floor(Date.now() / 1000),
      action: 'increment',
    }
  );
};
