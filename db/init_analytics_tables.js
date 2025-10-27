/**
 * 初始化数据分析表结构
 */
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

async function initAnalyticsTables() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "jifen",
    port: Number(process.env.DB_PORT) || 3306,
    multipleStatements: true,
  });

  try {
    console.log("🔗 连接数据库...");

    // 读取SQL文件
    const sqlFile = path.join(__dirname, "create_analytics_tables.sql");
    const sql = fs.readFileSync(sqlFile, "utf8");

    console.log("📝 执行SQL脚本...");
    await connection.query(sql);

    console.log("✅ 数据分析表创建成功！");
    console.log("");
    console.log("已创建的表:");
    console.log("  - analytics_page_views (页面浏览记录)");
    console.log("  - analytics_events (用户行为事件)");
    console.log("  - analytics_image_exposures (图片曝光记录)");
    console.log("  - analytics_clicks (点击行为记录)");
    console.log("  - analytics_sessions (会话汇总)");
    console.log("");
  } catch (error) {
    console.error("❌ 创建表失败:", error);
    throw error;
  } finally {
    await connection.end();
  }
}

// 执行初始化
if (require.main === module) {
  initAnalyticsTables()
    .then(() => {
      console.log("🎉 初始化完成！");
      process.exit(0);
    })
    .catch((error) => {
      console.error("初始化失败:", error);
      process.exit(1);
    });
}

module.exports = initAnalyticsTables;
