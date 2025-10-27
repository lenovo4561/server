const mysql = require("mysql2/promise");

async function resetTaskProgress() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("连接数据库成功");

    // 查询当前进度
    const [rows] = await connection.execute(`
      SELECT utr.id, utr.user_id, utr.task_id, t.title, utr.progress, utr.completed_at
      FROM user_task_records utr
      LEFT JOIN tasks t ON utr.task_id = t.id
      WHERE utr.user_id = 55 AND utr.task_id = 14
    `);

    console.log("\n当前任务记录:");
    console.table(rows);

    // 重置进度为 0
    const [result] = await connection.execute(`
      UPDATE user_task_records 
      SET progress = 0, 
          completed_at = NULL,
          updated_at = NOW()
      WHERE user_id = 55 AND task_id = 14
    `);

    console.log(`\n✅ 已重置任务进度，影响行数: ${result.affectedRows}`);

    // 再次查询验证
    const [rowsAfter] = await connection.execute(`
      SELECT utr.id, utr.user_id, utr.task_id, t.title, utr.progress, utr.completed_at
      FROM user_task_records utr
      LEFT JOIN tasks t ON utr.task_id = t.id
      WHERE utr.user_id = 55 AND utr.task_id = 14
    `);

    console.log("\n重置后的任务记录:");
    console.table(rowsAfter);
  } catch (error) {
    console.error("❌ 错误:", error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

resetTaskProgress();
