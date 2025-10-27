const mysql = require("mysql2/promise");
require("dotenv").config();

async function addCountryField() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "jifen",
    port: Number(process.env.DB_PORT) || 3306,
  });

  try {
    console.log("检查字段是否已存在...");

    // 检查字段是否已存在
    const [columns] = await connection.query(
      `
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME = 'analytics_page_views' 
      AND COLUMN_NAME IN ('country', 'country_code')
    `,
      [process.env.DB_NAME || "jifen"]
    );

    if (columns.length > 0) {
      console.log("字段已存在，跳过添加");
      return;
    }

    console.log("添加国家字段...");

    await connection.query(`
      ALTER TABLE analytics_page_views 
      ADD COLUMN country VARCHAR(100) DEFAULT NULL COMMENT '国家' AFTER ip_address,
      ADD COLUMN country_code VARCHAR(10) DEFAULT NULL COMMENT '国家代码(ISO 3166-1 alpha-2)' AFTER country
    `);

    console.log("✅ 字段添加成功");

    console.log("添加索引...");

    await connection.query(`
      ALTER TABLE analytics_page_views 
      ADD INDEX idx_country (country),
      ADD INDEX idx_country_code (country_code)
    `);

    console.log("✅ 索引添加成功");
    console.log("✅ 数据库更新完成");
  } catch (error) {
    console.error("❌ 执行失败:", error.message);
  } finally {
    await connection.end();
  }
}

addCountryField();
