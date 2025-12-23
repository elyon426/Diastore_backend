import express from "express";

import { orderRetrieve } from "../services/orderRetrieve.service.js";

const router = express.Router();

router.get("/",async(req,res) =>{
    const users = await orderRetrieve();
    res.json({
        success:true,
        data:users,
        count:users.length,
    });
});

export default router;