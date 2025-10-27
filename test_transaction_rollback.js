/**
 * 测试回调失败时事务回滚功能
 *
 * 场景：
 * 1. 停止 film_api 服务（模拟回调失败）
 * 2. 调用任务验证接口
 * 3. 验证：
 *    - 接口返回错误（回调失败）
 *    - 数据库没有增加积分记录（事务已回滚）
 *    - reward_callbacks 表记录了失败状态
 */

const mysql = require("mysql2/promise");
const axios = require("axios");

// 数据库配置
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "13249709366",
  database: "jifen",
};

const testUserId = 55;
const testTaskId = 14;

async function testTransactionRollback() {
  const pool = await mysql.createPool(dbConfig);

  try {
    console.log("=".repeat(80));
    console.log("测试事务回滚功能（回调失败场景）");
    console.log("=".repeat(80));
    console.log("");

    // 1. 检查 film_api 服务是否已停止
    console.log("步骤 1: 检查 film_api 服务状态...");
    let filmApiRunning = false;
    try {
      const response = await axios.get(
        "http://localhost:4000/api/task/callback",
        {
          timeout: 2000,
        }
      );
      filmApiRunning = true;
      console.log("⚠️  film_api 服务正在运行");
      console.log("⚠️  请先停止 film_api 服务来模拟回调失败场景");
      console.log("   停止方法: 在 film_api 项目的终端按 Ctrl+C");
      console.log("");
      return;
    } catch (error) {
      console.log("✅ film_api 服务已停止（回调将失败）");
    }
    console.log("");

    // 2. 查询测试前的积分余额
    console.log("步骤 2: 查询测试前的数据...");

    const [taskRecordsBefore] = await pool.query(
      "SELECT * FROM user_task_records WHERE user_id = ? AND task_id = ?",
      [testUserId, testTaskId]
    );
    const progressBefore =
      taskRecordsBefore.length > 0 ? taskRecordsBefore[0].progress : 0;

    const [userPointsBefore] = await pool.query(
      "SELECT total_points FROM user_points WHERE user_id = ?",
      [testUserId]
    );
    const totalPointsBefore =
      userPointsBefore.length > 0 ? userPointsBefore[0].total_points : 0;

    console.log(`用户 ${testUserId} 任务 ${testTaskId}:`);
    console.log(`  - 任务进度: ${progressBefore}`);
    console.log(`  - 总积分: ${totalPointsBefore}`);
    console.log("");

    // 3. 生成 token
    console.log("步骤 3: 生成任务 token...");
    const tokenResponse = await axios.post(
      "http://localhost:3000/api/offerwall/tasks/generate-token",
      {
        userId: testUserId.toString(),
        appId: "1",
        taskId: testTaskId.toString(),
      }
    );

    if (tokenResponse.data.code !== 200) {
      console.error("❌ 生成 token 失败:", tokenResponse.data.message);
      return;
    }

    const token = tokenResponse.data.data.token;
    console.log(`✅ Token 生成成功: ${token}`);
    console.log("");

    // 4. 调用验证接口（此时应该失败并回滚）
    console.log("步骤 4: 调用任务验证接口（预期失败）...");
    try {
      const verifyResponse = await axios.post(
        "http://localhost:3000/api/offerwall/tasks/verify-complete",
        {
          token: token,
        }
      );

      console.log("❌ 意外：验证接口返回成功（不应该）");
      console.log("响应:", verifyResponse.data);
    } catch (error) {
      if (error.response) {
        console.log("✅ 验证接口返回失败（符合预期）");
        console.log("状态码:", error.response.status);
        console.log("错误信息:", error.response.data.message);
      } else {
        console.error("❌ 请求失败:", error.message);
      }
    }
    console.log("");

    // 5. 验证数据是否已回滚
    console.log("步骤 5: 验证事务是否已回滚...");

    // 等待一秒，确保数据库操作完成
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const [taskRecordsAfter] = await pool.query(
      "SELECT * FROM user_task_records WHERE user_id = ? AND task_id = ?",
      [testUserId, testTaskId]
    );
    const progressAfter =
      taskRecordsAfter.length > 0 ? taskRecordsAfter[0].progress : 0;

    const [userPointsAfter] = await pool.query(
      "SELECT total_points FROM user_points WHERE user_id = ?",
      [testUserId]
    );
    const totalPointsAfter =
      userPointsAfter.length > 0 ? userPointsAfter[0].total_points : 0;

    if (progressAfter === progressBefore) {
      console.log("✅ 任务进度未变化（事务已回滚）");
      console.log(`   测试前: ${progressBefore}，测试后: ${progressAfter}`);
    } else {
      console.log("❌ 任务进度发生变化（事务未回滚！）");
      console.log(`   测试前: ${progressBefore}，测试后: ${progressAfter}`);
    }

    if (totalPointsAfter === totalPointsBefore) {
      console.log("✅ 总积分未变化（事务已回滚）");
      console.log(
        `   测试前: ${totalPointsBefore}，测试后: ${totalPointsAfter}`
      );
    } else {
      console.log("❌ 总积分发生变化（事务未回滚！）");
      console.log(
        `   测试前: ${totalPointsBefore}，测试后: ${totalPointsAfter}`
      );
    }
    console.log("");

    // 6. 查询回调记录
    console.log("步骤 6: 查询回调记录...");
    const [callbackRecords] = await pool.query(
      `SELECT * FROM reward_callbacks 
       WHERE user_id = ? AND task_id = ? 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [testUserId, testTaskId]
    );

    if (callbackRecords.length > 0) {
      const record = callbackRecords[0];
      console.log("✅ 找到回调记录:");
      console.log("   订单ID:", record.order_id);
      console.log(
        "   回调状态:",
        record.callback_status === 0
          ? "待处理"
          : record.callback_status === 1
          ? "成功"
          : "失败"
      );

      if (record.callback_response) {
        try {
          const response = JSON.parse(record.callback_response);
          console.log("   错误信息:", response.error || "无");
        } catch (e) {
          console.log("   回调响应:", record.callback_response);
        }
      }
    } else {
      console.log("⚠️  未找到回调记录");
    }
    console.log("");

    console.log("=".repeat(80));
    console.log("测试完成！");
    console.log("=".repeat(80));
    console.log("");
    console.log("总结:");
    console.log("- 回调失败时，接口应返回错误");
    console.log("- 数据库操作应被回滚（积分、进度不变）");
    console.log("- 回调记录表中应记录失败状态");
    console.log("");
  } catch (error) {
    console.error("测试过程出错:", error);
  } finally {
    await pool.end();
  }
}

// 运行测试
testTransactionRollback().catch(console.error);
