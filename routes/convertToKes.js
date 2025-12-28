import express from 'express';
import {  convertToKES } from '../services/geolocation.service.js'; // Import services

const router = express.Router();



// Route to convert a specific amount to KES
router.post("/convertToKES", async (req, res) => {
  try {
    const { amount, localCurrency } = req.body;  // Expecting the amount and local currency from the client
    const convertedPrice = await convertToKES(amount, localCurrency); // Convert price to KES
    res.json({ convertedPrice }); // Return the converted price
  } catch (error) {
    console.error('Error during KES conversion:', error);
    res.status(500).json({ error: 'Failed to convert to KES' });
  }
});

export default router;
