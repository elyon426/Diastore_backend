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


    const newOrder = await orderCreate({
      userId, // pass Clerk userId
      amount,
      shipping_address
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
router.post("/payment",
    express.raw({ type: "application/json" }),
    async(req,res) =>{
    try{
        const signature = req.headers["x-paystack-signature"];

        const hash = crypto
           .createHmac("sha512",process.env.PAYSTACK_SECRET_KEY)
           .update(JSON.stringify(req.body))
           .digest("hex");

        if(hash !== signature){
            return res.status(401).send("Invalid signature");
        }
        const event = req.body;
        // Log everything for debugging
        console.log("💡 Paystack webhook received event:", JSON.stringify(event, null, 2));


        if(event.event !== "charge.success"){
            return res.status(200).send("Event ignored");
        }
        const txnId = event.data.reference;
        const orderId = event.data.metadata?.order_id;
        //you can also get userId from the metadata the userId is from clerk


        if(!orderId || !txnId){
            return res.status(400).json({error:"Invalid webhook payload"});
        }
        const updatedOrder = await updateOrderStatus({
            order_id:orderId,
            status:"CONFIRMED",
            txnId

        });
        return res.status(200).json({
            message:"Order confiremd",
            order:updatedOrder
        })

        

    }catch(error){
        console.error("Paystack webhook error:",error);
        res.status(500).json({error:"Webhook processing failed"});
    }
})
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