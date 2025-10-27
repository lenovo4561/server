const mysql = require("mysql2");

const conn = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "13249709366",
  database: "jifen",
});

conn.connect((err) => {
  if (err) {
    console.error("连接数据库失败:", err);
    process.exit(1);
  }
  console.log("✅ 数据库连接成功\n");

  // 查询 apps 表中的回调地址
  conn.query(
    "SELECT id, name, app_key, app_secret, callback_url, status FROM apps",
    (err, results) => {
      if (err) {
        console.error("❌ 查询失败:", err);
        conn.end();
        process.exit(1);
      }

      console.log("========== apps 表配置 ==========\n");
      console.table(results);

      // 查询最近的回调记录
      conn.query(
        `SELECT 
          order_id, 
          user_id, 
          task_id, 
          reward_points, 
          callback_url, 
          callback_status,
          callback_response,
          created_at 
        FROM reward_callbacks 
        ORDER BY created_at DESC 
        LIMIT 5`,
        (err, callbacks) => {
          if (err) {
            console.error("❌ 查询回调记录失败:", err);
          } else {
            console.log("\n========== 最近的回调记录 ==========\n");
            console.table(callbacks);
          }

          conn.end();
        }
      );
    }
  );
});
