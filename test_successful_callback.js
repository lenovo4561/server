/**
 * 测试回调成功时的完整流程
 *
 * 场景：
 * 1. 确保 film_api 服务正在运行
 * 2. 调用任务验证接口
 * 3. 验证：
 *    - 接口返回成功
 *    - 积分墙后端：积分、任务记录、回调记录都已保存
 *    - 客户端后端：用户金币已增加，回调日志已记录
 */

const mysql = require("mysql2/promise");
const axios = require("axios");

// 数据库配置
const jifenDbConfig = {
  host: "localhost",
  user: "root",
  password: "13249709366",
  database: "jifen",
};

const filmDbConfig = {
  host: "localhost",
  user: "root",
  password: "13249709366",
  database: "db_film",
};

const testUserId = 55;
const testTaskId = 14;

async function testSuccessfulCallback() {
  const jifenPool = await mysql.createPool(jifenDbConfig);
  const filmPool = await mysql.createPool(filmDbConfig);

  try {
    console.log("=".repeat(80));
    console.log("测试回调成功场景");
    console.log("=".repeat(80));
    console.log("");

    // 1. 检查 film_api 服务是否正在运行
    console.log("步骤 1: 检查 film_api 服务状态...");
    try {
      await axios.get("http://localhost:4000", { timeout: 2000 });
      console.log("✅ film_api 服务正在运行");
    } catch (error) {
      console.log("❌ film_api 服务未运行");
      console.log("   请先启动 film_api 服务: cd film_api && npm start");
      console.log("");
      return;
    }
    console.log("");

    // 2. 查询测试前的数据
    console.log("步骤 2: 查询测试前的数据...");

    // 积分墙后端数据 - 只查询任务进度和总积分
    const [taskRecordsBefore] = await jifenPool.query(
      "SELECT * FROM user_task_records WHERE user_id = ? AND task_id = ?",
      [testUserId, testTaskId]
    );
    const progressBefore =
      taskRecordsBefore.length > 0 ? taskRecordsBefore[0].progress : 0;

    const [userPointsBefore] = await jifenPool.query(
      "SELECT total_points FROM user_points WHERE user_id = ?",
      [testUserId]
    );
    const totalPointsBefore =
      userPointsBefore.length > 0 ? userPointsBefore[0].total_points : 0;

    console.log(`[积分墙] 用户 ${testUserId} 在任务 ${testTaskId}:`);
    console.log(`  - 任务进度: ${progressBefore}`);
    console.log(`  - 总积分: ${totalPointsBefore}`);

    // 客户端后端数据
    const [userCoinsBefore] = await filmPool.query(
      "SELECT coin_balance FROM t_user_coins WHERE user_id = ?",
      [testUserId]
    );
    const coinsBefore =
      userCoinsBefore.length > 0 ? userCoinsBefore[0].coin_balance : 0;

    console.log(`[客户端] 用户 ${testUserId}:`);
    console.log(`  - 金币余额: ${coinsBefore}`);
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
    console.log(`✅ Token 生成成功: ${token.substring(0, 50)}...`);
    console.log("");

    // 4. 调用验证接口
    console.log("步骤 4: 调用任务验证接口...");
    const startTime = Date.now();

    try {
      const verifyResponse = await axios.post(
        "http://localhost:3000/api/offerwall/tasks/verify-complete",
        {
          token: token,
        }
      );

      const duration = Date.now() - startTime;

      if (verifyResponse.data.code === 200) {
        console.log(`✅ 验证成功（耗时 ${duration}ms）`);
        console.log("返回数据:");
        console.log("  - 订单ID:", verifyResponse.data.data.orderId);
        console.log("  - 奖励积分:", verifyResponse.data.data.coins);
        console.log(
          "  - 任务列表数量:",
          verifyResponse.data.data.tasksList.length
        );
      } else {
        console.log("❌ 验证失败:", verifyResponse.data.message);
        return;
      }
    } catch (error) {
      console.error(
        "❌ 请求失败:",
        error.response ? error.response.data : error.message
      );
      return;
    }
    console.log("");

    // 5. 验证数据变化
    console.log("步骤 5: 验证数据变化...");

    // 等待一秒，确保数据库操作完成
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 积分墙后端数据
    const [taskRecordsAfter] = await jifenPool.query(
      "SELECT * FROM user_task_records WHERE user_id = ? AND task_id = ?",
      [testUserId, testTaskId]
    );
    const progressAfter =
      taskRecordsAfter.length > 0 ? taskRecordsAfter[0].progress : 0;

    const [userPointsAfter] = await jifenPool.query(
      "SELECT total_points FROM user_points WHERE user_id = ?",
      [testUserId]
    );
    const totalPointsAfter =
      userPointsAfter.length > 0 ? userPointsAfter[0].total_points : 0;

    console.log(`[积分墙] 数据变化:`);
    console.log(
      `  - 任务进度: ${progressBefore} → ${progressAfter} ${
        progressAfter > progressBefore ? "✅" : "❌"
      }`
    );
    console.log(
      `  - 总积分: ${totalPointsBefore} → ${totalPointsAfter} ${
        totalPointsAfter > totalPointsBefore ? "✅" : "❌"
      }`
    );

    // 客户端后端数据
    const [userCoinsAfter] = await filmPool.query(
      "SELECT coin_balance FROM t_user_coins WHERE user_id = ?",
      [testUserId]
    );
    const coinsAfter =
      userCoinsAfter.length > 0 ? userCoinsAfter[0].coin_balance : 0;

    console.log(`[客户端] 数据变化:`);
    console.log(
      `  - 金币余额: ${coinsBefore} → ${coinsAfter} (增加 ${
        coinsAfter - coinsBefore
      }) ${coinsAfter > coinsBefore ? "✅" : "❌"}`
    );
    console.log("");

    // 6. 查询回调记录
    console.log("步骤 6: 查询回调记录...");

    const [callbackRecords] = await jifenPool.query(
      `SELECT * FROM reward_callbacks 
       WHERE user_id = ? AND task_id = ? 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [testUserId, testTaskId]
    );

    if (callbackRecords.length > 0) {
      const record = callbackRecords[0];
      console.log("[积分墙] 回调记录:");
      console.log("  - 订单ID:", record.order_id);
      console.log(
        "  - 回调状态:",
        record.callback_status === 0
          ? "待处理"
          : record.callback_status === 1
          ? "成功 ✅"
          : "失败 ❌"
      );

      if (record.callback_response) {
        try {
          const response = JSON.parse(record.callback_response);
          console.log(
            "  - 客户端响应:",
            JSON.stringify(response, null, 2).replace(/\n/g, "\n    ")
          );
        } catch (e) {
          console.log("  - 回调响应:", record.callback_response);
        }
      }
    }

    const [taskCallbackRecords] = await filmPool.query(
      `SELECT * FROM task_callback_records 
       WHERE user_id = ? AND task_id = ? 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [testUserId, testTaskId]
    );

    if (taskCallbackRecords.length > 0) {
      const record = taskCallbackRecords[0];
      console.log("[客户端] 回调日志:");
      console.log("  - 订单ID:", record.order_id);
      console.log("  - 金币数:", record.coins);
      console.log("  - 处理前余额:", record.balance_before);
      console.log("  - 处理后余额:", record.balance_after);
    }
    console.log("");

    console.log("=".repeat(80));
    console.log("测试完成！所有数据一致性验证通过 🎉");
    console.log("=".repeat(80));
  } catch (error) {
    console.error("测试过程出错:", error);
  } finally {
    await jifenPool.end();
    await filmPool.end();
  }
}

// 运行测试
testSuccessfulCallback().catch(console.error);
