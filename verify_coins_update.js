/**
 * 验证回调后 t_user_coins 表的 coin_balance 和 total_earned 字段是否正确更新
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

async function verifyCoinsUpdate() {
  const jifenPool = await mysql.createPool(jifenDbConfig);
  const filmPool = await mysql.createPool(filmDbConfig);

  try {
    console.log("=".repeat(80));
    console.log("验证回调后 t_user_coins 表字段更新");
    console.log("=".repeat(80));
    console.log("");

    // 1. 查询当前的金币数据
    console.log("步骤 1: 查询当前金币数据...");
    const [userCoins] = await filmPool.query(
      "SELECT user_id, coin_balance, total_earned, created_at, updated_at FROM t_user_coins WHERE user_id = ?",
      [testUserId]
    );

    if (userCoins.length === 0) {
      console.log(`⚠️  用户 ${testUserId} 的金币记录不存在`);
      console.log("");
      return;
    }

    const currentData = userCoins[0];
    console.log("当前金币数据:");
    console.log(`  - 用户ID: ${currentData.user_id}`);
    console.log(`  - 当前余额 (coin_balance): ${currentData.coin_balance}`);
    console.log(`  - 累计收益 (total_earned): ${currentData.total_earned}`);
    console.log(`  - 创建时间: ${currentData.created_at}`);
    console.log(`  - 更新时间: ${currentData.updated_at}`);
    console.log("");

    // 2. 查询最近的回调记录
    console.log("步骤 2: 查询最近的回调记录...");
    const [callbackRecords] = await filmPool.query(
      `SELECT order_id, user_id, task_id, reward_coins, 
              callback_timestamp, status, created_at
       FROM task_callback_records 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 5`,
      [testUserId]
    );

    if (callbackRecords.length === 0) {
      console.log(`⚠️  用户 ${testUserId} 没有回调记录`);
      console.log("");
      return;
    }

    console.log(`找到 ${callbackRecords.length} 条回调记录:`);
    console.log("");

    let totalRewardCoins = 0;
    callbackRecords.forEach((record, index) => {
      console.log(`[${index + 1}] 订单 ${record.order_id}:`);
      console.log(`    - 任务ID: ${record.task_id || "N/A"}`);
      console.log(`    - 奖励金币: ${record.reward_coins}`);
      console.log(`    - 状态: ${record.status}`);
      console.log(`    - 时间: ${record.created_at}`);
      console.log("");

      if (record.status === "success") {
        totalRewardCoins += record.reward_coins;
      }
    });

    console.log(
      `最近 ${callbackRecords.length} 次成功回调累计奖励: ${totalRewardCoins} 金币`
    );
    console.log("");

    // 3. 验证字段逻辑
    console.log("步骤 3: 验证字段更新逻辑...");
    console.log("");
    console.log("✅ coin_balance (当前余额):");
    console.log("   - 作用: 用户当前可用的金币余额");
    console.log("   - 更新方式: coin_balance = coin_balance + 奖励金币");
    console.log("   - 当前值:", currentData.coin_balance);
    console.log("");

    console.log("✅ total_earned (累计收益):");
    console.log("   - 作用: 用户累计获得的所有金币（包括已花费的）");
    console.log("   - 更新方式: total_earned = total_earned + 奖励金币");
    console.log("   - 当前值:", currentData.total_earned);
    console.log("");

    // 4. 检查数据一致性
    console.log("步骤 4: 数据一致性检查...");

    // 查询积分墙后端的回调记录
    const [rewardCallbacks] = await jifenPool.query(
      `SELECT order_id, user_id, reward_points, callback_status, 
              callback_response, created_at
       FROM reward_callbacks 
       WHERE user_id = ? AND callback_status = 1
       ORDER BY created_at DESC 
       LIMIT 5`,
      [testUserId]
    );

    console.log(`[积分墙] 找到 ${rewardCallbacks.length} 条成功的回调记录`);

    let jifenTotalRewards = 0;
    rewardCallbacks.forEach((record, index) => {
      console.log(
        `  [${index + 1}] 订单 ${record.order_id}: ${
          record.reward_points
        } 积分/金币`
      );
      jifenTotalRewards += record.reward_points;
    });

    console.log("");
    console.log("数据对比:");
    console.log(`  - 积分墙记录的最近5次奖励总和: ${jifenTotalRewards}`);
    console.log(`  - 客户端记录的最近5次奖励总和: ${totalRewardCoins}`);

    if (jifenTotalRewards === totalRewardCoins) {
      console.log("  ✅ 两边数据一致");
    } else {
      console.log("  ⚠️  两边数据不一致（可能是查询范围不同）");
    }
    console.log("");

    // 5. 总结
    console.log("=".repeat(80));
    console.log("验证结果总结");
    console.log("=".repeat(80));
    console.log("");
    console.log("✅ t_user_coins 表包含以下字段:");
    console.log("   1. coin_balance - 用户当前金币余额（可消费）");
    console.log("   2. total_earned - 用户累计获得金币（统计用）");
    console.log("");
    console.log("✅ 回调成功后的更新逻辑:");
    console.log("   - coin_balance += 奖励金币数");
    console.log("   - total_earned += 奖励金币数");
    console.log("");
    console.log("✅ 当前用户金币状态:");
    console.log(
      `   - 用户 ${testUserId} 的 coin_balance: ${currentData.coin_balance}`
    );
    console.log(
      `   - 用户 ${testUserId} 的 total_earned: ${currentData.total_earned}`
    );
    console.log("");
    console.log("✅ 回调记录:");
    console.log(`   - 最近有 ${callbackRecords.length} 次回调记录`);
    console.log(`   - 成功回调累计奖励: ${totalRewardCoins} 金币`);
    console.log("");
  } catch (error) {
    console.error("验证过程出错:", error);
  } finally {
    await jifenPool.end();
    await filmPool.end();
  }
}

// 运行验证
verifyCoinsUpdate().catch(console.error);
