// 检查 apps 表结构和数据
const mysql = require("mysql2/promise");

async function checkTable() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "13249709366",
      database: "jifen",
    });

    console.log("=== apps 表结构 ===\n");
    const [columns] = await conn.execute("DESCRIBE apps");
    console.table(columns);

    console.log("\n=== apps 表数据 ===\n");
    const [apps] = await conn.execute("SELECT * FROM apps");
    console.table(apps);
  } catch (error) {
    console.error("错误：", error.message);
  } finally {
    if (conn) await conn.end();
  }
}

checkTable();
