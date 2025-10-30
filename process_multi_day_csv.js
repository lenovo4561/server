const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mysql = require("mysql2/promise");
require("dotenv").config();

/**
 * 处理多天的小时 CSV 文件并写入数据库
 *
 * 功能：
 * - 读取所有日期的小时文件
 * - 计算每小时的增量数据
 * - 批量写入数据库
 */

const csvDir = path.join(__dirname, "public/csv");

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "jifen",
  port: process.env.DB_PORT || 3306,
};

/**
 * 读取 CSV 文件
 */
async function readCSVFile(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        // 检测 CSV 格式
        const isAdSenseFormat = row["DATE"] !== undefined;

        if (isAdSenseFormat) {
          // AdSense 格式
          results.push({
            date: row["DATE"],
            siteName: row["DOMAIN_NAME"] || "",
            countryCode: row["COUNTRY_CODE"] || "",
            adUnitId1: row["AD_UNIT_ID_1"] || "",
            adUnitId2: row["AD_UNIT_ID_2"] || "",
            impressions: parseInt(row["IMPRESSIONS"]) || 0,
            clicks: parseInt(row["CLICKS"]) || 0,
            estimatedEarnings: parseFloat(row["ESTIMATED_EARNINGS"]) || 0,
            adRequests: parseInt(row["AD_REQUESTS"]) || 0,
            matchedAdRequests: parseInt(row["MATCHED_AD_REQUESTS"]) || 0,
          });
        } else {
          // Ad Exchange 格式
          results.push({
            date: row["Dimension.DATE"],
            siteName: row["Dimension.SITE_NAME"] || "",
            countryCode: row["Dimension.COUNTRY_CODE"] || "",
            adUnitId1: row["Dimension.AD_UNIT_ID_1"] || "",
            adUnitId2: row["Dimension.AD_UNIT_ID_2"] || "",
            impressions:
              parseInt(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS"]) ||
              0,
            clicks:
              parseInt(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS"]) || 0,
            estimatedEarnings:
              parseFloat(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE"]) ||
              0,
            adRequests: parseInt(row["Column.AD_REQUESTS"]) || 0,
            matchedAdRequests: parseInt(row["Column.MATCHED_AD_REQUESTS"]) || 0,
          });
        }
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

/**
 * 计算增量数据
 */
function calculateIncrement(currentData, previousData) {
  if (!previousData || previousData.length === 0) {
    return currentData;
  }

  const incrementData = [];

  for (const currentRow of currentData) {
    const key = `${currentRow.siteName}|${currentRow.countryCode}|${currentRow.adUnitId1}|${currentRow.adUnitId2}`;
    const previousRow = previousData.find(
      (row) =>
        `${row.siteName}|${row.countryCode}|${row.adUnitId1}|${row.adUnitId2}` ===
        key
    );

    if (previousRow) {
      incrementData.push({
        ...currentRow,
        impressions: Math.max(
          0,
          currentRow.impressions - previousRow.impressions
        ),
        clicks: Math.max(0, currentRow.clicks - previousRow.clicks),
        estimatedEarnings: Math.max(
          0,
          currentRow.estimatedEarnings - previousRow.estimatedEarnings
        ),
        adRequests: Math.max(0, currentRow.adRequests - previousRow.adRequests),
        matchedAdRequests: Math.max(
          0,
          currentRow.matchedAdRequests - previousRow.matchedAdRequests
        ),
      });
    } else {
      incrementData.push(currentRow);
    }
  }

  return incrementData;
}

/**
 * 批量保存到数据库
 */
async function saveToDatabase(connection, data, hour) {
  if (data.length === 0) return 0;

  const values = data.map((row) => {
    const matchRate =
      row.adRequests > 0 ? (row.matchedAdRequests / row.adRequests) * 100 : 0;
    const ctr = row.impressions > 0 ? (row.clicks / row.impressions) * 100 : 0;
    const ecpm =
      row.impressions > 0
        ? (row.estimatedEarnings / row.impressions) * 1000
        : 0;

    return [
      row.date,
      row.siteName,
      row.countryCode,
      row.adUnitId1,
      row.adUnitId2,
      row.impressions,
      row.clicks,
      row.adRequests,
      isNaN(matchRate) ? 0 : parseFloat(matchRate.toFixed(4)),
      isNaN(ctr) ? 0 : parseFloat(ctr.toFixed(4)),
      row.estimatedEarnings,
      isNaN(ecpm) ? 0 : parseFloat(ecpm.toFixed(2)),
      hour,
    ];
  });

  const sql = `
    INSERT INTO ad_revenue 
    (date, site_name, country_code, ad_unit_id_1, ad_unit_id_2, 
     impressions, clicks, requests, match_rate, ctr, revenue, ecpm, hour)
    VALUES ?
    ON DUPLICATE KEY UPDATE
      impressions = VALUES(impressions),
      clicks = VALUES(clicks),
      requests = VALUES(requests),
      match_rate = VALUES(match_rate),
      ctr = VALUES(ctr),
      revenue = VALUES(revenue),
      ecpm = VALUES(ecpm)
  `;

  await connection.query(sql, [values]);
  return data.length;
}

/**
 * 获取所有日期的小时文件
 */
function getDateHourFiles() {
  const files = fs.readdirSync(csvDir);
  const dateHourFiles = {};

  // 匹配格式：01_2025-10-28_5025.csv 或 01_today_5025.csv
  const pattern = /^(\d{2})_([\d-]+|today)_5025\.csv$/;

  for (const file of files) {
    const match = file.match(pattern);
    if (match) {
      const hour = parseInt(match[1]);
      const dateStr = match[2];

      if (!dateHourFiles[dateStr]) {
        dateHourFiles[dateStr] = [];
      }

      dateHourFiles[dateStr].push({
        hour,
        fileName: file,
        filePath: path.join(csvDir, file),
      });
    }
  }

  // 对每个日期的文件按小时排序
  for (const dateStr in dateHourFiles) {
    dateHourFiles[dateStr].sort((a, b) => a.hour - b.hour);
  }

  return dateHourFiles;
}

/**
 * 主函数
 */
async function main() {
  console.log(`\n${"=".repeat(70)}`);
  console.log(`💾 处理多天小时 CSV 文件并写入数据库`);
  console.log(`${"=".repeat(70)}\n`);

  // 连接数据库
  console.log(`🔌 连接数据库...`);
  const connection = await mysql.createConnection(dbConfig);
  console.log(`   ✅ 数据库连接成功\n`);

  // 获取所有日期的小时文件
  const dateHourFiles = getDateHourFiles();
  const dates = Object.keys(dateHourFiles).sort();

  console.log(`📊 找到 ${dates.length} 个日期的数据：`);
  for (const dateStr of dates) {
    console.log(`   - ${dateStr}: ${dateHourFiles[dateStr].length} 个小时文件`);
  }
  console.log();

  let totalProcessed = 0;
  let totalRecords = 0;

  // 处理每个日期
  for (const dateStr of dates) {
    console.log(`\n📅 处理日期: ${dateStr}`);
    const hourFiles = dateHourFiles[dateStr];

    let previousData = [];

    for (const fileInfo of hourFiles) {
      console.log(`   🔄 处理: ${fileInfo.fileName} (小时 ${fileInfo.hour})`);

      // 读取当前小时的累计数据
      const currentData = await readCSVFile(fileInfo.filePath);

      // 计算增量
      const incrementData = calculateIncrement(currentData, previousData);

      // 保存到数据库
      const recordCount = await saveToDatabase(
        connection,
        incrementData,
        fileInfo.hour
      );

      console.log(
        `      ✅ 写入 ${recordCount} 条记录 (展示: ${incrementData.reduce(
          (sum, row) => sum + row.impressions,
          0
        )}, 收益: $${incrementData
          .reduce((sum, row) => sum + row.estimatedEarnings, 0)
          .toFixed(2)})`
      );

      previousData = currentData;
      totalProcessed++;
      totalRecords += recordCount;
    }
  }

  await connection.end();

  console.log(`\n${"=".repeat(70)}`);
  console.log(`✅ 完成！`);
  console.log(`   - 处理日期数: ${dates.length}`);
  console.log(`   - 处理文件数: ${totalProcessed}`);
  console.log(`   - 写入记录数: ${totalRecords}`);
  console.log(`${"=".repeat(70)}\n`);
}

// 执行主函数
main().catch((error) => {
  console.error("\n❌ 发生错误:", error.message);
  console.error(error.stack);
  process.exit(1);
});
