import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false
  }
);

process.on('message', async (message) => {
  if (message.type === 'generate_report') {
    const { jobId, reportType, startDate, endDate } = message.data || message;
    
    console.log(`[REPORT WORKER ${process.pid}] Generating ${reportType} report - Job: ${jobId}`);
    
    try {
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
      
      const report = await sequelize.query(query, {
        replacements: { startDate, endDate },
        type: Sequelize.QueryTypes.SELECT
      });
      
      process.send({
        success: true,
        jobId,
        reportType,
        data: report,
        generatedAt: new Date().toISOString(),
        workerPid: process.pid
      });
      
    } catch (error) {
      process.send({
        success: false,
        jobId,
        error: error.message
      });
    } finally {
      await sequelize.close();
    }
  }
});

process.on('error', (error) => {
  console.error(`[REPORT WORKER ${process.pid}] Error:`, error);
  process.exit(1);
});