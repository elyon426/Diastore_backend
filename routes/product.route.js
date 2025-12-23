import express from "express";
import { createProduct } from "../services/product.service.js";

const router = express.Router();

router.post("/",async(req,res) => {
    try{
        console.log("REQ BODY:", req.body);
        const newProduct = await createProduct(req.body);
        res.json(newProduct);

    }catch(error){
        console.error("Error saving product:", error);
        res.status(500).json({ error: "Failed to save product" });
    }
});
export default router;