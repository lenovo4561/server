const mysql = require("mysql2/promise");
require("dotenv").config();

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
};

async function addHourField() {
  let connection;

  try {
    console.log("🔗 连接数据库...");
    connection = await mysql.createConnection(dbConfig);
    console.log("✅ 数据库连接成功\n");

    // 检查字段是否已存在
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM ad_revenue LIKE 'hour'"
    );

    if (columns.length > 0) {
      console.log("ℹ️  hour 字段已存在，跳过添加");
    } else {
      console.log("📝 添加 hour 字段...");
      await connection.query(
        "ALTER TABLE ad_revenue ADD COLUMN hour TINYINT UNSIGNED NULL COMMENT '小时 (0-23)' AFTER ecpm"
      );
      console.log("✅ hour 字段添加成功");
    }

    // 检查索引是否已存在
    const [indexes] = await connection.query(
      "SHOW INDEX FROM ad_revenue WHERE Key_name = 'idx_hour'"
    );

    if (indexes.length > 0) {
      console.log("ℹ️  idx_hour 索引已存在，跳过添加");
    } else {
      console.log("📝 添加 hour 索引...");
      await connection.query("CREATE INDEX idx_hour ON ad_revenue(hour)");
      console.log("✅ hour 索引添加成功");
    }

    // 更新唯一索引
    console.log("\n📝 更新唯一索引...");

    // 检查旧的唯一索引是否存在
    const [oldUniqueIndex] = await connection.query(
      "SHOW INDEX FROM ad_revenue WHERE Key_name = 'unique_record'"
    );

    if (oldUniqueIndex.length > 0) {
      console.log("   删除旧的 unique_record 索引...");
      await connection.query("ALTER TABLE ad_revenue DROP INDEX unique_record");
      console.log("   ✅ 旧索引已删除");
    }

    // 检查新的唯一索引是否已存在
    const [newUniqueIndex] = await connection.query(
      "SHOW INDEX FROM ad_revenue WHERE Key_name = 'unique_record'"
    );

    if (newUniqueIndex.length === 0) {
      console.log("   创建新的 unique_record 索引（包含 hour）...");
      await connection.query(
        "ALTER TABLE ad_revenue ADD UNIQUE KEY unique_record (date, site_name, country_code, ad_unit_id_1, ad_unit_id_2, hour)"
      );
      console.log("   ✅ 新索引已创建");
    } else {
      console.log("   ℹ️  新的 unique_record 索引已存在");
    }

    console.log("\n✅ 所有数据库迁移完成！");
  } catch (error) {
    console.error("\n❌ 迁移失败:", error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addHourField().catch((error) => {
  console.error(error);
  process.exit(1);
});
