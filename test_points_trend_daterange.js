const axios = require("axios");

async function testPointsTrendWithDateRange() {
  try {
    console.log("🧪 测试积分发放趋势接口（使用日期范围）\n");

    // 1. 登录获取token
    console.log("1️⃣ 登录获取token...");
    const loginRes = await axios.post("http://localhost:3000/api/auth/login", {
      username: "admin",
      password: "admin123",
    });

    const token = loginRes.data.data.token;
    console.log("✅ 登录成功\n");

    // 2. 测试带日期范围的请求
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 7); // 最近7天

    console.log("2️⃣ 请求积分趋势数据（最近7天）...");
    console.log("开始日期:", start.toISOString().split("T")[0]);
    console.log("结束日期:", end.toISOString().split("T")[0]);

    const trendRes = await axios.get(
      "http://localhost:3000/api/statistics/points-trend",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          startDate: start.toISOString().split("T")[0],
          endDate: end.toISOString().split("T")[0],
        },
      }
    );

    console.log("\n✅ 接口响应状态:", trendRes.status);
    console.log("📊 返回数据:");
    console.log(JSON.stringify(trendRes.data, null, 2));

    // 3. 检查数据格式
    const data = trendRes.data.data;
    console.log("\n📈 数据分析:");
    console.log("- dates 数组长度:", data.dates?.length || 0);
    console.log("- points 数组长度:", data.points?.length || 0);

    if (data.dates && data.dates.length > 0) {
      console.log(
        "- 日期范围:",
        data.dates[0],
        "至",
        data.dates[data.dates.length - 1]
      );
      console.log("- 积分数据:", data.points);

      const totalPoints = data.points.reduce((sum, val) => sum + val, 0);
      console.log("- 总发放积分:", totalPoints);
    } else {
      console.log("⚠️  数据为空");
    }
  } catch (error) {
    console.error("❌ 测试失败:", error.response?.data || error.message);
    if (error.response) {
      console.error("响应状态:", error.response.status);
      console.error("响应数据:", JSON.stringify(error.response.data, null, 2));
    }
  }
}

testPointsTrendWithDateRange();
