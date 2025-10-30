const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config();

/**
 * 按小时拆分累计数据并计算增量
 *
 * 使用场景：
 * - 从 Google 下载了多个累计数据文件：01_today_5025.csv, 02_today_5025.csv, ..., 18_today_5025.csv
 * - 每个文件包含从 0 点到该小时的累计数据
 * - 需要计算每小时的增量数据并写入数据库
 *
 * 计算逻辑：
 * - 01小时增量 = 01小时累计数据（作为基准）
 * - 02小时增量 = 02小时累计 - 01小时累计
 * - 03小时增量 = 03小时累计 - 02小时累计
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

    if (!fs.existsSync(filePath)) {
      resolve(null);
      return;
    }

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        let data;

        // 检测 CSV 格式：AdSense 格式或 Ad Exchange 格式
        if (row["DATE"]) {
          // AdSense 格式
          data = {
            date: row["DATE"] || null,
            siteName: row["DOMAIN_NAME"] || null,
            countryCode: row["COUNTRY_CODE"] || null,
            countryName: row["COUNTRY_NAME"] || null,
            adUnitId1: row["AD_UNIT_ID"] || null,
            adUnitId2: row["AD_CLIENT_ID"] || null,
            adUnitName1: row["AD_UNIT_NAME"] || null,
            adUnitName2: row["AD_FORMAT_NAME"] || null,
            impressions: parseInt(row["IMPRESSIONS"]) || 0,
            clicks: parseInt(row["CLICKS"]) || 0,
            requests: parseInt(row["AD_REQUESTS"]) || 0,
            matchRate: parseFloat(row["MATCHED_AD_REQUESTS"]) || 0,
            ctr: parseFloat(row["IMPRESSIONS_CTR"]) || 0,
            revenue: parseFloat(row["ESTIMATED_EARNINGS"]) || 0,
            ecpm: parseFloat(row["IMPRESSIONS_RPM"]) || 0,
          };
        } else {
          // Ad Exchange 格式
          data = {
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
        }

        // 过滤掉 date 为空的行
        if (data.date) {
          results.push(data);
        }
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
  if (!currentData) return [];

  const currentMap = new Map();
  const previousMap = new Map();

  // 构建当前小时映射表
  currentData.forEach((row) => {
    currentMap.set(createKey(row), row);
  });

  // 构建前一小时映射表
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
      const increment = {
        ...current,
        impressions: Math.max(0, current.impressions - previous.impressions),
        clicks: Math.max(0, current.clicks - previous.clicks),
        requests: Math.max(0, current.requests - previous.requests),
        revenue: Math.max(
          0,
          parseFloat((current.revenue - previous.revenue).toFixed(4))
        ),
        // 比率类数据：重新计算或使用当前值
        matchRate: current.matchRate,
        ctr: current.ctr,
        ecpm: current.ecpm,
      };
      incrementData.push(increment);
    } else {
      // 没有前一小时数据，直接使用当前值（第一小时或新增维度）
      incrementData.push(current);
    }
  });

  return incrementData;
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
      // 跳过无效数据
      if (!record.date) {
        failed++;
        continue;
      }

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
        // console.error(`  ⚠️  保存记录失败 (小时${hour}): ${error.message}`);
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
  const csvDir = path.join(__dirname, "public/csv");

  console.log(`\n${"=".repeat(70)}`);
  console.log(`📊 按小时拆分累计数据并计算增量`);
  console.log(`   CSV 目录: ${csvDir}`);
  console.log(`${"=".repeat(70)}\n`);

  // 扫描 CSV 目录，查找所有小时文件
  const files = fs.readdirSync(csvDir);
  const hourlyFiles = new Map();

  files.forEach((file) => {
    const match = file.match(/^(\d+)_(.+)\.csv$/);
    if (match) {
      const hour = parseInt(match[1]);
      const suffix = match[2];

      if (!hourlyFiles.has(suffix)) {
        hourlyFiles.set(suffix, []);
      }
      hourlyFiles.get(suffix).push({ hour, file });
    }
  });

  if (hourlyFiles.size === 0) {
    console.log("❌ 未找到符合格式的 CSV 文件");
    console.log("   期望格式：01_today_5025.csv, 02_today_5025.csv, ...");
    return;
  }

  // 处理每组文件
  for (const [suffix, fileList] of hourlyFiles) {
    console.log(`\n📁 处理文件组: *_${suffix}.csv`);
    console.log(`   找到 ${fileList.length} 个文件\n`);

    // 按小时排序
    fileList.sort((a, b) => a.hour - b.hour);

    let previousData = null;
    let totalSuccess = 0;
    let totalFailed = 0;

    for (const { hour, file } of fileList) {
      const hourStr = hour.toString().padStart(2, "0");
      const filePath = path.join(csvDir, file);

      console.log(`   📄 处理 ${file}`);

      // 读取当前小时的累计数据
      const currentData = await readCSVFile(filePath);

      if (!currentData || currentData.length === 0) {
        console.log(`      ⚠️  文件为空或无有效数据，跳过`);
        continue;
      }

      // 计算增量
      const incrementData = calculateIncrement(currentData, previousData);

      // 统计信息
      const totalRevenue = incrementData
        .reduce((sum, row) => sum + row.revenue, 0)
        .toFixed(2);
      const totalImpressions = incrementData.reduce(
        (sum, row) => sum + row.impressions,
        0
      );
      const totalClicks = incrementData.reduce(
        (sum, row) => sum + row.clicks,
        0
      );

      console.log(`      增量数据: ${incrementData.length} 条`);
      console.log(
        `      展示: ${totalImpressions}, 点击: ${totalClicks}, 收益: $${totalRevenue}`
      );

      // 写入数据库
      console.log(`      💾 写入数据库...`);
      const result = await saveToDatabase(incrementData, hour);
      totalSuccess += result.success;
      totalFailed += result.failed;

      console.log(`      ✅ 成功: ${result.success}, 失败: ${result.failed}`);

      // 保存当前数据作为下一小时的参考
      previousData = currentData;
    }

    console.log(`\n   📊 ${suffix} 统计:`);
    console.log(`      总成功: ${totalSuccess} 条`);
    console.log(`      总失败: ${totalFailed} 条`);
  }

  console.log(`\n${"=".repeat(70)}`);
  console.log(`✅ 所有文件处理完成！`);
  console.log(`${"=".repeat(70)}\n`);
}

// 执行主函数
main().catch((error) => {
  console.error("\n❌ 发生错误:", error.message);
  console.error(error.stack);
  process.exit(1);
});
