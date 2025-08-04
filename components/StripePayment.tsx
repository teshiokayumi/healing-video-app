import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { STRIPE_CONFIG } from '../stripe-config';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#9e2146',
    },
  },
};

interface StripePaymentProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

const StripePayment: React.FC<StripePaymentProps> = ({ onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // サーバーサイドでセッションを作成する必要があります
      // ここでは例として直接支払い処理を行います
      const cardElement = elements.getElement(CardElement);
      
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (stripeError) {
        throw new Error(stripeError.message || 'Payment failed');
      }

      // ここでサーバーサイドにpaymentMethod.idを送信して
      // 実際の支払い処理を完了させる必要があります
      
      console.log('Payment method created:', paymentMethod);
      onSuccess?.();
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">月額プラン</h2>
      <p className="text-gray-600 mb-6">月額 $1.00 で癒しの動画を楽しめます</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border border-gray-300 rounded-md p-3">
          <CardElement options={CARD_ELEMENT_OPTIONS} />
        </div>
        
        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
            {error}
          </div>
        )}
        
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? '処理中...' : `月額 $1.00 で登録`}
        </button>
      </form>
      
      <p className="text-xs text-gray-500 mt-4 text-center">
        安全な支払い処理により、あなたの情報は保護されます
      </p>
    </div>
  );
};

export default StripePayment; 