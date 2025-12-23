import express from "express";
const router = express.Router();
import {createOrder,captureOrder} from "../services/paypal.service.js";

//create order
router.post("/create-order",async(req,res) => {
    try{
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