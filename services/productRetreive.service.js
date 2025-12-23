// productRetrieve.service.js
import { sql } from "../db.js";   // your Neon connection

// 🔹 Fetch ALL products
export async function getAllProducts() {
  try {
    const products = await sql`
      SELECT *
      FROM products
      ORDER BY id ASC;
    `;

    return products; // returns an array
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
}



/**SELECT id, name, description, price, image_url
      FROM products
      ORDER BY id ASC; */