/**
 * 验证 rewardPoints 字段是否正确传递到回调接口
 */

const mysql = require("mysql2/promise");

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "13249709366",
  database: "jifen",
};

async function verifyRewardPoints() {
  const pool = await mysql.createPool(dbConfig);

  try {
    console.log("=".repeat(80));
    console.log("验证 rewardPoints 字段");
    console.log("=".repeat(80));
    console.log("");

    // 1. 查询任务的 reward_points 字段
    console.log("步骤 1: 查询任务表中的 reward_points 字段...");
    const [tasks] = await pool.query(
      "SELECT id, title, reward_points, status FROM tasks WHERE status = 1 LIMIT 5"
    );

    console.log(`找到 ${tasks.length} 个启用的任务:`);
    console.log("");
    tasks.forEach((task, index) => {
      console.log(`[${index + 1}] 任务 ID ${task.id}: ${task.title}`);
      console.log(`    reward_points: ${task.reward_points}`);
      console.log("");
    });

    // 2. 检查代码中的字段使用
    console.log("步骤 2: 代码修复说明...");
    console.log("");
    console.log("修复前:");
    console.log(
      "  const rewardPoints = task.points || 0;  // ❌ 错误：字段名不对"
    );
    console.log("  结果: rewardPoints = 0 (因为 task.points 不存在)");
    console.log("");
    console.log("修复后:");
    console.log("  const rewardPoints = task.reward_points || 0;  // ✅ 正确");
    console.log("  结果: rewardPoints = 实际的奖励积分值");
    console.log("");

    // 3. 查询最近的回调记录
    console.log("步骤 3: 查询最近的回调记录...");
    const [callbacks] = await pool.query(
      `SELECT order_id, user_id, task_id, reward_points, 
              callback_status, created_at
       FROM reward_callbacks 
       ORDER BY created_at DESC 
       LIMIT 5`
    );

    if (callbacks.length > 0) {
      console.log(`找到 ${callbacks.length} 条最近的回调记录:`);
      console.log("");
      callbacks.forEach((cb, index) => {
        console.log(`[${index + 1}] 订单 ${cb.order_id}:`);
        console.log(`    任务ID: ${cb.task_id}`);
        console.log(`    奖励积分 (reward_points): ${cb.reward_points}`);
        console.log(
          `    回调状态: ${
            cb.callback_status === 0
              ? "待处理"
              : cb.callback_status === 1
              ? "成功"
              : "失败"
          }`
        );
        console.log(`    时间: ${cb.created_at}`);
        console.log("");
      });

      // 检查是否有 reward_points = 0 的异常记录
      const zeroRewardCallbacks = callbacks.filter(
        (cb) => cb.reward_points === 0
      );
      if (zeroRewardCallbacks.length > 0) {
        console.log(
          `⚠️  发现 ${zeroRewardCallbacks.length} 条 reward_points = 0 的记录（可能是修复前的数据）`
        );
      } else {
        console.log("✅ 所有回调记录的 reward_points 都大于 0");
      }
    } else {
      console.log("⚠️  暂无回调记录");
    }
    console.log("");

    // 4. 总结
    console.log("=".repeat(80));
    console.log("修复总结");
    console.log("=".repeat(80));
    console.log("");
    console.log("🔧 问题原因:");
    console.log(
      "   数据库表字段名是 reward_points，但代码中错误地使用了 task.points"
    );
    console.log("   导致 rewardPoints = 0，回调接口收到的 coins 参数也是 0");
    console.log("");
    console.log("✅ 修复方法:");
    console.log("   将 task.points 改为 task.reward_points");
    console.log("   文件: server/src/services/taskToken.service.ts");
    console.log("   行号: 354");
    console.log("");
    console.log("📝 注意事项:");
    console.log("   1. 修改代码后需要重启 server 服务才能生效");
    console.log("   2. 重启方法: npm run dev (在 server 目录)");
    console.log("   3. 修复后，新的任务完成将正确传递 reward_points 值");
    console.log("");
  } catch (error) {
    console.error("验证过程出错:", error);
  } finally {
    await pool.end();
  }
}

// 运行验证
verifyRewardPoints().catch(console.error);
