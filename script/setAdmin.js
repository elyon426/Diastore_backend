import { clerkClient } from "@clerk/clerk-sdk-node";
import dotenv from "dotenv";

dotenv.config();  // load .env

async function setAdminRole() {
  const userId = process.env.CLERK_USER_ID_ADMIN;  // <-- Replace this

  const updatedUser = await clerkClient.users.updateUser(userId, {
    privateMetadata: {
      role: "admin",
    },
  });

  console.log("Admin role added:", updatedUser.privateMetadata);
}

setAdminRole().catch(console.error);
