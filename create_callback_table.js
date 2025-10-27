// 创建回调通知表
const mysql = require("mysql2/promise");

async function createCallbackTable() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("开始创建 reward_callbacks 表...");

    const sql = `
      CREATE TABLE IF NOT EXISTS reward_callbacks (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
        order_id VARCHAR(50) NOT NULL COMMENT '订单ID（唯一标识）',
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        task_id INT UNSIGNED NOT NULL COMMENT '任务ID',
        reward_points INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
        callback_url VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
        callback_status TINYINT NOT NULL DEFAULT 0 COMMENT '回调状态：0-待通知 1-成功 2-失败',
        retry_count INT NOT NULL DEFAULT 0 COMMENT '重试次数',
        max_retry INT NOT NULL DEFAULT 3 COMMENT '最大重试次数',
        last_callback_time DATETIME DEFAULT NULL COMMENT '最后一次回调时间',
        callback_response TEXT COMMENT '回调响应内容',
        error_message TEXT COMMENT '错误信息',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_order_id (order_id),
        INDEX idx_user_id (user_id),
        INDEX idx_task_id (task_id),
        INDEX idx_callback_status (callback_status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='奖励回调通知表'
    `;

    await connection.query(sql);
    console.log("✅ reward_callbacks 表创建成功！");

    // 查询表结构
    const [rows] = await connection.query("DESCRIBE reward_callbacks");
    console.log("\n表结构：");
    console.table(rows);
  } catch (error) {
    console.error("❌ 创建表失败:", error.message);
  } finally {
    await connection.end();
  }
}

createCallbackTable();
