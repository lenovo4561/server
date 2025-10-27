const mysql = require("mysql2/promise");

(async () => {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  const [rows] = await conn.query(
    "SELECT app_key, app_secret, name, status FROM apps WHERE status = 1"
  );
  console.log("启用的应用配置:");
  console.table(rows);

  await conn.end();
})();
