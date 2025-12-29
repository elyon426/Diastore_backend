import { sql } from '../db.js';
import { calculateShippingFee } from './shippingFee.service.js';

export const orderCreate = async ({ userId, shipping_address, items }) => {
  try {
    // 1. Convert Clerk ID to Internal ID
    const user = await sql`SELECT id FROM users WHERE user_clerk_id = ${userId}`;
    if (!user || user.length === 0) throw new Error("User record not found.");
    const internalDbId = user[0].id;

    // 2. Calculations
    const totalWeight = items.reduce((sum, item) => sum + (Number(item.total_weight || 1) * Number(item.quantity || 1)), 0);
    const itemsTotal = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity || 1)), 0);
    const MIN_AMOUNT = process.env.MIN_AMOUNT;
    if(itemsTotal < MIN_AMOUNT || 45){
      throw new Error("Items in purchase must be greater than or equal to 45 usd before shipping fee")
    }
    const shippingFee = calculateShippingFee(totalWeight);
    const totalAmount = itemsTotal + shippingFee;

    

    // 3. ATOMIC SINGLE QUERY
    // This sends one block of code to the DB. 
    // It creates the order, gets the ID, and attaches the items immediately.
    const result = await sql`
      WITH new_order AS (
        INSERT INTO orders (user_id, shipping_address, amount, status, total_weight, shipping_fee)
        VALUES (${internalDbId}, ${JSON.stringify(shipping_address)}, ${totalAmount}, 'PENDING', ${totalWeight}, ${shippingFee})
        RETURNING *
      )
      INSERT INTO order_items (order_id, product_id, product_name, quantity, price, weight)
      SELECT 
        new_order.id, 
        unnest(${items.map(i => i.product_id)}::uuid[]), 
        unnest(${items.map(i => i.name)}::text[]), 
        unnest(${items.map(i => Number(i.quantity))}::int[]), 
        unnest(${items.map(i => Number(i.price))}::numeric[]), 
        unnest(${items.map(i => Number(i.total_weight || 1))}::numeric[])
      FROM new_order
      RETURNING (SELECT id FROM new_order), (SELECT amount FROM new_order);
    `;

    // 4. Return the order data (stored in the first row of result)
    return {
      id: result[0].id,
      amount: result[0].amount,
      status: 'PENDING'
    };

  } catch (error) {
    console.error("❌ Atomic Order creation failed:", error.message);
    throw error;
  }
};
export const updateOrderStatus = async ({order_id,status,txnId}) =>{
    try{
        const result = await sql`
         UPDATE orders
         SET
           status = ${status},
           "txnId" = ${txnId ?? null}

         WHERE id = ${order_id}
         RETURNING *;
        `;
        return result[0];

    }catch(error){
        console.error("Order status update error:",error);
        throw error;
    }
}
