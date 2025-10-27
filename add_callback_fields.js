// 给 reward_callbacks 表添加新字段
const mysql = require("mysql2/promise");

async function addCallbackFields() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("开始添加字段...");

    // 添加任务总次数
    try {
      await connection.query(`
        ALTER TABLE reward_callbacks 
        ADD COLUMN task_total_count INT NOT NULL DEFAULT 0 COMMENT '任务总次数' AFTER reward_points
      `);
      console.log("✅ task_total_count 字段添加成功");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  task_total_count 字段已存在");
      } else {
        throw e;
      }
    }

    // 添加任务已完成次数
    try {
      await connection.query(`
        ALTER TABLE reward_callbacks 
        ADD COLUMN task_completed_count INT NOT NULL DEFAULT 0 COMMENT '任务已完成次数' AFTER task_total_count
      `);
      console.log("✅ task_completed_count 字段添加成功");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  task_completed_count 字段已存在");
      } else {
        throw e;
      }
    }

    // 添加回调时间戳
    try {
      await connection.query(`
        ALTER TABLE reward_callbacks 
        ADD COLUMN callback_timestamp BIGINT NOT NULL DEFAULT 0 COMMENT '回调时间戳(毫秒)' AFTER task_completed_count
      `);
      console.log("✅ callback_timestamp 字段添加成功");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  callback_timestamp 字段已存在");
      } else {
        throw e;
      }
    }

    // 添加时区
    try {
      await connection.query(`
        ALTER TABLE reward_callbacks 
        ADD COLUMN timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '时区' AFTER callback_timestamp
      `);
      console.log("✅ timezone 字段添加成功");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("⚠️  timezone 字段已存在");
      } else {
        throw e;
      }
    }

    // 查看最终表结构
    const [structure] = await connection.query("DESCRIBE reward_callbacks");
    console.log("\n✅ 最终表结构：");
    console.table(structure);
  } catch (error) {
    console.error("❌ 操作失败:", error.message);
  } finally {
    await connection.end();
  }
}

addCallbackFields();
