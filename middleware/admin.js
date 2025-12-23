import { clerkClient } from "@clerk/clerk-sdk-node";
import dotenv from "dotenv";
dotenv.config();

export const requireAdmin = async (req, res, next) => {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Fetch user from Clerk
    const user = await clerkClient.users.getUser(userId);

    const role = user.privateMetadata?.role;

    if (role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    next(); // ✅ user is admin
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({ error: "Failed to verify admin access" });
  }
};
