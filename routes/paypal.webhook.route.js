// routes/paypal.webhook.routes.js
import express from "express";
import { handlePaypalWebhook } from "../services/paypal.service.js";

const router = express.Router();

// PayPal webhook endpoint
router.post("/webhook", express.json(), async (req, res) => {
  try {
    // req.body = webhook payload from PayPal
    // req.headers = contains PayPal signature headers
    await handlePaypalWebhook(req.body, req.headers);

    // Always respond 200 OK if processed successfully
    res.sendStatus(200);
  } catch (error) {
    console.error("PayPal Webhook Error:", error);
    // Respond 500 if something goes wrong (PayPal retries)
    res.sendStatus(500);
  }
});

export default router;
