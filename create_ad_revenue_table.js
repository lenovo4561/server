const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config();

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
};

async function createAdRevenueTable() {
  let connection;

  try {
    console.log("🔗 正在连接数据库...");
    connection = await mysql.createConnection(dbConfig);
    console.log("✅ 数据库连接成功");

    // 创建表
    console.log("📦 正在创建 ad_revenue 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`ad_revenue\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        \`date\` date NOT NULL COMMENT '统计日期',
        \`site_name\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '站点名称',
        \`country_code\` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '国家代码',
        \`country_name\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '国家名称',
        \`ad_unit_id_1\` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元ID 1',
        \`ad_unit_id_2\` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元ID 2',
        \`ad_unit_name_1\` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元名称 1',
        \`ad_unit_name_2\` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元名称 2',
        \`task_id\` int unsigned DEFAULT NULL COMMENT '关联任务ID',
        \`scene_id\` int unsigned DEFAULT NULL COMMENT '关联场景ID',
        \`impressions\` int unsigned NOT NULL DEFAULT '0' COMMENT '展示量',
        \`clicks\` int unsigned NOT NULL DEFAULT '0' COMMENT '点击量',
        \`requests\` int unsigned NOT NULL DEFAULT '0' COMMENT '请求量',
        \`match_rate\` decimal(10, 4) NOT NULL DEFAULT '0.0000' COMMENT '匹配率',
        \`ctr\` decimal(10, 4) NOT NULL DEFAULT '0.0000' COMMENT '点击率',
        \`revenue\` decimal(10, 2) NOT NULL DEFAULT '0.00' COMMENT '收益(美元)',
        \`ecpm\` decimal(10, 2) NOT NULL DEFAULT '0.00' COMMENT 'eCPM',
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        \`updated_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        PRIMARY KEY (\`id\`),
        KEY \`idx_date\` (\`date\`),
        KEY \`idx_country_code\` (\`country_code\`),
        KEY \`idx_task_id\` (\`task_id\`),
        KEY \`idx_scene_id\` (\`scene_id\`),
        KEY \`idx_ad_unit_id_1\` (\`ad_unit_id_1\`),
        KEY \`idx_ad_unit_id_2\` (\`ad_unit_id_2\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告收益数据表'
    `);

    console.log("✅ ad_revenue 表创建成功");

    // 检查表结构
    const [rows] = await connection.query("DESCRIBE ad_revenue");
    console.log("\n📋 表结构:");
    rows.forEach((row) => {
      console.log(
        `  ${row.Field} (${row.Type}) ${
          row.Null === "NO" ? "NOT NULL" : "NULL"
        } ${row.Key ? `[${row.Key}]` : ""}`
      );
    });

    console.log("\n🎉 表创建完成！");
  } catch (error) {
    console.error("\n❌ 创建失败:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 执行创建
createAdRevenueTable();
