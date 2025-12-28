import express from 'express';
import { getGeolocationAndPrice, convertToKES } from '../services/geolocation.service.js'; // Import services

const router = express.Router();

// Route to get geolocation and handle currency conversion based on geolocation
router.get("/geolocation", getGeolocationAndPrice);



export default router;
