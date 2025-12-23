import dotenv from "dotenv";
//import path from "path";
//import { fileURLToPath } from "url";

//const __filename = fileURLToPath(import.meta.url);
//const __dirname = path.dirname(__filename);
//dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config();
//console.log("CWD:", process.cwd());
console.log("ENV CHECK:", process.env.DATABASE_URL ? "FOUND" : "MISSING");

import express from "express";
import cors from "cors";
import { clerkMiddleware, requireAuth } from "@clerk/express";
import paystackWebhookRoute from "./routes/paystackWebhook.route.js";
import uploadRoute from "./routes/upload.route.js";
import allProductsRoute from "./routes/productRetrieve.route.js";
import orderRetrieveRoute from "./routes/orderRetrieve.route.js";
import createOrderRoutes from "./routes/orderCreate.route.js";
import productsRoute from "./routes/product.route.js";
import paystackRoutes from "./routes/payment.route.js";
import paypalRoutes from "./routes/paypal.route.js";
import syncUserRoute from "./routes/syncUser.route.js";
import shipmentRoute from "./routes/shipment.route.js";

import { requireAdmin } from "./middleware/admin.js";


const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
// Log every incoming request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});
app.use("/api/paystack/webhook", paystackWebhookRoute);
app.use("/sync", syncUserRoute);
app.use(express.json());

app.use("/api/create" ,createOrderRoutes);

// ✅ REQUIRED — Clerk middleware
app.use(clerkMiddleware());

// PUBLIC ROUTES
app.use("/api/products/list", allProductsRoute);


// PROTECTED ROUTES
app.use("/api/orders", requireAuth(), orderRetrieveRoute);

app.use("/api/paystack", requireAuth(), paystackRoutes);
app.use("/paypal", requireAuth(), paypalRoutes);
app.use("/api/shipment", requireAuth(), shipmentRoute);

// ADMIN ROUTES
app.use("/api/upload", requireAuth(), requireAdmin, uploadRoute);
app.use("/api/products", requireAuth(), requireAdmin, productsRoute);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
