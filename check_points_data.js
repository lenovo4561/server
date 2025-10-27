const { Sequelize } = require("sequelize");

// 创建数据库连接
const sequelize = new Sequelize("film", "root", "123456", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
});

async function checkPointsData() {
  try {
    console.log("🔍 检查积分数据...\n");

    // 1. 检查PointsLog表中的数据
    console.log("1️⃣ PointsLog表数据总数:");
    const [countResult] = await sequelize.query(
      "SELECT COUNT(*) as total FROM points_log"
    );
    console.log("总记录数:", countResult[0].total);

    // 2. 检查最近的积分记录
    console.log("\n2️⃣ 最近10条积分记录:");
    const [recentLogs] = await sequelize.query(`
      SELECT id, user_id, change_type, change_amount, DATE(created_at) as date, created_at
      FROM points_log
      ORDER BY created_at DESC
      LIMIT 10
    `);
    console.table(recentLogs);

    // 3. 检查earn类型的记录
    console.log("\n3️⃣ changeType为earn的记录数:");
    const [earnCount] = await sequelize.query(`
      SELECT COUNT(*) as total 
      FROM points_log 
      WHERE change_type = 'earn'
    `);
    console.log("earn类型记录数:", earnCount[0].total);

    // 4. 按日期统计earn类型的积分
    console.log("\n4️⃣ 按日期统计earn类型积分（最近30天）:");
    const [dailyStats] = await sequelize.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(change_amount) as total_points
      FROM points_log
      WHERE change_type = 'earn'
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);
    console.table(dailyStats);

    // 5. 检查所有change_type类型
    console.log("\n5️⃣ 所有change_type类型分布:");
    const [typeStats] = await sequelize.query(`
      SELECT 
        change_type,
        COUNT(*) as count,
        SUM(change_amount) as total_amount
      FROM points_log
      GROUP BY change_type
    `);
    console.table(typeStats);

    // 6. 检查最近30天的数据分布
    console.log("\n6️⃣ 最近30天按类型统计:");
    const [recentStats] = await sequelize.query(`
      SELECT 
        DATE(created_at) as date,
        change_type,
        COUNT(*) as count,
        SUM(change_amount) as total_points
      FROM points_log
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at), change_type
      ORDER BY date DESC, change_type
    `);
    console.table(recentStats);

    await sequelize.close();
    console.log("\n✅ 检查完成");
  } catch (error) {
    console.error("❌ 错误:", error.message);
    await sequelize.close();
  }
}

checkPointsData();
