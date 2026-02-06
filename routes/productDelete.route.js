import express from 'express';
import { deleteProduct } from '../services/productDelete.service.js'; // Correctly import the delete function

const router = express.Router();

router.delete('/products/:id', async (req, res) => {
    const { id: productId } = req.params;

    try {
        const result = await deleteProduct(productId);
        res.status(200).json({ message: "Product deleted successfully", data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router; // Export the router as default
