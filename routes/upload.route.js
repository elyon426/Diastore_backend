import express from "express";
import { uploadImage } from "../services/upload.service.js";
import fileUpload from "express-fileupload";

const router = express.Router();
router.use(fileUpload({useTempFiles:true}));

router.post("/",async(req,res) => {
    try{
        const file = req.files.file;
        const url = await uploadImage(file.tempFilePath);
        res.json({url});
    }catch(error){
        res.status(500).json({ error: error.message });

    }

})
export default router;