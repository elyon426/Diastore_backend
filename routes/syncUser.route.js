import express from 'express';
import { syncClerkUser } from '../services/syncUser.service.js';

const router = express.Router();

// 1. Changed express.raw to express.json()
// 2. Removed the Svix Webhook verification block
router.post("/clerk/webhook", express.json(), async (req, res) => {
    try {
        // Clerk sends the data in req.body when using express.json()
        const event = req.body;
        const eventType = event.type;
        const data = event.data;

        console.log(`🚀 Webhook Received! Type: ${eventType}`);

        switch (eventType) {
            case "user.created":
            case "user.updated":
                console.log(`👤 Syncing user: ${data.id}`);
                const user = await syncClerkUser(data);
                console.log("✅ Database Sync Successful!");
                break;
                
            case "user.deleted":
                console.log(`🗑️ User deleted: ${data.id}`);
                break;

            default:
                console.log("⏭️ Unhandled event type:", eventType);
        }

        res.status(200).json({ success: true });
    } catch (err) {
        console.error("❌ Error in Webhook Route:", err.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

export default router;