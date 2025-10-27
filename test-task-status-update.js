/**
 * 测试任务完成后状态更新
 * 使用方法: node test-task-status-update.js
 */

const crypto = require("crypto");
const axios = require("axios");

// 配置
const BASE_URL = "http://localhost:3000/api";
const CHANNEL = "CS001";
const APP_SECRET =
  "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512";
const USER_ID = "55";
const TASK_ID = 1;

/**
 * 生成MD5签名
 */
function generateSignature(params, appSecret) {
  const keys = Object.keys(params)
    .filter((key) => key !== "sign")
    .sort();

  const signString = keys.map((key) => `${key}=${params[key]}`).join("&");
  const sign = crypto
    .createHash("md5")
    .update(signString + appSecret)
    .digest("hex");

  return sign;
}

/**
 * 步骤1: 获取任务列表（完成前）
 */
async function step1_getTasksBefore() {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤1: 获取任务列表（完成前）                 ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    time: Date.now(),
    page: 1,
    limit: 100,
  };

  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/welfare/tasks`,
      params
    );

    console.log("✅ 任务列表获取成功");
    const tasks = response.data.data.data || [];
    const targetTask = tasks.find((t) => t.id === TASK_ID);

    if (targetTask) {
      console.log("\n📋 目标任务状态（完成前）:");
      console.log("├─ 任务ID:", targetTask.id);
      console.log("├─ 任务标题:", targetTask.title);
      console.log("├─ 是否完成:", targetTask.isCompleted);
      console.log("├─ 已完成次数:", targetTask.completedCount || 0);
      console.log("└─ 总次数限制:", targetTask.totalCount || "无限制");

      return targetTask.isCompleted;
    } else {
      console.log("⚠️ 未找到目标任务");
      return null;
    }
  } catch (error) {
    console.error(
      "❌ 获取任务列表失败:",
      error.response?.data || error.message
    );
    return null;
  }
}

/**
 * 步骤2: 完成任务流程
 */
async function step2_completeTask() {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤2: 完成任务流程                           ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  // 2.1 生成token
  console.log("📝 2.1 生成任务token...");
  const params1 = {
    channel: CHANNEL,
    userId: USER_ID,
    taskId: TASK_ID,
    time: Date.now(),
  };
  params1.sign = generateSignature(params1, APP_SECRET);

  try {
    const res1 = await axios.post(
      `${BASE_URL}/offerwall/tasks/generate-token`,
      params1
    );
    const token = res1.data.data.token;
    console.log("✅ Token生成成功:", token);

    // 2.2 等待15秒
    console.log("\n⏳ 2.2 等待15秒（模拟用户完成任务）...");
    for (let i = 15; i > 0; i--) {
      process.stdout.write(`\r   剩余 ${i} 秒...  `);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    console.log("\n");

    // 2.3 验证完成
    console.log("✅ 2.3 验证任务完成...");
    const params2 = {
      channel: CHANNEL,
      userId: USER_ID,
      token: token,
      time: Date.now(),
    };
    params2.sign = generateSignature(params2, APP_SECRET);

    const res2 = await axios.post(
      `${BASE_URL}/offerwall/tasks/verify-complete`,
      params2
    );

    console.log("✅ 任务完成验证成功！");
    console.log("├─ 获得金币:", res2.data.data.coins);
    console.log("├─ 已完成次数:", res2.data.data.completedCount);
    console.log("└─ 任务总次数:", res2.data.data.totalCount);

    return true;
  } catch (error) {
    console.error("❌ 完成任务失败:", error.response?.data || error.message);
    return false;
  }
}

/**
 * 步骤3: 获取任务列表（完成后）
 */
async function step3_getTasksAfter() {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤3: 获取任务列表（完成后）                 ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    time: Date.now(),
    page: 1,
    limit: 100,
  };

  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/welfare/tasks`,
      params
    );

    console.log("✅ 任务列表获取成功");
    const tasks = response.data.data.data || [];
    const targetTask = tasks.find((t) => t.id === TASK_ID);

    if (targetTask) {
      console.log("\n📋 目标任务状态（完成后）:");
      console.log("├─ 任务ID:", targetTask.id);
      console.log("├─ 任务标题:", targetTask.title);
      console.log("├─ 是否完成:", targetTask.isCompleted);
      console.log("├─ 已完成次数:", targetTask.completedCount || 0);
      console.log("└─ 总次数限制:", targetTask.totalCount || "无限制");

      return targetTask.isCompleted;
    } else {
      console.log("⚠️ 未找到目标任务");
      return null;
    }
  } catch (error) {
    console.error(
      "❌ 获取任务列表失败:",
      error.response?.data || error.message
    );
    return null;
  }
}

/**
 * 主测试流程
 */
async function main() {
  console.log("╔══════════════════════════════════════════════════════╗");
  console.log("║                                                      ║");
  console.log("║     🧪 测试任务完成后状态更新                       ║");
  console.log("║                                                      ║");
  console.log("╚══════════════════════════════════════════════════════╝");
  console.log("\n配置信息:");
  console.log("├─ Base URL:", BASE_URL);
  console.log("├─ Channel:", CHANNEL);
  console.log("├─ User ID:", USER_ID);
  console.log("└─ Task ID:", TASK_ID);

  try {
    // 步骤1: 获取任务列表（完成前）
    const beforeStatus = await step1_getTasksBefore();

    if (beforeStatus === null) {
      console.log("\n❌ 无法继续测试");
      return;
    }

    // 步骤2: 完成任务
    const success = await step2_completeTask();

    if (!success) {
      console.log("\n❌ 任务完成失败，无法继续测试");
      return;
    }

    // 步骤3: 获取任务列表（完成后）
    const afterStatus = await step3_getTasksAfter();

    // 对比结果
    console.log("\n╔════════════════════════════════════════════════╗");
    console.log("║  测试结果对比                                  ║");
    console.log("╚════════════════════════════════════════════════╝\n");

    console.log("完成前状态:", beforeStatus ? "✅ 已完成" : "⏳ 未完成");
    console.log("完成后状态:", afterStatus ? "✅ 已完成" : "⏳ 未完成");

    if (!beforeStatus && afterStatus) {
      console.log("\n🎉 测试通过！任务状态已正确更新");
    } else if (beforeStatus && afterStatus) {
      console.log("\n⚠️ 任务在完成前已经是完成状态");
    } else if (!beforeStatus && !afterStatus) {
      console.log("\n❌ 测试失败！任务完成后状态未更新");
    }

    console.log("\n✨ 测试完成！\n");
  } catch (error) {
    console.error("\n\n❌ 测试过程出错:", error.message);
    process.exit(1);
  }
}

// 运行测试
if (require.main === module) {
  main().catch((error) => {
    console.error("测试失败:", error);
    process.exit(1);
  });
}

module.exports = { generateSignature };
