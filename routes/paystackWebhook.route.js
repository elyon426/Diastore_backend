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
      const hash = crypto
        .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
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
      const orderId = event.data.metadata?.order_id;

      if (!orderId || !txnId) {
        return res.status(400).json({ error: "Invalid webhook payload" });
      }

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
