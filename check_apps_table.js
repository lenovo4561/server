// 检查现有 apps 表结构
const mysql = require("mysql2/promise");

async function checkAppsTable() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    // 查询表结构
    const [structure] = await connection.query("DESCRIBE apps");
    console.log("当前 apps 表结构：");
    console.table(structure);

    // 查询数据
    const [rows] = await connection.query("SELECT * FROM apps");
    console.log("\n应用数据：");
    console.table(rows);
  } catch (error) {
    console.error("❌ 查询失败:", error.message);
  } finally {
    await connection.end();
  }
}

checkAppsTable();
