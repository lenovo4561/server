const mysql = require("mysql2/promise");

async function addFields() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("连接数据库成功");

    // 添加 target_count 字段
    try {
      await connection.execute(`
        ALTER TABLE tasks 
        ADD COLUMN target_count int NOT NULL DEFAULT 1 COMMENT '最大目标次数' 
        AFTER reward_points
      `);
      console.log("✅ 成功添加 target_count 字段");
    } catch (error) {
      if (error.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  target_count 字段已存在，跳过");
      } else {
        throw error;
      }
    }

    // 添加 progress 字段
    try {
      await connection.execute(`
        ALTER TABLE tasks 
        ADD COLUMN progress int NOT NULL DEFAULT 0 COMMENT '任务当前进度' 
        AFTER target_count
      `);
      console.log("✅ 成功添加 progress 字段");
    } catch (error) {
      if (error.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  progress 字段已存在，跳过");
      } else {
        throw error;
      }
    }

    console.log("\n✅ 所有字段添加完成！");
  } catch (error) {
    console.error("❌ 错误:", error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

addFields();
