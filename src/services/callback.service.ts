import mysql from "mysql2/promise";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// 创建MySQL连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * 回调通知服务
 * 用于向客户端发送任务完成奖励通知
 */
class CallbackService {
  /**
   * 发送回调通知给客户端
   */
  async sendCallback(orderId: string): Promise<boolean> {
    const connection = await pool.getConnection();

    try {
      // 1. 获取回调记录
      const [rows]: any = await connection.query(
        `SELECT * FROM reward_callbacks WHERE order_id = ? AND callback_status = 0`,
        [orderId]
      );

      if (rows.length === 0) {
        console.log(`[Callback] 未找到待通知的订单: ${orderId}`);
        return false;
      }

      const callback = rows[0];

      // 2. 检查重试次数
      if (callback.retry_count >= callback.max_retry) {
        console.log(
          `[Callback] 订单 ${orderId} 已达到最大重试次数: ${callback.retry_count}`
        );
        // 标记为失败
        await connection.query(
          `UPDATE reward_callbacks 
           SET callback_status = 2, 
               error_message = '达到最大重试次数',
               updated_at = NOW()
           WHERE order_id = ?`,
          [orderId]
        );
        return false;
      }

      // 3. 构造回调参数
      const callbackParams = {
        orderId: callback.order_id,
        userId: callback.user_id,
        taskId: callback.task_id,
        rewardPoints: callback.reward_points,
        timestamp: Date.now(),
      };

      console.log(`[Callback] 发送回调通知:`, callbackParams);

      // 4. 如果有回调URL，发送HTTP请求
      if (callback.callback_url) {
        try {
          const response = await axios.post(
            callback.callback_url,
            callbackParams,
            {
              timeout: 5000, // 5秒超时
              headers: {
                "Content-Type": "application/json",
              },
            }
          );

          console.log(`[Callback] 回调成功:`, response.data);

          // 更新为成功状态
          await connection.query(
            `UPDATE reward_callbacks 
             SET callback_status = 1,
                 last_callback_time = NOW(),
                 callback_response = ?,
                 updated_at = NOW()
             WHERE order_id = ?`,
            [JSON.stringify(response.data), orderId]
          );

          return true;
        } catch (error: any) {
          console.error(`[Callback] 回调失败:`, error.message);

          // 更新重试次数和错误信息
          await connection.query(
            `UPDATE reward_callbacks 
             SET retry_count = retry_count + 1,
                 last_callback_time = NOW(),
                 error_message = ?,
                 updated_at = NOW()
             WHERE order_id = ?`,
            [error.message, orderId]
          );

          return false;
        }
      } else {
        // 如果没有回调URL，直接标记为成功（客户端自行处理）
        console.log(
          `[Callback] 无回调URL，订单 ${orderId} 标记为成功（客户端自行处理）`
        );

        await connection.query(
          `UPDATE reward_callbacks 
           SET callback_status = 1,
               last_callback_time = NOW(),
               callback_response = '客户端自行处理',
               updated_at = NOW()
           WHERE order_id = ?`,
          [orderId]
        );

        return true;
      }
    } catch (error) {
      console.error(`[Callback] 处理回调通知失败:`, error);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 批量重试失败的回调
   */
  async retryFailedCallbacks(): Promise<void> {
    const connection = await pool.getConnection();

    try {
      // 查询待重试的回调（状态为0且未达到最大重试次数）
      const [rows]: any = await connection.query(
        `SELECT order_id FROM reward_callbacks 
         WHERE callback_status = 0 
         AND retry_count < max_retry 
         AND (last_callback_time IS NULL OR last_callback_time < DATE_SUB(NOW(), INTERVAL 5 MINUTE))
         LIMIT 100`
      );

      console.log(`[Callback] 找到 ${rows.length} 个待重试的回调`);

      // 逐个重试
      for (const row of rows) {
        await this.sendCallback(row.order_id);
        // 避免过快请求，休眠100ms
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    } catch (error) {
      console.error(`[Callback] 批量重试失败:`, error);
    } finally {
      connection.release();
    }
  }

  /**
   * 获取回调记录
   */
  async getCallbackRecord(orderId: string): Promise<any> {
    const connection = await pool.getConnection();

    try {
      const [rows]: any = await connection.query(
        `SELECT * FROM reward_callbacks WHERE order_id = ?`,
        [orderId]
      );

      return rows[0] || null;
    } catch (error) {
      console.error(`[Callback] 查询回调记录失败:`, error);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 获取用户的回调记录列表
   */
  async getUserCallbacks(
    userId: number,
    page: number = 1,
    limit: number = 10
  ): Promise<any> {
    const connection = await pool.getConnection();

    try {
      const offset = (page - 1) * limit;

      const [rows]: any = await connection.query(
        `SELECT * FROM reward_callbacks 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [userId, limit, offset]
      );

      const [countRows]: any = await connection.query(
        `SELECT COUNT(*) as total FROM reward_callbacks WHERE user_id = ?`,
        [userId]
      );

      return {
        data: rows,
        total: countRows[0].total,
        page,
        limit,
      };
    } catch (error) {
      console.error(`[Callback] 查询用户回调记录失败:`, error);
      throw error;
    } finally {
      connection.release();
    }
  }
}

export default new CallbackService();
