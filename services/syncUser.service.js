import {sql} from "../db.js";
export const syncClerkUser = async (clerkUser) => {
    const clerkId = clerkUser.id;
    const email = (clerkUser.email_addresses && clerkUser.email_addresses.length > 0) 
        ? clerkUser.email_addresses[0].email_address 
        : null;

    const firstName = clerkUser.first_name || "";
    const lastName = clerkUser.last_name || "";
    const displayName = clerkUser.username || `${firstName} ${lastName}`.trim() || "New User";

    const query = `
    INSERT INTO users (user_clerk_id, email, name)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_clerk_id)
    DO UPDATE SET
      email = EXCLUDED.email,
      name = EXCLUDED.name
    RETURNING *;
    `;

    const values = [clerkId, email, displayName];

    try {
        console.log("💾 Sending query to Neon...");
        const result = await sql.query(query, values);
        
        // SAFETY CHECK: Some drivers return the rows directly, others return an object
        if (!result) {
            throw new Error("Database returned an empty result object");
        }

        // If 'rows' is missing, the driver might be returning the array directly
        const row = result.rows ? result.rows[0] : result[0];
        
        if (!row) {
            console.log("⚠️ Query finished but no row was returned.");
            return null;
        }

        return row;
    } catch (error) {
        // This will tell us if the error is coming from 'sql' being undefined
        console.error("❌ Detailed Database Error:", error.message);
        throw error;
    }
};