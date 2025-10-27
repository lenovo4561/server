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

  // 更新回调地址
  const correctCallbackUrl = "http://localhost:4000/api/task/callback";

  conn.query(
    "UPDATE apps SET callback_url = ? WHERE id = 3",
    [correctCallbackUrl],
    (err, result) => {
      if (err) {
        console.error("❌ 更新失败:", err);
        conn.end();
        process.exit(1);
      }

      console.log("========== 更新回调地址 ==========\n");
      console.log(`✅ 已更新回调地址为: ${correctCallbackUrl}`);
      console.log(`影响行数: ${result.affectedRows}\n`);

      // 验证更新结果
      conn.query(
        "SELECT id, name, callback_url FROM apps WHERE id = 3",
        (err, results) => {
          if (err) {
            console.error("❌ 查询失败:", err);
          } else {
            console.log("========== 更新后的配置 ==========\n");
            console.table(results);
          }

          conn.end();
          console.log("\n✅ 完成！请重启 server 服务使新配置生效。");
        }
      );
    }
  );
});
