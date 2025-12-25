import axios from "axios";
// backend/services/payment.service.js

export const initializePayment = async (email, amount, userId, orderId) => {
  const url = "https://api.paystack.co/transaction/initialize";

  const response = await axios.post(
    url,
    {
      email,
      amount ,// Ensures no decimal issues in Kobo/Cents
      // reference: orderId, // Optional: Use orderId as Paystack's unique reference
      metadata: {
        userId,
        orderId,        // This is what we will get back later
        purpose: "order_payment"
      }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  // FIX: Log variables directly, not through 'metadata.orderId'
  console.log("✅ Paystack Initialized Successfully:", { 
    email, 
    amountInCents: amount * 100, 
    userId, 
    orderId 
  });

  return response.data.data;
};

export const verifyPayment = async (reference) => {
  const url = `https://api.paystack.co/transaction/verify/${reference}`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_TEST_SECRET_KEY}`,
    },
  });

  return response.data.data;
};
