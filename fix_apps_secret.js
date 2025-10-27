// 修复 apps 表的 app_secret
const mysql = require("mysql2/promise");

async function fixAppsSecret() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  try {
    console.log("修复 apps 表的 app_secret...");

    // 将 app_secret 设置为和签名中间件一致的值
    const correctSecret =
      "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512";

    await connection.query(
      `
      UPDATE apps 
      SET app_secret = ?
      WHERE app_key = ?
    `,
      [correctSecret, correctSecret]
    );

    console.log("✅ app_secret 更新成功！");

    // 查询更新后的数据
    const [rows] = await connection.query(
      "SELECT id, name, app_key, app_secret, callback_url FROM apps WHERE app_key = ?",
      [correctSecret]
    );

    console.log("\n更新后的应用信息：");
    console.table(rows);
  } catch (error) {
    console.error("❌ 更新失败:", error.message);
  } finally {
    await connection.end();
  }
}

fixAppsSecret();
