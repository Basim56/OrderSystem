import sequelize from '../config/database.js';

class NotificationRepository {
  async create(notificationData) {
    const { orderId, message, type } = notificationData;
    
    const query = `
      INSERT INTO notifications (order_id, message, type)
      VALUES (:orderId, :message, :type)
      RETURNING *;
    `;
    
    const [result] = await sequelize.query(query, {
      replacements: { orderId, message, type },
      type: sequelize.QueryTypes.INSERT
    });
    
    return result[0];
  }

  async findByOrderId(orderId) {
    const query = `
      SELECT * FROM notifications 
      WHERE order_id = :orderId 
      ORDER BY sent_at DESC;
    `;
    
    const notifications = await sequelize.query(query, {
      replacements: { orderId },
      type: sequelize.QueryTypes.SELECT
    });
    
    return notifications;
  }

  async findAll(limit = 50) {
    const query = `
      SELECT n.*, o.customer_name, o.product_name
      FROM notifications n
      JOIN orders o ON n.order_id = o.id
      ORDER BY n.sent_at DESC
      LIMIT :limit;
    `;
    
    const notifications = await sequelize.query(query, {
      replacements: { limit },
      type: sequelize.QueryTypes.SELECT
    });
    
    return notifications;
  }
}

export default new NotificationRepository();