import orderEvents from "../events/orderEventEmitter.js";
import orderLogRepository from "../repositories/orderLogRepository.js";
import orderRepository from "../repositories/orderRepository.js";
class OrderService {
  async createOrder(orderData) {
    if (orderData.quantity < 1) {
      throw new Error("Quantity must be at least 1");
    }

    // Business logic: calculate total price
    const totalPrice = orderData.price * orderData.quantity;

    if (totalPrice > 100000) {
      throw new Error("Order total exceeds maximum allowed amount");
    }
    const order = await orderRepository.create(orderData);
    await orderLogRepository.create({
      orderId: order.id,
      action: "ORDER_CREATED",
      details: `New order created for ${orderData.customer_name}`,
    }); // Emit event for side effects
    orderEvents.emit("order:created", order);

    return order;
  }
  async getOrderById(orderId) {
    const order = await orderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    return order;
  }

  async getAllOrders(filters = {}) {
    const orders = await orderRepository.findAll(filters);
    return orders;
  }

  async updateOrder(orderId, updateData) {
    const existingOrder = await orderRepository.findById(orderId);

    if (!existingOrder) {
      throw new Error("Order not found");
    }

    // Business logic: prevent updating completed orders
    if (existingOrder.status === "completed") {
      throw new Error("Cannot update completed orders");
    }

    const updatedOrder = await orderRepository.update(orderId, updateData);

    await orderLogRepository.create({
      orderId,
      action: "ORDER_UPDATED",
      details: `Order updated: ${JSON.stringify(updateData)}`,
    });

    orderEvents.emit("order:updated", updatedOrder);

    return updatedOrder;
  }

  async updateOrderStatus(orderId, newStatus) {
    const validStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "completed",
      "cancelled",
    ];

    if (!validStatuses.includes(newStatus)) {
      throw new Error(
        `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      );
    }

    const existingOrder = await orderRepository.findById(orderId);

    if (!existingOrder) {
      throw new Error("Order not found");
    }

    // Business logic: status transition rules
    if (existingOrder.status === "cancelled" && newStatus !== "cancelled") {
      throw new Error("Cannot change status of cancelled order");
    }

    if (existingOrder.status === "completed" && newStatus !== "completed") {
      throw new Error("Cannot change status of completed order");
    }

    const updatedOrder = await orderRepository.updateStatus(orderId, newStatus);

    await orderLogRepository.create({
      orderId,
      action: "STATUS_UPDATED",
      details: `Status changed from ${existingOrder.status} to ${newStatus}`,
    });

    orderEvents.emit("order:updated", updatedOrder);

    if (newStatus === "completed") {
      orderEvents.emit("order:completed", updatedOrder);
    }

    return updatedOrder;
  }

  async deleteOrder(orderId) {
    const existingOrder = await orderRepository.findById(orderId);

    if (!existingOrder) {
      throw new Error("Order not found");
    }

    // Business logic: prevent deletion of shipped/delivered orders
    if (["shipped", "delivered", "completed"].includes(existingOrder.status)) {
      throw new Error(
        "Cannot delete orders that have been shipped or completed",
      );
    }

    const deletedOrder = await orderRepository.delete(orderId);

    await orderLogRepository.create({
      orderId,
      action: "ORDER_DELETED",
      details: `Order deleted by user`,
    });

    return deletedOrder;
  }

  async getOrderStats() {
    const statsByStatus = await orderRepository.getStatsByStatus();
    const totalStats = await orderRepository.getTotalRevenue();

    return {
      byStatus: statsByStatus,
      overall: totalStats,
    };
  }

  async getOrderLogs(orderId) {
    const order = await orderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    const logs = await orderLogRepository.findByOrderId(orderId);
    return logs;
  }
}

export default new OrderService();
