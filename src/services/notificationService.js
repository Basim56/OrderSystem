class NotificationService {
  async sendNotification(notificationData) {
    const { orderId, type, message } = notificationData;

    // Business logic: format message based on type
    let formattedMessage = message;

    switch (type) {
      case "order_created":
        formattedMessage = `✅ ${message}`;
        break;
      case "order_updated":
        formattedMessage = `🔄 ${message}`;
        break;
      case "order_completed":
        formattedMessage = `🎉 ${message}`;
        break;
      case "order_cancelled":
        formattedMessage = `❌ ${message}`;
        break;
      default:
        formattedMessage = `ℹ️ ${message}`;
    }

    const notification = await notificationRepository.create({
      orderId,
      message: formattedMessage,
      type,
    });

    // Here you would integrate with email service, SMS, push notifications, etc.
    console.log(`[NOTIFICATION] ${formattedMessage}`);

    return notification;
  }

  async getNotificationsByOrderId(orderId) {
    const notifications = await notificationRepository.findByOrderId(orderId);
    return notifications;
  }

  async getAllNotifications(limit = 50) {
    const notifications = await notificationRepository.findAll(limit);
    return notifications;
  }
}

export default new NotificationService();
