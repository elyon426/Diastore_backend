import express from "express";
import  {orderRetrieve}  from "../services/orderRetrieve.service.js";  // Import the orderRetrieve service.

const router = express.Router();

// GET /api/orders - Retrieve all orders
// router.get("/")
router.get("/", async (req, res) => {
  try {
    const orders = await orderRetrieve();

    // Log to see if it's an array or an object
    console.log("Orders received in route:", orders);

    if (!orders || orders.length === 0) {
      return res.status(200).json([]); // Return empty array instead of 404 to avoid frontend crashes
    }

    // IMPORTANT: If your hook uses res.data, and you send { data: orders },
    // then the hook sees res.data.data. 
    // To match your hook's 'setOrders(res.data)', send the array directly:
    res.json(orders); 
  } catch (error) {
    console.error("Error retrieving orders:", error);
    res.status(500).json({ message: "Server error" });
  }
});
export default router;