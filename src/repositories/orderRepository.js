import sequelize from "../config/database.js";
import { ORDER_STATUS } from "../utils/enums/order_statuses_enum.js";

class OrderRepository {
  async create(orderData) {
    const { customer_name, product_name, quantity, price } = orderData;
    const query = `
        INSERT INTO orders(customer_name,product_name,quantity,price,status)
        Values (:customer_name,:product_name,:quantity,:price,'${ORDER_STATUS.pending}')
        RETURNING *`;

    const [result] = await sequelize.query(query, {
      replacements: { customer_name, product_name, price, quantity },
      type: sequelize.QueryTypes.INSERT,
    });
    return result[0];
  }
  async findById(orderId) {
    const query = `
    SELECT * FROM orders WHERE id=:orderId
    `;
    const [order] = await sequelize.query(query, {
      replacements: { orderId },
      type: sequelize.QueryTypes.SELECT,
    });
    return order || null;
  }
  async findAll(filters = {}) {
    let query = `SELECT * FROM orders WHERE 1=1`;
    const replacements = {};
    if (filters.status) {
      query += ` AND status =:status`;
      replacements.status = filters.status;
    }
    if (filters.customer_name) {
      query += ` AND customer_name ILIKE :customer_name`;
      replacements.customer_name = filters.customer_name;
    }
    if (filters.min_price) {
      query += " AND price >= :min_price";
      replacements.min_price = filters.min_price;
    }

    if (filters.max_price) {
      query += " AND price <= :max_price";
      replacements.max_price = filters.max_price;
    }

    query += " ORDER BY created_at DESC;";

    const orders = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    return orders;
  }

  async updateStatus(orderId, newStatus) {
    const query = `
      UPDATE orders 
      SET status = :status, updated_at = CURRENT_TIMESTAMP
      WHERE id = :orderId
      RETURNING *;
    `;

    const [result] = await sequelize.query(query, {
      replacements: { orderId, status: newStatus },
      type: sequelize.QueryTypes.UPDATE,
    });

    return result[0] || null;
  }

  async update(orderId, updateData) {
    const fields = [];
    const replacements = { orderId };

    if (updateData.customer_name) {
      fields.push("customer_name = :customer_name");
      replacements.customer_name = updateData.customer_name;
    }

    if (updateData.product_name) {
      fields.push("product_name = :product_name");
      replacements.product_name = updateData.product_name;
    }

    if (updateData.quantity) {
      fields.push("quantity = :quantity");
      replacements.quantity = updateData.quantity;
    }

    if (updateData.price) {
      fields.push("price = :price");
      replacements.price = updateData.price;
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");

    const query = `
      UPDATE orders 
      SET ${fields.join(", ")}
      WHERE id = :orderId
      RETURNING *;
    `;

    const [result] = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.UPDATE,
    });

    return result[0] || null;
  }

  async delete(orderId) {
    const query = `
      DELETE FROM orders WHERE id = :orderId RETURNING *;
    `;

    const [result] = await sequelize.query(query, {
      replacements: { orderId },
      type: sequelize.QueryTypes.DELETE,
    });

    return result[0] || null;
  }

  async getStatsByStatus() {
    const query = `
      SELECT 
        status,
        COUNT(*) as count,
        SUM(price * quantity) as total_revenue,
        AVG(price * quantity) as avg_order_value
      FROM orders
      GROUP BY status;
    `;

    const stats = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
    });

    return stats;
  }

  async getTotalRevenue() {
    const query = `
      SELECT 
        COUNT(*) as total_orders,
        SUM(price * quantity) as total_revenue,
        AVG(price * quantity) as avg_order_value
      FROM orders;
    `;

    const [result] = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
    });

    return result;
  }

  async getOrdersByDateRange(startDate, endDate) {
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total_orders,
        SUM(price * quantity) as revenue,
        AVG(price * quantity) as avg_order_value
      FROM orders
      WHERE created_at BETWEEN :startDate AND :endDate
      GROUP BY DATE(created_at)
      ORDER BY date DESC;
    `;

    const orders = await sequelize.query(query, {
      replacements: { startDate, endDate },
      type: sequelize.QueryTypes.SELECT,
    });

    return orders;
  }
}
export default new OrderRepository();