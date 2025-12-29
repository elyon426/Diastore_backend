import dotenv from "dotenv";
dotenv.config();
import express from "express";
import crypto from "crypto";
import { updateOrderStatus } from "../services/orderCreate.service.js";

const router = express.Router();

// Paystack sends raw JSON to this endpoint
router.post(
  "/",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const signature = req.headers["x-paystack-signature"];
      const secret = process.env.PAYSTACK_LIVE_SECRET_KEY;
      // Add a check before creating the Hmac
if (!secret) {
  console.error("❌ CRITICAL: PAYSTACK_SECRET_KEY is not defined in environment variables");
  return res.status(500).send("Server configuration error");
}
      console.log("secret key",secret ? "yes" : "no");
      const hash = crypto
        .createHmac("sha512",secret )
        .update(req.body)
        .digest("hex");

      if (hash !== signature) {
        return res.status(401).send("Invalid signature");
      }

      const event = JSON.parse(req.body.toString());
      console.log("💡 Paystack webhook event:", JSON.stringify(event, null, 2));

      if (event.event !== "charge.success") {
        return res.status(200).send("Event ignored");
      }

      const txnId = event.data.reference;
      const orderId = event.data.metadata?.orderId || event.data.metadata?.order_id;

      /*if (!orderId || !txnId) {
        return res.status(400).json({ error: "Invalid webhook payload" });
      }*/
      if (!orderId || !txnId) {
       // If it still fails, this log will tell you exactly which one is missing
       console.error("❌ Validation Failed. Missing:", !orderId ? "orderId" : "", !txnId ? "txnId" : "");
       return res.status(400).json({ error: "Invalid webhook payload" });
      }
      // Log it to be 100% sure before the check
      console.log("Extracted IDs -> Order:", orderId, "Txn:", txnId);

      const updatedOrder = await updateOrderStatus({
        order_id: orderId,
        status: "CONFIRMED",
        txnId,
      });
      //send email for confirmation to user and admin in pdf format for shippping label
      //admin should fetch order in backend
      //export in .json backup in mongodb or anything better
      /**
       * fetch order from the most current to the oldest also include badeg red
       * for admin to clear order click action complete,fill details order.id etc
       * then finally submit this cleasr our order
       * in order table have isConfirmed?? for admin maybe
       */

      return res.status(200).json({
        message: "Order confirmed",
        order: updatedOrder,
      });
    } catch (error) {
      console.error("Paystack webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }
);

export default router;
