import express from 'express';
import orderRoutes from './orderRoutes.js';
import reportRoutes from './reportRoutes.js';

const router = express.Router();

router.use('/orders', orderRoutes);
router.use('/reports', reportRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

export default router;