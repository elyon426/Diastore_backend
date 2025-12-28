//use location to get shipping fee

import express from "express";
import axios from "axios";
// Country to Currency Mapping
const countryCurrencyMapping = {
  'United States': 'USD',
  'United Kingdom': 'GBP',
  'Eurozone': 'EUR',
  'Saudi Arabia': 'SAR', // Saudi Riyal
  'Qatar': 'QAR', // Qatari Riyal
  // Add more countries and currencies here
};
const router = express.Router();
const API_KEY = process.env.GEOAPIFY_API_KEY;
router.get("/",async(req,res) => {
    try{
        const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;

        const geoaApiResponse = await axios.get(`https://api.geopify.com/v1/ipinfo?ip=${ip}&apiKey=${API_KEY}`)
        const country = geoaApiResponse.data.country.name;
        const currency = countryCurrencyMapping[country] || 'USD';
        res.status(200).json({country,currency,ip});
    }catch(error){
        console.error("Error fetching geolocation:",error)
        res.status(500).json({error:"Error fetching geolocation"})
    }
})
export default router;