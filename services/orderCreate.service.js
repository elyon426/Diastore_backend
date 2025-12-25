import {sql} from '../db.js';


export const orderCreate = async ({ userId, shipping_address, amount,items }) => {
  try {
    if (!userId) throw new Error("Unauthorized: No Clerk ID provided");

    // 1. Minimum Amount Check
    const MIN_AMOUNT = Number(process.env.MIN_AMOUNT || 45);
    if (amount < MIN_AMOUNT) {
      throw new Error(`Minimum order amount is ${MIN_AMOUNT}`);
    }

    // 2. LOOKUP: Convert Clerk ID to Internal Database user_id
    // This connects the Order to the User we just synced via Webhook
    const user = await sql`
      SELECT id FROM users WHERE user_clerk_id = ${userId}
    `;

    if (!user || user.length === 0) {
      throw new Error("User record not found. Please ensure sync is working.");
    }

    const internalDbId = user[0].id;

    // 3. INSERT ORDER
    // Note: We use the internalDbId here, not the Clerk string
    const result = await sql`
      INSERT INTO orders (user_id, shipping_address, amount, status)
      VALUES (${internalDbId}, ${JSON.stringify(shipping_address)}, ${amount}, 'PENDING')
      RETURNING *;
    `;
    const orderId = result[0].id;

    for (const item of items){
      console.log("Inserting item:", item);
      await sql`
       INSERT INTO order_items (order_id,product_id,product_name,quantity,price)
       VALUES (
       ${orderId},
       ${item.product_id},
       ${item.name },
       ${item.quantity},
       ${item.price})
      `;
    }

    console.log("✅ Order created in DB for user:", internalDbId);
    return result[0];

  } catch (error) {
    console.error("❌ Order creation service error:", error.message);
    throw error;
  }
};

export const updateOrderStatus = async ({order_id,status,txnId}) =>{
    try{
        const result = await sql`
         UPDATE orders
         SET
           
           status = ${status},
           "txnId" = ${txnId }, 
           updated_at = NOW()

         WHERE id = ${order_id}
           AND status = 'PENDING'
         RETURNING *;
        `;
        // Handle case where order was already updated or not found
    if (result.length === 0) {
      console.log(`⚠️ Order ${order_id} not updated (already processed or not found)`);
      // Fetch the order anyway to return it to the webhook
      const existingOrder = await sql`SELECT * FROM orders WHERE id = ${order_id}`;
      return existingOrder[0];
    }
        return result[0];

    }catch(error){
        console.error("Order status update error:",error);
        throw error;
    }
}