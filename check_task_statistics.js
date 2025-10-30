// 检查 task_statistics 表
const mysql = require("mysql2/promise");

async function checkTaskStatistics() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "13249709366",
      database: "jifen",
    });

    console.log("=== 1. 检查 task_statistics 表结构 ===\n");

    const [columns] = await conn.execute("DESCRIBE task_statistics");
    console.table(columns);

    console.log("\n=== 2. 检查 task_statistics 表数据 ===\n");

    const [records] = await conn.execute(`
      SELECT * FROM task_statistics
      ORDER BY date DESC, task_id
      LIMIT 20
    `);

    console.log(`找到 ${records.length} 条记录：\n`);
    if (records.length > 0) {
      console.table(records);
    } else {
      console.log("⚠️  task_statistics 表中没有数据！");
    }

    console.log("\n=== 3. 对比 analytics_page_views 的统计 ===\n");

    const [analyticsStats] = await conn.execute(`
      SELECT 
        DATE(created_at) as date,
        task_id,
        COUNT(*) as start_count,
        SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
      FROM analytics_page_views
      WHERE task_id IS NOT NULL
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at), task_id
      ORDER BY date DESC, task_id
    `);

    console.log("从 analytics_page_views 计算出的统计：\n");
    console.table(analyticsStats);

    console.log("\n=== 建议 ===");
    console.log("需要创建一个定时任务或触发器，将 analytics_page_views 的数据");
    console.log(
      "聚合到 task_statistics 表中，或者修改 API 直接查询 analytics_page_views"
    );
  } catch (error) {
    console.error("错误：", error.message);
    console.error(error);
  } finally {
    if (conn) await conn.end();
  }
}

checkTaskStatistics();
