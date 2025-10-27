const mysql = require("mysql2/promise");

(async () => {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  const [rows] = await conn.query(
    "SELECT id, title, reward_points FROM tasks WHERE id = 14"
  );
  console.log("任务 ID 14 的信息:");
  console.log(rows[0]);

  await conn.end();
})();
