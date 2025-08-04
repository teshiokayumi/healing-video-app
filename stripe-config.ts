import { loadStripe } from '@stripe/stripe-js';

// Stripeの公開キー（実際のキーに置き換えてください）
export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_publishable_key_here');

export const STRIPE_CONFIG = {
  priceId: 'price_your_price_id_here', // 月額1ドルのプランの価格ID
  currency: 'usd',
  amount: 100, // 1ドル = 100セント
}; 