import axios from 'axios';

// Country to Currency Mapping (ensure fallback)
const countryCurrencyMapping = {
  'United States': 'USD',
  'United Kingdom': 'GBP',
  'Eurozone': 'EUR',
  'Saudi Arabia': 'SAR',
  'Qatar': 'QAR',
  // Add more countries and currencies here
};

// Geoapify API key (Make sure to store this in your .env file)
const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY;

// Exchange API key (Make sure to store this in your .env file)
const EXCHANGE_API_KEY = process.env.EXCHANGE_API_KEY;

// Fetch exchange rates using the exchange rate API
const getExchangeRates = async () => {
  try {
    const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/USD`);
    return response.data.rates; // Returns an object with currencies and their rates
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    throw new Error('Unable to fetch exchange rates');
  }
};

// Convert an amount from USD to the target currency
const convertCurrency = async (amount, targetCurrency) => {
  try {
    const rates = await getExchangeRates();
    const rate = rates[targetCurrency];
    if (!rate) {
      console.warn(`Conversion rate for ${targetCurrency} not found, falling back to USD.`);
      return amount; // Return the same amount if conversion rate is not found
    }
    return amount * rate; // Converted amount
  } catch (error) {
    console.error('Error converting currency:', error);
    throw new Error('Currency conversion failed');
  }
};

// Convert the local currency to KES (for final charge)
 export const convertToKES = async (localCurrencyPrice, localCurrency) => {
  try {
    const rates = await getExchangeRates();
    const rate = rates['KES']; // Get the rate from the local currency to KES
    if (!rate) {
      console.warn(`No exchange rate found for KES from ${localCurrency}, falling back to local price.`);
      return localCurrencyPrice; // Fallback to local price if no KES rate found
    }
    return localCurrencyPrice * rate;
  } catch (error) {
    console.error('Error converting to KES:', error);
    return localCurrencyPrice; // Fallback to local price if there is an error
  }
};

// Get geolocation based on the user's IP address and handle currency conversion
export const getGeolocationAndPrice = async (req, res) => {
  try {
    // Get IP from headers or socket (with fallback)
    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;

    // Fetch geolocation data from Geoapify
    const geoaApiResponse = await axios.get(`https://api.geopify.com/v1/ipinfo?ip=${ip}&apiKey=${GEOAPIFY_API_KEY}`);
    
    // Handle cases where country might be undefined
    const country = geoaApiResponse.data.country?.name || 'Unknown'; // Default to 'Unknown' if no country
    const currency = countryCurrencyMapping[country] || 'USD'; // Fallback to 'USD' if no currency mapping found

    // Default price (could be passed in the request or assumed)
    const localCurrencyPrice = req.body?.price || 100; // Replace this with the actual price passed in request

    // Convert the price to KES (for final charge)
    const priceInKES = await convertToKES(localCurrencyPrice, currency);

    // Convert the local currency price to the target currency if needed
    const convertedPrice = await convertCurrency(localCurrencyPrice, currency);

    // Return the geolocation and currency data in the response
    res.status(200).json({
      country,
      currency,
      ip,
      localCurrencyPrice,
      convertedPrice,
      priceInKES,
    });
  } catch (error) {
    console.error('Error fetching geolocation or processing currency conversion:', error);
    res.status(500).json({ error: 'Error fetching geolocation or processing currency conversion' });
  }
};
