import axios from "axios";
//confirm first
export const initializePayment = async (email, amount,userId,orderId) => {
  const url = "https://api.paystack.co/transaction/initialize";

  const response = await axios.post(
    url,
    {
      email,
      amount: amount * 100,
      metadata:{
        userId,
        orderId,
        purpose:"order_payment"

      } // convert Naira → Kobo
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_TEST_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );
  console.log("✅ Paystack init payload:", { email, amount, userId, orderId });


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
