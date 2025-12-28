//fetch location
//use location to get currency if one of the currency not supported fallback to usd by defult
import axios from 'axios';

// Your API key from Open Exchange Rates or Fixer.io
const EXCHANGE_API_KEY = process.env.EXCHANGE_API_KEY; // Make sure to store this in your .env file

// Fetch exchange rates
export const getExchangeRates = async () => {
  try {
    // Use Open Exchange Rates API or any other service you prefer
    const response = await axios.get(`https://openexchangerates.org/api/latest.json?app_id=${EXCHANGE_API_KEY}`);
    return response.data.rates; // Returns an object with currencies and their rates
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    throw new Error('Unable to fetch exchange rates');
  }
};

// Convert an amount from USD to the target currency
export const convertCurrency = async (amount, targetCurrency) => {
  try {
    const rates = await getExchangeRates();

    // Convert the amount to the target currency using the fetched exchange rate
    const rate = rates[targetCurrency];
    if (!rate) {
      throw new Error(`Conversion rate for ${targetCurrency} not found`);
    }

    return amount * rate; // Converted amount
  } catch (error) {
    throw error;
  }
};
// Convert the local currency to KES (for final charge)
export const convertToKES = async (localCurrencyPrice, localCurrency) => {
  try {
    const rates = await getExchangeRates();
    const rate = rates['KES']; // Get the rate from the local currency to KES
    if (!rate) throw new Error(`No exchange rate found for KES from ${localCurrency}`);
    return localCurrencyPrice * rate;
  } catch (error) {
    console.error(error);
    return localCurrencyPrice; // Fallback to local currency if there is an error
  }
};