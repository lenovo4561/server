const axios = require("axios");

async function testPointsSourceAPI() {
  try {
    console.log("🧪 测试积分来源分布接口（按任务APP维度）\n");

    // 1. 登录获取token
    console.log("1️⃣ 登录获取token...");
    const loginRes = await axios.post("http://localhost:3000/api/auth/login", {
      username: "admin",
      password: "admin123",
    });

    const token = loginRes.data.data.token;
    console.log("✅ 登录成功\n");

    // 2. 测试积分来源接口 - 不带日期参数
    console.log("2️⃣ 测试1: 不带日期参数（全部数据）...");
    const sourceResAll = await axios.get(
      "http://localhost:3000/api/statistics/points-source",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("✅ 接口响应状态:", sourceResAll.status);
    console.log("📊 返回数据:");
    console.log(JSON.stringify(sourceResAll.data, null, 2));
    console.log("📈 数据长度:", sourceResAll.data.data?.length || 0);

    // 3. 测试积分来源接口 - 最近30天
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 30); // 最近30天

    console.log("\n3️⃣ 测试2: 最近30天...");
    console.log("开始日期:", start.toISOString().split("T")[0]);
    console.log("结束日期:", end.toISOString().split("T")[0]);

    const sourceRes = await axios.get(
      "http://localhost:3000/api/statistics/points-source",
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

    console.log("\n✅ 接口响应状态:", sourceRes.status);
    console.log("📊 返回数据:");
    console.log(JSON.stringify(sourceRes.data, null, 2));

    // 3. 检查数据格式
    const data = sourceRes.data.data;
    console.log("\n📈 数据分析:");
    console.log("- 任务数量:", data?.length || 0);

    if (data && data.length > 0) {
      console.log("\n各任务积分分布:");
      data.forEach((item, index) => {
        console.log(`${index + 1}. ${item.name}`);
        console.log(`   - 任务ID: ${item.taskId}`);
        console.log(`   - 积分总数: ${item.value}`);
        console.log(`   - 完成次数: ${item.count}`);
        console.log(`   - 占比: ${item.percentage}%`);
        if (item.icon) console.log(`   - 图标: ${item.icon}`);
      });

      const totalPoints = data.reduce((sum, item) => sum + item.value, 0);
      console.log(`\n总发放积分: ${totalPoints}`);
    } else {
      console.log("⚠️  数据为空 - 可能没有任务完成记录");
    }
  } catch (error) {
    console.error("❌ 测试失败:", error.response?.data || error.message);
    if (error.response) {
      console.error("响应状态:", error.response.status);
      console.error("响应数据:", JSON.stringify(error.response.data, null, 2));
    }
  }
}

testPointsSourceAPI();
