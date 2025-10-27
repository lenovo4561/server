/**
 * 完整的任务验证流程测试
 * 使用方法: node test-complete-flow.js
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
 * 步骤1: 生成任务token
 */
async function step1_generateToken() {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log('║  步骤1: 用户点击"去完成"按钮，生成token        ║');
  console.log("╚════════════════════════════════════════════════╝\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    taskId: TASK_ID,
    time: Date.now(),
  };

  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  console.log("📤 请求参数:", JSON.stringify(params, null, 2));

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/tasks/generate-token`,
      params
    );

    console.log("\n✅ Token生成成功！");
    console.log("响应数据:", JSON.stringify(response.data, null, 2));

    if (response.data.code === 200 && response.data.data) {
      const token = response.data.data.token;
      console.log("\n🎫 生成的Token:", token);
      console.log("⏰ 时间戳:", response.data.data.timestamp);
      return token;
    }
  } catch (error) {
    console.error("\n❌ 请求失败:", error.response?.data || error.message);
    return null;
  }
}

/**
 * 步骤2: 模拟用户在H5完成任务（等待15秒）
 */
async function step2_waitForCompletion() {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤2: 用户在H5完成任务（等待15秒）           ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  const waitTime = 15;

  for (let i = waitTime; i > 0; i--) {
    process.stdout.write(`\r⏳ 等待中... 剩余 ${i} 秒  `);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log("\n\n✅ 等待完成，用户可以返回APP了");
}

/**
 * 步骤3: 验证任务完成
 */
async function step3_verifyCompletion(token) {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤3: 用户返回APP，验证任务完成              ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    token: token,
    time: Date.now(),
  };

  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  console.log("📤 请求参数:", JSON.stringify(params, null, 2));

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/tasks/verify-complete`,
      params
    );

    console.log("\n✅ 任务验证成功！奖励已发放！");
    console.log("响应数据:", JSON.stringify(response.data, null, 2));

    if (response.data.code === 200 && response.data.data) {
      const result = response.data.data;
      console.log("\n🎁 奖励详情:");
      console.log("├─ 用户ID:", result.userId);
      console.log("├─ 获得金币:", result.coins);
      console.log("├─ 任务ID:", result.taskId);
      console.log("├─ 订单ID:", result.orderId);
      console.log("├─ 奖励ID:", result.rewardId);
      console.log("├─ 任务总次数:", result.totalCount);
      console.log("├─ 已完成次数:", result.completedCount);
      console.log("└─ 时间戳:", result.timestamp);

      return true;
    }
  } catch (error) {
    console.error("\n❌ 验证失败:", error.response?.data || error.message);
    return false;
  }
}

/**
 * 步骤4: 验证Token已被删除（应该失败）
 */
async function step4_verifyTokenDeleted(token) {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║  步骤4: 验证Token已被删除（重复验证应失败）    ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    token: token,
    time: Date.now(),
  };

  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  console.log("📤 尝试重复验证...");

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/tasks/verify-complete`,
      params
    );

    console.log("\n⚠️ 警告：重复验证成功了（不应该发生）");
    console.log("响应数据:", JSON.stringify(response.data, null, 2));
  } catch (error) {
    if (error.response?.data?.message?.includes("Token无效或已过期")) {
      console.log("\n✅ 正确！Token已被删除，重复验证失败");
      console.log("错误信息:", error.response.data.message);
    } else {
      console.error(
        "\n❌ 出现了未预期的错误:",
        error.response?.data || error.message
      );
    }
  }
}

/**
 * 测试场景：时间不足15秒
 */
async function testScenario_InsufficientTime() {
  console.log("\n\n╔════════════════════════════════════════════════╗");
  console.log("║  额外测试：时间不足15秒（应该失败）            ║");
  console.log("╚════════════════════════════════════════════════╝\n");

  // 生成token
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
    console.log("⏳ 只等待5秒...");

    await new Promise((resolve) => setTimeout(resolve, 5000));

    // 尝试验证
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

    console.log("\n⚠️ 警告：验证成功了（不应该发生）");
  } catch (error) {
    if (error.response?.data?.message?.includes("至少停留15秒")) {
      console.log("\n✅ 正确！时间不足，验证失败");
      console.log("错误信息:", error.response.data.message);
    } else {
      console.error(
        "\n❌ 出现了未预期的错误:",
        error.response?.data || error.message
      );
    }
  }
}

/**
 * 主测试流程
 */
async function main() {
  console.log("╔══════════════════════════════════════════════════════╗");
  console.log("║                                                      ║");
  console.log("║     🚀 任务完成验证流程 - 完整测试                  ║");
  console.log("║                                                      ║");
  console.log("╚══════════════════════════════════════════════════════╝");
  console.log("\n配置信息:");
  console.log("├─ Base URL:", BASE_URL);
  console.log("├─ Channel:", CHANNEL);
  console.log("├─ User ID:", USER_ID);
  console.log("└─ Task ID:", TASK_ID);

  try {
    // 步骤1: 生成token
    const token = await step1_generateToken();

    if (!token) {
      console.log("\n❌ Token生成失败，测试终止");
      return;
    }

    // 步骤2: 等待15秒
    await step2_waitForCompletion();

    // 步骤3: 验证完成
    const success = await step3_verifyCompletion(token);

    if (success) {
      // 步骤4: 验证token已删除
      await step4_verifyTokenDeleted(token);
    }

    // 额外测试：时间不足
    await testScenario_InsufficientTime();

    console.log("\n\n╔══════════════════════════════════════════════════════╗");
    console.log("║                                                      ║");
    console.log("║                 ✨ 测试完成！                        ║");
    console.log("║                                                      ║");
    console.log("╚══════════════════════════════════════════════════════╝\n");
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
