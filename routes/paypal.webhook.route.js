import express from "express";
import { handlePaypalWebhook } from "../services/paypal.service.js";

const router = express.Router();

router.post("/", express.raw({ type: "application/json" }), async (req, res) => {
  console.log("Webhook route hit"); // Confirm route hit

  try {
    const rawBody = req.body.toString();
    console.log("Raw body:", rawBody);

    // Pass the raw string to handlePaypalWebhook for signature verification
    await handlePaypalWebhook(rawBody, req.headers);

    console.log("Webhook processed successfully");
    res.sendStatus(200);
  } catch (error) {
    console.error("PayPal Webhook Error:", error);
    res.status(500).send({ error: error.message });
  }
});

export default router;

