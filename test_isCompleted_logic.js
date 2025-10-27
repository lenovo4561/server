/**
 * 测试 isCompleted 字段逻辑
 *
 * 验证当 userProgress >= targetCount 时，isCompleted 应该为 true
 */

const axios = require("axios");
const crypto = require("crypto");

// 配置
const SERVER_URL = "http://localhost:5001";
const CHANNEL = "test-app";
const APP_SECRET = "testsecret456";
const USER_ID = "55";

// 签名函数
function generateSign(params, appSecret) {
  const sortedKeys = Object.keys(params).sort();
  const str =
    sortedKeys.map((key) => `${key}=${params[key]}`).join("&") +
    `&app_secret=${appSecret}`;
  return crypto.createHash("md5").update(str).digest("hex");
}

async function testIsCompleted() {
  console.log("\n========== 测试 isCompleted 字段逻辑 ==========\n");

  try {
    // 调用福利中心任务列表接口
    console.log("调用 /api/offerwall/welfare/tasks 接口...");
    const timestamp = Date.now();
    const params = {
      channel: CHANNEL,
      time: timestamp,
      userId: USER_ID,
    };
    const sign = generateSign(params, APP_SECRET);

    const response = await axios.post(
      `${SERVER_URL}/api/offerwall/welfare/tasks`,
      { page: 1, limit: 100 },
      {
        params: { ...params, sign },
      }
    );

    console.log("✅ 接口调用成功!\n");
    console.log("响应数据:", JSON.stringify(response.data, null, 2));

    // 分析任务列表
    const tasks = response.data.data?.data || [];
    console.log(`\n找到 ${tasks.length} 个任务\n`);

    console.log("任务详情分析:");
    console.log("─".repeat(100));
    console.log(
      "任务ID".padEnd(8) +
        "任务标题".padEnd(30) +
        "userProgress".padEnd(15) +
        "targetCount".padEnd(15) +
        "isCompleted".padEnd(15) +
        "状态"
    );
    console.log("─".repeat(100));

    let correctCount = 0;
    let incorrectCount = 0;

    tasks.forEach((task) => {
      const userProgress = task.userProgress || 0;
      const targetCount = task.targetCount || 1;
      const isCompleted = task.isCompleted;
      const expectedCompleted = userProgress >= targetCount;

      const isCorrect = isCompleted === expectedCompleted;
      const status = isCorrect ? "✅ 正确" : "❌ 错误";

      if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      console.log(
        `${task.id}`.padEnd(8) +
          `${task.title.substring(0, 28)}`.padEnd(30) +
          `${userProgress}`.padEnd(15) +
          `${targetCount}`.padEnd(15) +
          `${isCompleted}`.padEnd(15) +
          status
      );

      if (!isCorrect) {
        console.log(
          `  ⚠️  期望 isCompleted=${expectedCompleted}，实际=${isCompleted}`
        );
      }
    });

    console.log("─".repeat(100));
    console.log(`\n统计结果:`);
    console.log(`  ✅ 正确: ${correctCount} 个`);
    console.log(`  ❌ 错误: ${incorrectCount} 个`);
    console.log(
      `  📊 准确率: ${((correctCount / tasks.length) * 100).toFixed(2)}%`
    );

    if (incorrectCount === 0) {
      console.log("\n🎉 所有任务的 isCompleted 字段都正确！");
    } else {
      console.log("\n⚠️  存在错误的 isCompleted 字段，需要修复。");
    }

    // 重点测试：找出 userProgress === targetCount 的任务
    console.log("\n重点验证（userProgress === targetCount 的任务）:");
    const equalTasks = tasks.filter(
      (t) => (t.userProgress || 0) === (t.targetCount || 1)
    );

    if (equalTasks.length === 0) {
      console.log("  没有找到 userProgress === targetCount 的任务");
    } else {
      equalTasks.forEach((task) => {
        const status = task.isCompleted
          ? "✅ 正确（已标记为完成）"
          : "❌ 错误（应该标记为完成）";
        console.log(
          `  任务 ${task.id} (${task.title}): isCompleted=${task.isCompleted} ${status}`
        );
      });
    }
  } catch (error) {
    console.error("\n❌ 测试失败:", error.message);
    if (error.response) {
      console.error("响应状态:", error.response.status);
      console.error("响应数据:", error.response.data);
    }
  }

  console.log("\n========== 测试完成 ==========\n");
}

// 运行测试
testIsCompleted();
