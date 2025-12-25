import express from "express";
import { requireAuth } from "@clerk/express";

import { initializePayment,verifyPayment } from "../services/payment.service.js";

const router = express.Router();

router.post("/initialize", requireAuth(), async (req, res) => {
  try {
    // 1. Get the data as it was sent from the frontend
    const { email, amount, metadata } = req.body; 

    // 2. Extract the specific ID from the metadata object
    const orderId = metadata?.orderId; 
    console.log("Order id from metdata:",orderId);
    const userId = req.auth().userId;

    // Log it to be sure
    console.log("Backend received orderId:", orderId);

    if (!orderId) {
      return res.status(400).json({ status: false, message: "Order ID is missing in metadata" });
    }

    // 3. Pass the correct variables to your service
    const data = await initializePayment(email, amount, userId, orderId);

    res.json({
      status: true,
      message: "Payment initialized",
      data, 
    });

  } catch (error) {
    console.error("Paystack Error:", error.response?.data || error.message);
    res.status(500).json({ status: false, message: "Initialization failed" });
  }
});
router.get("/verify",async(req,res) =>{
  try{
    const {reference} = req.query;
    //snippet i added
    if (!reference) {
      return res.status(400).json({ status: false, message: "Reference missing" });
    }

    const data  = await verifyPayment(reference);

    if(data.status === "success"){
      return res.json({
        status:true,
        message:"payment successful",
        data,
      });
    }
    res.json({
      status:false,
      message:"Payment not successful",
      data,
    })

  }catch(error){
    console.error(error.response?.data || error.message);
    res.status(500).json({ status: false, message: "Verification failed" });

  }
});

export default router;