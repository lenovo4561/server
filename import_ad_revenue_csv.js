const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config();

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
};

async function importCSV() {
  let connection;
  const results = [];
  const csvFilePath = path.join(__dirname, "public/csv/18_today_5019.csv");

  try {
    console.log("🔗 正在连接数据库...");
    connection = await mysql.createConnection(dbConfig);
    console.log("✅ 数据库连接成功");

    console.log(`📂 正在读取CSV文件: ${csvFilePath}`);

    // 读取CSV文件
    await new Promise((resolve, reject) => {
      fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on("data", (row) => {
          // 解析CSV行数据
          const data = {
            date: row["Dimension.DATE"] || null,
            siteName: row["Dimension.SITE_NAME"] || null,
            countryCode: row["Dimension.COUNTRY_CODE"] || null,
            countryName: row["Dimension.COUNTRY_NAME"] || null,
            adUnitId1: row["Ad unit ID 1"] || null,
            adUnitId2: row["Ad unit ID 2"] || null,
            adUnitName1: row["Ad unit 1"] || null,
            adUnitName2: row["Ad unit 2"] || null,
            impressions:
              parseInt(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS"]) ||
              0,
            clicks:
              parseInt(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS"]) || 0,
            requests: parseInt(row["Column.AD_EXCHANGE_TOTAL_REQUESTS"]) || 0,
            matchRate: parseFloat(row["Column.AD_EXCHANGE_MATCH_RATE"]) || 0,
            ctr: parseFloat(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR"]) || 0,
            revenue:
              parseFloat(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE"]) ||
              0,
            ecpm:
              parseFloat(
                row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM"]
              ) || 0,
          };
          results.push(data);
        })
        .on("end", () => {
          console.log(`✅ CSV文件读取完成，共 ${results.length} 条记录`);
          resolve();
        })
        .on("error", reject);
    });

    // 批量插入数据
    console.log("📦 正在导入数据...");
    let imported = 0;
    let skipped = 0;
    const batchSize = 100;

    for (let i = 0; i < results.length; i += batchSize) {
      const batch = results.slice(i, i + batchSize);

      try {
        const values = batch.map((item) => [
          item.date,
          item.siteName,
          item.countryCode,
          item.countryName,
          item.adUnitId1,
          item.adUnitId2,
          item.adUnitName1,
          item.adUnitName2,
          null, // taskId
          null, // sceneId
          item.impressions,
          item.clicks,
          item.requests,
          item.matchRate,
          item.ctr,
          item.revenue,
          item.ecpm,
        ]);

        await connection.query(
          `
          INSERT INTO ad_revenue (
            date, site_name, country_code, country_name,
            ad_unit_id_1, ad_unit_id_2, ad_unit_name_1, ad_unit_name_2,
            task_id, scene_id, impressions, clicks, requests,
            match_rate, ctr, revenue, ecpm
          ) VALUES ?
        `,
          [values]
        );

        imported += batch.length;
        console.log(`  已导入 ${imported}/${results.length} 条记录...`);
      } catch (error) {
        console.error(
          `  ⚠️  批次 ${Math.floor(i / batchSize) + 1} 导入失败: ${
            error.message
          }`
        );
        skipped += batch.length;
      }
    }

    console.log("\n🎉 数据导入完成！");
    console.log(`📊 成功导入: ${imported} 条记录`);
    if (skipped > 0) {
      console.log(`⚠️  跳过: ${skipped} 条记录`);
    }

    // 统计信息
    const [stats] = await connection.query(
      `
      SELECT 
        COUNT(*) as total,
        SUM(impressions) as totalImpressions,
        SUM(clicks) as totalClicks,
        SUM(revenue) as totalRevenue
      FROM ad_revenue
      WHERE date = ?
    `,
      [results[0]?.date]
    );

    console.log("\n📈 统计信息:");
    console.log(`  总记录数: ${stats[0].total}`);
    console.log(`  总展示量: ${stats[0].totalImpressions}`);
    console.log(`  总点击量: ${stats[0].totalClicks}`);
    console.log(`  总收益: $${stats[0].totalRevenue}`);
  } catch (error) {
    console.error("\n❌ 导入失败:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 执行导入
importCSV();
