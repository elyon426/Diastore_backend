
import express from "express";

const router = express.Router();

// Using regular json parsing here
router.post("/clerk/webhook", express.json(), async (req, res) => {
    console.log("🚀 WEBHOOK RECEIVED (No Svix)");
    
    try {
        const event = req.body;
        
        // Log the event type to be 100% sure
        console.log("Event Type:", event.type);

        if (event.type === "user.created" || event.type === "user.updated") {
            console.log("👤 Syncing User ID:", event.data.id);
            
            const user = await syncClerkUser(event.data);
            
            console.log("✅ Database Sync Successful!");
            return res.status(200).json({ message: "User synced", user });
        }

        console.log("⏭️ Event ignored (Type not matched)");
        res.status(200).json({ message: "Event ignored" });
    } catch (err) {
        console.error("❌ CRITICAL ERROR:", err.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;