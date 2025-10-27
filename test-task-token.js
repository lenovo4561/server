/**
 * 测试任务token生成和验证接口
 * 使用方法: node test-task-token.js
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
  // 排除sign字段，按字典序排序
  const keys = Object.keys(params)
    .filter((key) => key !== "sign")
    .sort();

  // 生成签名字符串
  const signString = keys.map((key) => `${key}=${params[key]}`).join("&");

  // 拼接app_secret并计算MD5
  const sign = crypto
    .createHash("md5")
    .update(signString + appSecret)
    .digest("hex");

  console.log("\n📝 签名生成详情:");
  console.log("- 签名字符串:", signString);
  console.log("- App Secret:", appSecret);
  console.log("- 签名结果:", sign);

  return sign;
}

/**
 * 测试1: 生成任务token
 */
async function testGenerateToken() {
  console.log("\n\n========== 测试1: 生成任务token ==========\n");

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    taskId: TASK_ID,
    time: Date.now(),
  };

  // 生成签名
  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  console.log("\n📤 请求参数:", params);

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/tasks/generate-token`,
      params,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("\n✅ 响应成功:");
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data.code === 200 && response.data.data) {
      const token = response.data.data.token;
      console.log("\n🎫 生成的Token:", token);
      return token;
    }
  } catch (error) {
    console.error("\n❌ 请求失败:");
    if (error.response) {
      console.error("状态码:", error.response.status);
      console.error("响应数据:", error.response.data);
    } else {
      console.error("错误信息:", error.message);
    }
  }

  return null;
}

/**
 * 测试2: 验证任务完成
 */
async function testVerifyComplete(token) {
  console.log("\n\n========== 测试2: 验证任务完成 ==========\n");

  if (!token) {
    console.log("⚠️ 没有token，跳过验证测试");
    return;
  }

  // 等待15秒以满足最小时间要求
  console.log("⏳ 等待15秒以满足最小停留时间要求...");
  await new Promise((resolve) => setTimeout(resolve, 15000));

  const params = {
    channel: CHANNEL,
    userId: USER_ID,
    token: token,
    time: Date.now(),
  };

  // 生成签名
  const sign = generateSignature(params, APP_SECRET);
  params.sign = sign;

  console.log("\n📤 请求参数:", params);

  try {
    const response = await axios.post(
      `${BASE_URL}/offerwall/tasks/verify-complete`,
      params,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("\n✅ 响应成功:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("\n❌ 请求失败:");
    if (error.response) {
      console.error("状态码:", error.response.status);
      console.error("响应数据:", error.response.data);
    } else {
      console.error("错误信息:", error.message);
    }
  }
}

/**
 * 主测试流程
 */
async function main() {
  console.log("🚀 开始测试任务token系统");
  console.log("====================================");
  console.log("配置信息:");
  console.log("- Base URL:", BASE_URL);
  console.log("- Channel:", CHANNEL);
  console.log("- User ID:", USER_ID);
  console.log("- Task ID:", TASK_ID);
  console.log("====================================");

  // 测试1: 生成token
  const token = await testGenerateToken();

  if (token) {
    // 测试2: 验证完成
    await testVerifyComplete(token);
  }

  console.log("\n\n✨ 测试完成！");
}

// 运行测试
main().catch((error) => {
  console.error("测试过程出错:", error);
  process.exit(1);
});
