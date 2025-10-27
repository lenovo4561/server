const mysql = require("mysql2/promise");

async function checkData() {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  console.log("🔍 检查积分来源数据...\n");

  // 1. 检查总的积分记录
  const [total] = await conn.execute(
    "SELECT COUNT(*) as count FROM points_log"
  );
  console.log("1️⃣ 总积分记录数:", total[0].count);

  // 2. 按类型统计
  const [byType] = await conn.execute(
    "SELECT sourceType, changeType, COUNT(*) as count FROM points_log GROUP BY sourceType, changeType"
  );
  console.log("\n2️⃣ 按类型统计:");
  byType.forEach((row) => {
    console.log(`  - ${row.sourceType} / ${row.changeType}: ${row.count} 条`);
  });

  // 3. 任务类型的积分记录
  const [taskPoints] = await conn.execute(
    `SELECT 
      sourceId,
      COUNT(*) as count,
      SUM(change_amount) as totalPoints
    FROM points_log 
    WHERE sourceType = 'task' AND changeType = 'earn' AND change_amount > 0
    GROUP BY sourceId`
  );
  console.log("\n3️⃣ 任务积分分布:");
  if (taskPoints.length === 0) {
    console.log("  ⚠️ 没有找到任务积分记录！");
  } else {
    taskPoints.forEach((row) => {
      console.log(
        `  - 任务ID ${row.sourceId}: ${row.totalPoints} 积分 (${row.count} 次)`
      );
    });
  }

  // 4. 检查最近30天的记录
  const [recent] = await conn.execute(
    `SELECT 
      DATE(created_at) as date,
      COUNT(*) as count,
      SUM(change_amount) as points
    FROM points_log 
    WHERE sourceType = 'task' 
      AND changeType = 'earn' 
      AND change_amount > 0
      AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY DATE(created_at)
    ORDER BY date DESC
    LIMIT 10`
  );
  console.log("\n4️⃣ 最近的任务积分记录:");
  if (recent.length === 0) {
    console.log("  ⚠️ 最近30天没有任务积分记录！");
  } else {
    recent.forEach((row) => {
      console.log(`  - ${row.date}: ${row.points} 积分 (${row.count} 次)`);
    });
  }

  // 5. 查看示例数据
  const [samples] = await conn.execute(
    `SELECT * FROM points_log 
    WHERE sourceType = 'task' AND changeType = 'earn'
    ORDER BY created_at DESC 
    LIMIT 5`
  );
  console.log("\n5️⃣ 示例记录:");
  if (samples.length === 0) {
    console.log("  ⚠️ 没有任务积分示例记录！");
  } else {
    samples.forEach((row) => {
      console.log(
        `  - 用户${row.user_id}, 任务${row.source_id}, ${row.change_amount}积分, ${row.created_at}`
      );
    });
  }

  await conn.end();
}

checkData().catch(console.error);
