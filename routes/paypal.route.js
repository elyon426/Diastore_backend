import express from "express";
const router = express.Router();
import { requireAuth } from "@clerk/express";
import {createOrder,captureOrder} from "../services/paypal.service.js";

//create order
router.post("/create-order",requireAuth(),async(req,res) => {
    try{
        const userId = req.auth().userId;
        if(!userId){
            return res.status(401).json({status:false,message:"Unauthorized: No Clerk ID provided"});
        }
        const {amount} = req.body;
        const order = await createOrder(amount);
        res.json({status:true,order});

    }catch(error){
        console.error(error);
        res.status(500).json({status:false,message:"order creation failed"});


    }
});
router.post("/capture-order",async(req,res) =>{
    try{
        const{orderId} = req.body;
        const capture = await captureOrder(orderId);
        res.json({status:true,capture});

    }catch(error){
        console.error(error);
        res.status(500).json({status:false,message:"Capture failed!"})
    }
});
export default router;