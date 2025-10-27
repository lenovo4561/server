// 更新应用回调地址
const mysql = require("mysql2/promise");

async function updateCallbackUrl() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("更新应用回调地址...");

    await connection.query(
      `
      UPDATE apps 
      SET callback_url = ?
      WHERE app_key = ?
    `,
      [
        "http://localhost:8080/api/client/reward-callback",
        "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512",
      ]
    );

    console.log("✅ 回调地址更新成功！");

    // 查询更新后的数据
    const [rows] = await connection.query(
      "SELECT id, name, app_key, callback_url FROM apps WHERE app_key = ?",
      ["804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512"]
    );
    console.log("\n更新后的应用信息：");
    console.table(rows);
  } catch (error) {
    console.error("❌ 更新失败:", error.message);
  } finally {
    await connection.end();
  }
}

updateCallbackUrl();
