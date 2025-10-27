const mysql = require("mysql2/promise");

async function checkTables() {
  const conn = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366",
    database: "jifen",
  });

  console.log("🔍 检查数据库表...\n");

  // 查看所有表
  const [tables] = await conn.execute("SHOW TABLES");
  console.log("📋 数据库中的所有表:");
  tables.forEach((table, index) => {
    const tableName = Object.values(table)[0];
    console.log(`  ${index + 1}. ${tableName}`);
  });

  // 查找包含 points 的表
  console.log('\n🔎 查找包含 "points" 的表:');
  const pointsTables = tables.filter((table) => {
    const tableName = Object.values(table)[0].toLowerCase();
    return tableName.includes("point");
  });

  if (pointsTables.length === 0) {
    console.log('  ⚠️ 没有找到包含 "points" 的表');
  } else {
    for (const table of pointsTables) {
      const tableName = Object.values(table)[0];
      console.log(`\n  ✅ ${tableName}:`);

      const [count] = await conn.execute(
        `SELECT COUNT(*) as total FROM ${tableName}`
      );
      console.log(`     记录数: ${count[0].total}`);

      if (count[0].total > 0) {
        const [sample] = await conn.execute(
          `SELECT * FROM ${tableName} LIMIT 1`
        );
        console.log(`     示例字段:`, Object.keys(sample[0]).join(", "));
      }
    }
  }

  await conn.end();
}

checkTables().catch(console.error);
