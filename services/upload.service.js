import { v2 as cloudinary } from 'cloudinary';
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
    cloud_name:process.env.CLOUD_NAME,
    api_key:process.env.CLOUD_API_KEY,
    api_secret:process.env.CLOUD_API_SECRET,
});
export const uploadImage = async(filePath)=>{
    try{
        const result = await cloudinary.uploader.upload(filePath);  // ✅ FIXED
        return result.secure_url;

    }catch(error){
        console.error("Cloudinary upload failed:", error);
        throw new Error("Upload failed");

    }
};