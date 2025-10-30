// 测试脚本：检查任务开始记录功能
const mysql = require("mysql2/promise");

async function checkTaskStartRecords() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "13249709366",
      database: "jifen",
    });

    console.log("=== 1. 检查 analytics_page_views 表中的任务开始记录 ===\n");

    const [records] = await conn.execute(`
      SELECT 
        id,
        session_id,
        task_id,
        user_id,
        app_key,
        stay_duration,
        CASE 
          WHEN stay_duration >= 15000 THEN '已完成'
          ELSE '未完成'
        END as status,
        created_at
      FROM analytics_page_views
      WHERE task_id IS NOT NULL
      ORDER BY created_at DESC
      LIMIT 20
    `);

    console.log(`找到 ${records.length} 条记录：\n`);
    records.forEach((record) => {
      console.log(`ID: ${record.id}`);
      console.log(`  Session: ${record.session_id}`);
      console.log(`  Task ID: ${record.task_id}`);
      console.log(`  User ID: ${record.user_id}`);
      console.log(`  App Key: ${record.app_key}`);
      console.log(
        `  停留时长: ${record.stay_duration}ms (${(
          record.stay_duration / 1000
        ).toFixed(1)}秒)`
      );
      console.log(`  状态: ${record.status}`);
      console.log(`  创建时间: ${record.created_at}`);
      console.log("---");
    });

    console.log("\n=== 2. 按任务ID统计开始次数和完成次数 ===\n");

    const [stats] = await conn.execute(`
      SELECT 
        task_id,
        COUNT(*) as start_count,
        SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count,
        SUM(CASE WHEN stay_duration < 15000 THEN 1 ELSE 0 END) as incomplete_count,
        CONCAT(
          ROUND(
            SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 
            2
          ), 
          '%'
        ) as completion_rate
      FROM analytics_page_views
      WHERE task_id IS NOT NULL
      GROUP BY task_id
      ORDER BY task_id
    `);

    console.log("任务统计：\n");
    stats.forEach((stat) => {
      console.log(`任务 ${stat.task_id}:`);
      console.log(`  开始次数: ${stat.start_count}`);
      console.log(`  完成次数: ${stat.complete_count}`);
      console.log(`  未完成次数: ${stat.incomplete_count}`);
      console.log(`  完成率: ${stat.completion_rate}`);
      console.log("---");
    });

    console.log("\n=== 3. 检查 TASK_START_RECORD 标记的记录 ===\n");

    const [taskStartRecords] = await conn.execute(`
      SELECT 
        id,
        session_id,
        task_id,
        user_id,
        stay_duration,
        created_at
      FROM analytics_page_views
      WHERE app_key = 'TASK_START_RECORD'
      ORDER BY created_at DESC
      LIMIT 10
    `);

    console.log(
      `找到 ${taskStartRecords.length} 条 TASK_START_RECORD 记录：\n`
    );
    taskStartRecords.forEach((record) => {
      console.log(`ID: ${record.id}`);
      console.log(`  Task ID: ${record.task_id}`);
      console.log(`  User ID: ${record.user_id}`);
      console.log(`  停留时长: ${(record.stay_duration / 1000).toFixed(1)}秒`);
      console.log(`  创建时间: ${record.created_at}`);
      console.log("---");
    });

    console.log("\n=== 4. 按日期统计趋势 ===\n");

    const [trend] = await conn.execute(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as start_count,
        SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
      FROM analytics_page_views
      WHERE task_id IS NOT NULL
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 7
    `);

    console.log("近7天趋势：\n");
    trend.forEach((day) => {
      console.log(`${day.date}:`);
      console.log(`  开始次数: ${day.start_count}`);
      console.log(`  完成次数: ${day.complete_count}`);
      console.log("---");
    });
  } catch (error) {
    console.error("错误：", error.message);
    console.error(error);
  } finally {
    if (conn) await conn.end();
  }
}

checkTaskStartRecords();
