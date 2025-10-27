const mysql = require("mysql2/promise");

async function checkUserPointsTable() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "123456",
    database: "jifen",
  });

  try {
    console.log("=== 检查 user_points 表结构 ===");
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM user_points
    `);

    console.log("\n字段列表:");
    columns.forEach((col) => {
      console.log(
        `- ${col.Field} (${col.Type}) ${
          col.Null === "NO" ? "NOT NULL" : "NULL"
        } ${col.Default ? `DEFAULT ${col.Default}` : ""}`
      );
    });

    console.log("\n=== 检查 points_logs 表结构 ===");
    const [logColumns] = await connection.query(`
      SHOW COLUMNS FROM points_logs
    `);

    console.log("\n字段列表:");
    logColumns.forEach((col) => {
      console.log(
        `- ${col.Field} (${col.Type}) ${
          col.Null === "NO" ? "NOT NULL" : "NULL"
        } ${col.Default ? `DEFAULT ${col.Default}` : ""}`
      );
    });

    console.log("\n=== 检查 user_points 表数据 ===");
    const [rows] = await connection.query("SELECT * FROM user_points LIMIT 5");
    console.log("示例数据:", rows);
  } catch (error) {
    console.error("错误:", error.message);
  } finally {
    await connection.end();
  }
}

checkUserPointsTable();
