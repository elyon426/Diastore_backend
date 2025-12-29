import dotenv from "dotenv";
dotenv.config();


import express from "express";
import { orderCreate,updateOrderStatus } from "../services/orderCreate.service.js";

//import { requireAuth } from "../middleware/auth.js";
import { requireAuth } from "@clerk/express";
console.log("✅ orderCreate.route.js LOADED");

import crypto from "crypto";
const router = express.Router();


router.post("/createOrder",requireAuth(), async (req, res) => {
  try {
    console.log("Full Body Received:", JSON.stringify(req.body, null, 2));
    console.log("🔥 Hit /createOrder route");
    console.log("Request body:", req.body);
    console.log("Authenticated userId:", req.auth?.userId);

    // routes/orderCreate.route.js
    const userId = req.auth?.userId ;
    console.log("Authenticated userId:", userId);
    console.log("req.auth:", req.auth);  // Clerk userId
    const { 
        amount,
        shipping_address,
        items
        
    } = req.body;
    const {
         address_line1,
         address_line2,
         city,
         state,
         postal_code,
         country,
         full_name,
         phone
    } = shipping_address;

    if (!items || !Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ error: "No items selected for checkout" });
    }
    if (!address_line1 || !city || !postal_code || !country || !state || !full_name || !phone) {
        return res.status(400).json({ error: "Missing required address fields" });
    }
    const MIN_AMOUNT = process.env.MIN_AMOUNT;
    



    const newOrder = await orderCreate({
      userId, // pass Clerk userId
      amount,
      shipping_address,
      items
    });
    console.log("New order object:", newOrder);

    res.status(201).json({
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Order route error:", error);
    res.status(500).json({ error: "Server error while creating order" });
  }
});


router.get(
  "/auth-test",
  requireAuth(),
  (req, res) => {
    res.json({
      ok: true,
      userId: req.auth.userId,
    });
  }
);

export default router;