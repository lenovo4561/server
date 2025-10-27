const mysql = require("mysql2/promise");

async function quickCheck() {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  console.log("🔍 快速检查积分记录...\n");

  // 1. 检查points_log表是否存在
  try {
    const [tables] = await conn.execute("SHOW TABLES LIKE 'points_log'");
    if (tables.length === 0) {
      console.log("❌ points_log 表不存在！");
      await conn.end();
      return;
    }
    console.log("✅ points_log 表存在");
  } catch (error) {
    console.error("检查表失败:", error.message);
    await conn.end();
    return;
  }

  // 2. 检查总记录数
  const [count] = await conn.execute(
    "SELECT COUNT(*) as total FROM points_log"
  );
  console.log(`\n📊 总记录数: ${count[0].total}`);

  if (count[0].total === 0) {
    console.log("\n⚠️ points_log 表是空的，没有任何积分记录！");
    console.log("\n💡 建议：需要先创建一些测试数据或等待用户完成任务获得积分");
    await conn.end();
    return;
  }

  // 3. 检查任务类型的积分记录
  const [taskPoints] = await conn.execute(
    `SELECT 
      COUNT(*) as total,
      COUNT(DISTINCT source_id) as unique_tasks,
      SUM(change_amount) as total_points
    FROM points_log 
    WHERE source_type = 'task' AND change_type = 'earn' AND change_amount > 0`
  );

  console.log("\n📈 任务积分统计:");
  console.log(`  - 记录总数: ${taskPoints[0].total}`);
  console.log(`  - 不同任务数: ${taskPoints[0].unique_tasks}`);
  console.log(`  - 总积分: ${taskPoints[0].total_points || 0}`);

  if (taskPoints[0].total === 0) {
    console.log("\n⚠️ 没有任务类型的积分记录！");

    // 检查其他类型的记录
    const [otherTypes] = await conn.execute(
      `SELECT source_type, change_type, COUNT(*) as count 
      FROM points_log 
      GROUP BY source_type, change_type`
    );

    console.log("\n📋 现有的积分记录类型:");
    otherTypes.forEach((row) => {
      console.log(
        `  - ${row.source_type} / ${row.change_type}: ${row.count} 条`
      );
    });
  } else {
    // 显示按任务分组的数据
    const [byTask] = await conn.execute(
      `SELECT 
        source_id,
        COUNT(*) as count,
        SUM(change_amount) as points
      FROM points_log 
      WHERE source_type = 'task' AND change_type = 'earn' AND change_amount > 0
      GROUP BY source_id
      ORDER BY points DESC
      LIMIT 10`
    );

    console.log("\n🎯 按任务统计（前10）:");
    byTask.forEach((row) => {
      console.log(
        `  - 任务 ${row.source_id}: ${row.points} 积分 (${row.count} 次)`
      );
    });
  }

  // 4. 查看表结构
  const [columns] = await conn.execute("SHOW COLUMNS FROM points_log");
  console.log("\n📋 points_log 表结构:");
  columns.forEach((col) => {
    console.log(`  - ${col.Field}: ${col.Type}`);
  });

  await conn.end();
}

quickCheck().catch(console.error);
