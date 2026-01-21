import sequelize from '../config/database.js';

class OrderLogRepository {
  async create(logData) {
    const { orderId, action, details } = logData;
    
    const query = `
      INSERT INTO order_logs (order_id, action, details)
      VALUES (:orderId, :action, :details)
      RETURNING *;
    `;
    
    const [result] = await sequelize.query(query, {
      replacements: { orderId, action, details },
      type: sequelize.QueryTypes.INSERT
    });
    
    return result[0];
  }

  async findByOrderId(orderId) {
    const query = `
      SELECT * FROM order_logs 
      WHERE order_id = :orderId 
      ORDER BY created_at DESC;
    `;
    
    const logs = await sequelize.query(query, {
      replacements: { orderId },
      type: sequelize.QueryTypes.SELECT
    });
    
    return logs;
  }

  async findAll(limit = 100) {
    const query = `
      SELECT ol.*, o.customer_name, o.product_name
      FROM order_logs ol
      JOIN orders o ON ol.order_id = o.id
      ORDER BY ol.created_at DESC
      LIMIT :limit;
    `;
    
    const logs = await sequelize.query(query, {
      replacements: { limit },
      type: sequelize.QueryTypes.SELECT
    });
    
    return logs;
  }
}

export default new OrderLogRepository();