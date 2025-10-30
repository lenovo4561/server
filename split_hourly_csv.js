const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config();

/**
 * CSV 按小时拆分和增量计算工具
 *
 * 功能：
 * 1. 读取累计数据的 CSV 文件（如 18_today_5025.csv 表示 0-18 小时累计数据）
 * 2. 生成每小时的增量数据文件（01_today_5025.csv, 02_today_5025.csv, ...）
 * 3. 写入数据库时带上小时字段
 *
 * 算法：
 * - 01_today_5025.csv = 01小时累计数据（直接使用）
 * - 02_today_5025.csv = 02小时累计数据 - 01小时累计数据
 * - 03_today_5025.csv = 03小时累计数据 - 02小时累计数据
 * - ...以此类推
 */

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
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
            parseFloat(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE"]) || 0,
          ecpm:
            parseFloat(
              row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM"]
            ) || 0,
        };
        results.push(data);
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

/**
 * 创建唯一键（用于匹配同一维度的数据）
 */
function createKey(row) {
  return `${row.date}_${row.siteName}_${row.countryCode}_${row.adUnitId1}_${row.adUnitId2}`;
}

/**
 * 计算增量数据
 */
function calculateIncrement(currentData, previousData) {
  const currentMap = new Map();
  const previousMap = new Map();

  // 构建映射表
  currentData.forEach((row) => {
    currentMap.set(createKey(row), row);
  });

  if (previousData) {
    previousData.forEach((row) => {
      previousMap.set(createKey(row), row);
    });
  }

  // 计算增量
  const incrementData = [];
  currentMap.forEach((current, key) => {
    const previous = previousMap.get(key);

    if (previous) {
      // 有前一小时数据，计算差值
      incrementData.push({
        ...current,
        impressions: Math.max(0, current.impressions - previous.impressions),
        clicks: Math.max(0, current.clicks - previous.clicks),
        requests: Math.max(0, current.requests - previous.requests),
        revenue: Math.max(0, current.revenue - previous.revenue),
        // 比率类数据使用当前值
        matchRate: current.matchRate,
        ctr: current.ctr,
        ecpm: current.ecpm,
      });
    } else {
      // 没有前一小时数据，使用当前值
      incrementData.push(current);
    }
  });

  return incrementData;
}

/**
 * 生成 CSV 文件
 */
function generateCSV(data, outputPath) {
  const headers = [
    "Dimension.DATE",
    "Dimension.SITE_NAME",
    "Dimension.COUNTRY_CODE",
    "Dimension.COUNTRY_NAME",
    "Ad unit ID 1",
    "Ad unit ID 2",
    "Ad unit 1",
    "Ad unit 2",
    "Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS",
    "Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS",
    "Column.AD_EXCHANGE_TOTAL_REQUESTS",
    "Column.AD_EXCHANGE_MATCH_RATE",
    "Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR",
    "Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE",
    "Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM",
  ];

  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      [
        row.date,
        row.siteName,
        row.countryCode,
        row.countryName,
        row.adUnitId1,
        row.adUnitId2,
        row.adUnitName1,
        row.adUnitName2,
        row.impressions,
        row.clicks,
        row.requests,
        row.matchRate,
        row.ctr,
        row.revenue,
        row.ecpm,
      ].join(",")
    ),
  ].join("\n");

  fs.writeFileSync(outputPath, csvContent);
}

/**
 * 保存数据到数据库（带小时字段）
 */
async function saveToDatabase(data, hour) {
  let connection;
  let success = 0;
  let failed = 0;

  try {
    connection = await mysql.createConnection(dbConfig);

    for (const record of data) {
      try {
        await connection.query(
          `
          INSERT INTO ad_revenue (
            date, site_name, country_code, country_name,
            ad_unit_id_1, ad_unit_id_2, ad_unit_name_1, ad_unit_name_2,
            task_id, scene_id,
            impressions, clicks, requests, match_rate, ctr, revenue, ecpm,
            hour
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            impressions = VALUES(impressions),
            clicks = VALUES(clicks),
            requests = VALUES(requests),
            match_rate = VALUES(match_rate),
            ctr = VALUES(ctr),
            revenue = VALUES(revenue),
            ecpm = VALUES(ecpm),
            hour = VALUES(hour),
            updated_at = CURRENT_TIMESTAMP
          `,
          [
            record.date,
            record.siteName,
            record.countryCode,
            record.countryName,
            record.adUnitId1,
            record.adUnitId2,
            record.adUnitName1,
            record.adUnitName2,
            null, // taskId
            null, // sceneId
            record.impressions,
            record.clicks,
            record.requests,
            record.matchRate,
            record.ctr,
            record.revenue,
            record.ecpm,
            hour,
          ]
        );
        success++;
      } catch (error) {
        console.error(`  ⚠️  保存记录失败 (小时${hour}): ${error.message}`);
        failed++;
      }
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }

  return { success, failed };
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("用法: node split_hourly_csv.js <CSV文件路径>");
    console.log(
      "例如: node split_hourly_csv.js server/public/csv/18_today_5025.csv"
    );
    console.log("\n说明:");
    console.log(
      "  - 输入文件名格式：18_today_5025.csv（18表示0-18小时累计数据）"
    );
    console.log(
      "  - 自动生成：01_today_5025.csv, 02_today_5025.csv, ..., 18_today_5025.csv"
    );
    console.log("  - 每个文件包含该小时的增量数据");
    console.log("  - 自动写入数据库并添加小时字段");
    process.exit(1);
  }

  const inputFile = args[0];

  // 解析文件名
  const basename = path.basename(inputFile);
  const match = basename.match(/^(\d+)_(.+)\.csv$/);

  if (!match) {
    console.error("❌ 文件名格式错误！");
    console.error("   期望格式：18_today_5025.csv");
    process.exit(1);
  }

  const maxHour = parseInt(match[1]);
  const suffix = match[2];
  const csvDir = path.dirname(inputFile);

  console.log(`\n${"=".repeat(70)}`);
  console.log(`📊 开始处理累计数据文件`);
  console.log(`   文件: ${basename}`);
  console.log(`   最大小时: ${maxHour}`);
  console.log(`   输出目录: ${csvDir}`);
  console.log(`${"=".repeat(70)}\n`);

  const allHourlyData = [];

  // 读取所有小时的累计数据文件
  console.log(`📂 第一步：读取所有累计数据文件...\n`);

  for (let hour = 1; hour <= maxHour; hour++) {
    const hourStr = hour.toString().padStart(2, "0");
    const hourFile = path.join(csvDir, `${hourStr}_${suffix}.csv`);

    if (fs.existsSync(hourFile)) {
      console.log(`   ✅ 读取 ${hourStr}_${suffix}.csv`);
      const data = await readCSVFile(hourFile);
      allHourlyData[hour] = data;
    } else {
      console.log(`   ⚠️  文件不存在: ${hourStr}_${suffix}.csv`);
      allHourlyData[hour] = null;
    }
  }

  // 计算增量并生成文件
  console.log(`\n🔢 第二步：计算增量数据并生成文件...\n`);

  const incrementalData = [];

  for (let hour = 1; hour <= maxHour; hour++) {
    const hourStr = hour.toString().padStart(2, "0");

    if (!allHourlyData[hour]) {
      console.log(`   ⏭️  跳过小时 ${hourStr}（无数据）`);
      continue;
    }

    const currentData = allHourlyData[hour];
    const previousData = hour > 1 ? allHourlyData[hour - 1] : null;

    const increment = calculateIncrement(currentData, previousData);
    incrementalData[hour] = increment;

    // 生成增量 CSV 文件
    const outputFile = path.join(
      csvDir,
      `${hourStr}_${suffix}_incremental.csv`
    );
    generateCSV(increment, outputFile);

    const totalRecords = increment.length;
    const totalRevenue = increment
      .reduce((sum, row) => sum + row.revenue, 0)
      .toFixed(2);
    const totalImpressions = increment.reduce(
      (sum, row) => sum + row.impressions,
      0
    );

    console.log(
      `   ✅ ${hourStr}小时: ${totalRecords} 条记录, 展示: ${totalImpressions}, 收益: $${totalRevenue}`
    );
  }

  // 写入数据库
  console.log(`\n💾 第三步：写入数据库...\n`);

  let totalSuccess = 0;
  let totalFailed = 0;

  for (let hour = 1; hour <= maxHour; hour++) {
    if (!incrementalData[hour]) continue;

    const hourStr = hour.toString().padStart(2, "0");
    console.log(`   📝 保存小时 ${hourStr} 数据...`);

    const result = await saveToDatabase(incrementalData[hour], hour);
    totalSuccess += result.success;
    totalFailed += result.failed;

    console.log(`      成功: ${result.success}, 失败: ${result.failed}`);
  }

  console.log(`\n${"=".repeat(70)}`);
  console.log(`✅ 处理完成！`);
  console.log(`   - 生成文件数: ${maxHour}`);
  console.log(`   - 数据库写入成功: ${totalSuccess} 条`);
  console.log(`   - 数据库写入失败: ${totalFailed} 条`);
  console.log(`${"=".repeat(70)}\n`);
}

// 执行主函数
main().catch((error) => {
  console.error("\n❌ 发生错误:", error.message);
  console.error(error.stack);
  process.exit(1);
});
