import express from "express";
import { requireAuth } from "@clerk/express";

import { initializePayment,verifyPayment } from "../services/payment.service.js";

const router = express.Router();

router.post("/initialize", requireAuth(),async(req,res) => {
  try{
    const {email,amount,order_id} = req.body;
    // ✅ Get Clerk user ID from session
    const userId = req.auth().userId;

    const data = await initializePayment(email,amount,userId,order_id);

    res.json({
      status:true,
      message:"Payment intialized",
      data,
    });

  }catch(error){
    console.error(error.response?.data || error.message);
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