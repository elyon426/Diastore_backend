import dotenv from "dotenv";
dotenv.config();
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
import paypalWebhookRoute from "./routes/paypal.webhook.route.js";
import { requireAdmin } from "./middleware/admin.js";
import { Webhook } from "svix";
import WebSocketService from "./services/ws.service.js";
//getting location n returning corresponding currency
import  getGeolocationAndPrice from "./routes/geolocation.route.js";
import  convertToKES  from "./routes/convertToKes.js";
import productRoutes from "./routes/productDelete.route.js"; //for deleting
import productDelete from "./routes/productDelete.route.js";
//setting up websocket server
import http from "http";
const app = express();
const server = http.createServer(app);

// Initialize WebSocket service (using ws:// for HTTP)
const webSocketService = new WebSocketService(server); 
app.set("ws", webSocketService);

const allowedOrigins = [
  "http://localhost:5173", 
  "https://kenya2theworld.com"     // local dev
  //process.env.FRONTEND_URL      // Vercel (later)
].filter(Boolean);


app.use(
  cors({
    origin: allowedOrigins,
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
app.use("/api/paypal/webhook", paypalWebhookRoute);
app.use("/api/paystack/webhook", paystackWebhookRoute);
app.use("/sync", syncUserRoute);
app.use(express.json());

app.use("/api/create" ,createOrderRoutes);
app.use("/api/geolocation/convertToKES", convertToKES); 
app.use("/api/geolocation", getGeolocationAndPrice);
// ✅ REQUIRED — Clerk middleware
app.use(clerkMiddleware());

// PUBLIC ROUTES
app.use("/api/products/list", allProductsRoute);
// Use the product routes for API requests
app.use('/api',requireAuth(),productRoutes);  // Prefix all product-related routes with /api

// PROTECTED ROUTES
app.use("/api/orders", requireAuth(), orderRetrieveRoute);

app.use("/api/paystack", requireAuth(), paystackRoutes);
app.use("/paypal", requireAuth(), paypalRoutes);
app.use("/api/shipment", requireAuth(), shipmentRoute);

// ADMIN ROUTES
app.use("/api/upload", requireAuth(), requireAdmin, uploadRoute);
app.use("/api/products", requireAuth(), requireAdmin, productsRoute);
// Simple health check route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
