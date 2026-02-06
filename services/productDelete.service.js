import { sql } from "../db.js"; // Assuming you’re using pg-promise or similar for DB queries

export async function deleteProduct(productId) {
    try {
        const result = await sql`
            DELETE FROM products
            WHERE id = ${productId}
            RETURNING *;
        `;

        if (result.rowCount === 0) {
            throw new Error("Product not found");
        }
        return result;
    } catch (err) {
        throw new Error("Failed to delete product: " + err.message);
    }
}
