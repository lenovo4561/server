// 测试任务趋势 API
const axios = require("axios");

async function testTaskTrendAPI() {
  try {
    console.log("=== 测试任务趋势 API ===\n");

    // 计算日期范围（最近7天）
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const params = {
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
    };

    console.log("请求参数:", params);
    console.log("");

    // 注意：需要先登录获取 token
    console.log("⚠️  注意：此接口需要认证，请确保已登录");
    console.log("如果未登录，请先访问: http://localhost:3000/auth/signin");
    console.log("");

    // 这里需要替换为实际的 token
    const token = "YOUR_TOKEN_HERE";

    const response = await axios.get(
      "http://localhost:3000/api/statistics/task-trend",
      {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("✅ API 响应成功！\n");
    console.log("响应数据：");
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data && response.data.data) {
      const { dates, startCounts, completeCounts } = response.data.data;

      console.log("\n=== 数据解析 ===\n");
      dates.forEach((date, index) => {
        console.log(`${date}:`);
        console.log(`  开始次数: ${startCounts[index]}`);
        console.log(`  完成次数: ${completeCounts[index]}`);
        console.log("---");
      });
    }
  } catch (error) {
    console.error("❌ 测试失败：");
    if (error.response) {
      console.error("状态码:", error.response.status);
      console.error("错误信息:", error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

// 直接查询数据库验证
async function verifyDatabaseData() {
  const mysql = require("mysql2/promise");

  try {
    const conn = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "13249709366",
      database: "jifen",
    });

    console.log("\n=== 直接查询数据库验证 ===\n");

    const [results] = await conn.execute(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as start_count,
        SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
      FROM analytics_page_views
      WHERE task_id IS NOT NULL
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    console.log("数据库查询结果：\n");
    results.forEach((row) => {
      console.log(`${row.date}:`);
      console.log(`  开始次数: ${row.start_count}`);
      console.log(`  完成次数: ${row.complete_count}`);
      console.log("---");
    });

    await conn.end();
  } catch (error) {
    console.error("数据库查询失败:", error.message);
  }
}

// 先验证数据库数据
verifyDatabaseData().then(() => {
  console.log(
    "\n提示：要测试 API，请先登录获取 token，然后修改脚本中的 token 变量"
  );
  // 如果有 token，可以取消下面的注释测试 API
  // return testTaskTrendAPI();
});
