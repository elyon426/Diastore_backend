import { sql } from "../db.js";  // Assuming you're using the sql template literal to query the database.

export const orderRetrieve = async () => {
  try {
    const res = await sql`SELECT * FROM orders ORDER BY created_at DESC`;

    // DEBUG: See what 'res' actually is. 
    // If using 'postgres' lib, 'res' IS the array.
    // If using 'pg' (node-postgres), it is 'res.rows'.
    
    const orders = Array.isArray(res) ? res : res.rows || [];

    console.log("Final orders array to return:", orders);
    return orders;
  } catch (error) {
    console.error("Error executing query:", error);
    return [];
  }
};