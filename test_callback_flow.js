/**
 * 测试回调流程
 *
 * 这个脚本测试整个任务完成流程：
 * 1. 生成任务token
 * 2. 等待15秒
 * 3. 验证任务完成（会触发回调）
 * 4. 检查回调是否成功
 */

const axios = require("axios");

// 配置
const SERVER_URL = "http://localhost:5001";
const CHANNEL = "test-app";
const APP_KEY = "testkey123";
const APP_SECRET = "testsecret456";
const USER_ID = "55";
const TASK_ID = "14";

// 签名函数
function generateSign(params, appSecret) {
  const sortedKeys = Object.keys(params).sort();
  const str =
    sortedKeys.map((key) => `${key}=${params[key]}`).join("&") +
    `&app_secret=${appSecret}`;

  const crypto = require("crypto");
  return crypto.createHash("md5").update(str).digest("hex");
}

async function testCallbackFlow() {
  console.log("\n========== 开始测试任务完成回调流程 ==========\n");

  try {
    // 步骤1: 生成任务token
    console.log("步骤1: 生成任务token...");
    const timestamp1 = Date.now();
    const params1 = {
      channel: CHANNEL,
      time: timestamp1,
      userId: USER_ID,
      taskId: TASK_ID,
    };
    const sign1 = generateSign(params1, APP_SECRET);

    const startRes = await axios.post(
      `${SERVER_URL}/api/offerwall/tasks/${TASK_ID}/start`,
      { userId: USER_ID, taskId: TASK_ID },
      {
        params: {
          channel: CHANNEL,
          time: timestamp1,
          userId: USER_ID,
          sign: sign1,
        },
      }
    );

    console.log("✅ Token生成成功:", startRes.data);
    const token = startRes.data.data.token;
    console.log("   Token:", token);

    // 步骤2: 等待15秒
    console.log("\n步骤2: 等待15秒...");
    for (let i = 15; i > 0; i--) {
      process.stdout.write(`\r   倒计时: ${i} 秒...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    console.log("\r   ✅ 等待完成          ");

    // 步骤3: 验证任务完成
    console.log("\n步骤3: 验证任务完成（会触发客户端回调）...");
    const timestamp2 = Date.now();
    const params2 = {
      channel: CHANNEL,
      time: timestamp2,
      userId: USER_ID,
      token: token,
    };
    const sign2 = generateSign(params2, APP_SECRET);

    const verifyRes = await axios.post(
      `${SERVER_URL}/api/offerwall/tasks/verify-complete`,
      { token },
      {
        params: {
          channel: CHANNEL,
          time: timestamp2,
          userId: USER_ID,
          sign: sign2,
        },
      }
    );

    console.log("✅ 任务验证成功:", verifyRes.data);
    console.log("   返回任务数量:", verifyRes.data.data?.length || 0);

    // 步骤4: 检查任务14的进度
    if (verifyRes.data.data && Array.isArray(verifyRes.data.data)) {
      const task14 = verifyRes.data.data.find(
        (t) => t.id === parseInt(TASK_ID)
      );
      if (task14) {
        console.log("\n   任务14详情:");
        console.log("   - 标题:", task14.title);
        console.log("   - 用户进度 (userProgress):", task14.userProgress);
        console.log("   - 完成次数 (completedCount):", task14.completedCount);
        console.log("   - 目标次数 (targetCount):", task14.targetCount);
        console.log("   - 是否完成 (isCompleted):", task14.isCompleted);
      }
    }

    console.log("\n========== 测试完成 ==========\n");
    console.log("💡 提示: 请检查服务器日志，确认：");
    console.log("   1. 回调接口被正确调用");
    console.log("   2. 客户端返回 200 状态码和 success: true");
    console.log("   3. userProgress 字段显示正确的完成次数");
  } catch (error) {
    console.error("\n❌ 测试失败:", error.message);
    if (error.response) {
      console.error("   响应状态:", error.response.status);
      console.error("   响应数据:", error.response.data);
    }
  }
}

// 运行测试
testCallbackFlow();
