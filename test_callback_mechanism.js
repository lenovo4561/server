// 测试回调机制
const mysql = require("mysql2/promise");

async function testCallbackMechanism() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("=== 测试回调机制 ===\n");

    // 1. 查询 reward_callbacks 表的所有记录
    console.log("1️⃣  查询所有回调记录：");
    const [callbacks] = await connection.query(
      "SELECT * FROM reward_callbacks ORDER BY created_at DESC LIMIT 5"
    );

    if (callbacks.length === 0) {
      console.log("   暂无回调记录\n");
    } else {
      console.table(callbacks);
    }

    // 2. 统计各状态的回调数量
    console.log("\n2️⃣  回调状态统计：");
    const [stats] = await connection.query(`
      SELECT 
        callback_status,
        CASE 
          WHEN callback_status = 0 THEN '待通知'
          WHEN callback_status = 1 THEN '成功'
          WHEN callback_status = 2 THEN '失败'
        END as status_name,
        COUNT(*) as count
      FROM reward_callbacks
      GROUP BY callback_status
    `);
    console.table(stats);

    // 3. 查询某个用户的回调记录（假设userId=55）
    console.log("\n3️⃣  用户55的回调记录：");
    const [userCallbacks] = await connection.query(
      `SELECT order_id, task_id, reward_points, callback_status, created_at 
       FROM reward_callbacks 
       WHERE user_id = 55 
       ORDER BY created_at DESC 
       LIMIT 5`
    );

    if (userCallbacks.length === 0) {
      console.log("   用户55暂无回调记录\n");
    } else {
      console.table(userCallbacks);
    }

    // 4. 验证表结构
    console.log("\n4️⃣  验证表结构：");
    const [structure] = await connection.query("DESCRIBE reward_callbacks");
    console.log("   字段列表：");
    structure.forEach((field) => {
      console.log(
        `   - ${field.Field} (${field.Type}) ${
          field.Key ? "[" + field.Key + "]" : ""
        }`
      );
    });

    console.log("\n✅ 测试完成！");
    console.log("\n📋 表说明：");
    console.log("   - order_id: 订单ID（唯一标识本次奖励）");
    console.log("   - user_id: 用户ID（来自客户端请求）");
    console.log("   - task_id: 任务ID");
    console.log("   - reward_points: 奖励积分");
    console.log("   - callback_status: 0-待通知 1-成功 2-失败");
  } catch (error) {
    console.error("❌ 测试失败:", error.message);
  } finally {
    await connection.end();
  }
}

testCallbackMechanism();
