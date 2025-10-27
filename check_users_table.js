// 检查 users 表结构
const mysql = require("mysql2/promise");

async function checkUsersTable() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("检查 users 表结构...\n");

    const [structure] = await connection.query("DESCRIBE users");
    console.log("users 表结构：");
    console.table(structure);
  } catch (error) {
    console.error("❌ 查询失败:", error.message);
  } finally {
    await connection.end();
  }
}

checkUsersTable();
