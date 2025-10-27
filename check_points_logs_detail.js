const mysql = require("mysql2/promise");

async function checkPointsLogs() {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  console.log("🔍 检查 points_logs 表数据...\n");

  // 1. 总记录数
  const [total] = await conn.execute(
    "SELECT COUNT(*) as count FROM points_logs"
  );
  console.log(`📊 总记录数: ${total[0].count}\n`);

  // 2. 按类型统计
  const [byType] = await conn.execute(
    `SELECT source_type, change_type, COUNT(*) as count 
    FROM points_logs 
    GROUP BY source_type, change_type`
  );
  console.log("📈 按类型统计:");
  byType.forEach((row) => {
    console.log(`  - ${row.source_type} / ${row.change_type}: ${row.count} 条`);
  });

  // 3. 任务类型的积分记录
  const [taskCount] = await conn.execute(
    `SELECT COUNT(*) as count 
    FROM points_logs 
    WHERE source_type = 'task' AND change_type = 'earn' AND change_amount > 0`
  );
  console.log(`\n🎯 任务获得积分的记录数: ${taskCount[0].count}`);

  if (taskCount[0].count > 0) {
    // 按任务分组
    const [byTask] = await conn.execute(
      `SELECT 
        source_id,
        COUNT(*) as count,
        SUM(change_amount) as points
      FROM points_logs 
      WHERE source_type = 'task' AND change_type = 'earn' AND change_amount > 0
      GROUP BY source_id
      ORDER BY points DESC`
    );

    console.log("\n📋 按任务分组:");
    byTask.forEach((row) => {
      console.log(
        `  - 任务ID ${row.source_id}: ${row.points} 积分 (${row.count} 次)`
      );
    });

    // 获取任务信息
    const taskIds = byTask.map((r) => r.source_id).join(",");
    const [tasks] = await conn.execute(
      `SELECT id, title FROM tasks WHERE id IN (${taskIds})`
    );

    console.log("\n🎮 对应的任务:");
    tasks.forEach((task) => {
      const taskData = byTask.find((t) => t.source_id === task.id);
      console.log(
        `  - [${task.id}] ${task.title}: ${taskData?.points || 0} 积分`
      );
    });
  } else {
    console.log("\n⚠️ 没有任务类型的获得积分记录！");
  }

  // 4. 查看所有记录的示例
  const [samples] = await conn.execute(
    "SELECT * FROM points_logs ORDER BY created_at DESC LIMIT 5"
  );
  console.log("\n📝 最近的5条记录:");
  samples.forEach((row, i) => {
    console.log(`\n  ${i + 1}. ID: ${row.id}`);
    console.log(`     用户: ${row.user_id}`);
    console.log(`     类型: ${row.source_type} / ${row.change_type}`);
    console.log(`     来源: ${row.source_id}`);
    console.log(`     积分: ${row.change_amount}`);
    console.log(`     时间: ${row.created_at}`);
  });

  await conn.end();
}

checkPointsLogs().catch(console.error);
