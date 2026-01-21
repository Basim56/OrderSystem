import { Router } from "express";
import validateRequest from "../middleware/validateRequest.js";
import orderValidator from "../validators/orderValidator.js";
import orderController from "../controller/orderController.js";
const router = Router();
router.post(
  "/",
  validateRequest((data) => orderValidator.validateCreateOrder(data)),
  (req, res, next) => orderController.createOrder(req, res, next),
);

router.get(
  '/',
  validateRequest(orderValidator.validateGetOrdersQuery.bind(orderValidator), 'query'),
  orderController.getAllOrders.bind(orderController)
);

// Get order statistics
router.get(
  '/stats',
  orderController.getStats.bind(orderController)
);

// Get single order
router.get(
  '/:id',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  orderController.getOrder.bind(orderController)
);

// Get order logs
router.get(
  '/:id/logs',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  orderController.getOrderLogs.bind(orderController)
);

// Get order notifications
router.get(
  '/:id/notifications',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  orderController.getOrderNotifications.bind(orderController)
);

// Update order
router.put(
  '/:id',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  validateRequest(orderValidator.validateUpdateOrder.bind(orderValidator)),
  orderController.updateOrder.bind(orderController)
);

// Update order status
router.patch(
  '/:id/status',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  validateRequest(orderValidator.validateUpdateStatus.bind(orderValidator)),
  orderController.updateOrderStatus.bind(orderController)
);

// Delete order
router.delete(
  '/:id',
  validateRequest(orderValidator.validateOrderId.bind(orderValidator), 'params'),
  orderController.deleteOrder.bind(orderController)
);

export default router;