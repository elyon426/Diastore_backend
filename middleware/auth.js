
// auth.js
import dotenv from "dotenv";
dotenv.config();

import { ClerkExpressWithAuth } from '@clerk/clerk-sdk-node';

// Create middleware once
const requireAuth = ClerkExpressWithAuth();

// Export the middleware
export { requireAuth };
