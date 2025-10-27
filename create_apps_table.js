// 创建 apps 表并插入测试数据
const mysql = require("mysql2/promise");

async function createAppsTable() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("开始创建 apps 表...");

    // 创建表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS apps (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
        app_key VARCHAR(50) NOT NULL UNIQUE COMMENT '应用标识（channel）',
        app_secret VARCHAR(100) NOT NULL COMMENT '应用密钥',
        app_name VARCHAR(100) NOT NULL COMMENT '应用名称',
        callback_url VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
        status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_app_key (app_key),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用配置表'
    `);

    console.log("✅ apps 表创建成功！");

    // 插入测试数据
    await connection.query(
      `
      INSERT INTO apps (app_key, app_secret, app_name, callback_url, status) 
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        app_secret = VALUES(app_secret),
        app_name = VALUES(app_name),
        callback_url = VALUES(callback_url),
        updated_at = NOW()
    `,
      [
        "CS001",
        "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512",
        "测试产品",
        "http://localhost:8080/api/client/reward-callback",
        1,
      ]
    );

    console.log("✅ 测试应用数据插入成功！");

    // 查询表结构
    const [structure] = await connection.query("DESCRIBE apps");
    console.log("\n表结构：");
    console.table(structure);

    // 查询数据
    const [rows] = await connection.query("SELECT * FROM apps");
    console.log("\n应用数据：");
    console.table(rows);
  } catch (error) {
    console.error("❌ 操作失败:", error.message);
  } finally {
    await connection.end();
  }
}

createAppsTable();
