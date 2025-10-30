const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

/**
 * 生成多个小时的累计数据 CSV 文件
 *
 * 功能：
 * - 读取源文件（18_today_5025.csv）
 * - 生成 01-17 小时的文件，每个文件包含累计数据
 * - 累计数据递增：01小时最少，18小时最多
 *
 * 算法：
 * - 01小时 = 原始数据 * (1/18)
 * - 02小时 = 原始数据 * (2/18)
 * - ...
 * - 18小时 = 原始数据 * (18/18) = 完整数据
 */

const csvDir = path.join(__dirname, "public/csv");
const sourceFile = "18_today_5025.csv";
const sourcePath = path.join(csvDir, sourceFile);

// 检查源文件是否存在
if (!fs.existsSync(sourcePath)) {
  console.error(`❌ 源文件不存在: ${sourceFile}`);
  console.log(`   请确保 ${sourceFile} 存在于 server/public/csv 目录`);
  process.exit(1);
}

// 解析文件名
const match = sourceFile.match(/^(\d+)_(.+)\.csv$/);
if (!match) {
  console.error("❌ 源文件名格式错误！");
  console.error("   期望格式：18_today_5025.csv");
  process.exit(1);
}

const maxHour = parseInt(match[1]);
const suffix = match[2];

console.log(`\n${"=".repeat(70)}`);
console.log(`📁 生成多个小时的累计数据 CSV 文件`);
console.log(`   源文件: ${sourceFile}`);
console.log(`   目标目录: ${csvDir}`);
console.log(`   生成范围: 01-${maxHour - 1}`);
console.log(`${"=".repeat(70)}\n`);

/**
 * 读取源文件数据
 */
async function readSourceData() {
  return new Promise((resolve, reject) => {
    const results = [];
    let headers = null;

    fs.createReadStream(sourcePath)
      .pipe(csv())
      .on("headers", (hdrs) => {
        headers = hdrs;
      })
      .on("data", (row) => {
        results.push(row);
      })
      .on("end", () => resolve({ headers, rows: results }))
      .on("error", reject);
  });
}

/**
 * 生成累计数据（按比例缩放）
 */
function generateCumulativeData(sourceRows, currentHour, maxHour) {
  const ratio = currentHour / maxHour;

  return sourceRows.map((row) => {
    const newRow = { ...row };

    // 需要累计的数值字段
    const numericFields = [
      "IMPRESSIONS",
      "CLICKS",
      "AD_REQUESTS",
      "MATCHED_AD_REQUESTS",
      "ESTIMATED_EARNINGS",
    ];

    numericFields.forEach((field) => {
      if (row[field]) {
        const originalValue = parseFloat(row[field]) || 0;
        const scaledValue = originalValue * ratio;

        // 根据字段类型决定是否保留小数
        if (field === "ESTIMATED_EARNINGS" || field === "IMPRESSIONS_RPM") {
          newRow[field] = scaledValue.toFixed(2);
        } else if (field === "IMPRESSIONS_CTR") {
          newRow[field] = scaledValue.toFixed(4);
        } else {
          newRow[field] = Math.round(scaledValue).toString();
        }
      }
    });

    // 重新计算比率类字段
    if (newRow["IMPRESSIONS"] && newRow["CLICKS"]) {
      const impressions = parseFloat(newRow["IMPRESSIONS"]) || 0;
      const clicks = parseFloat(newRow["CLICKS"]) || 0;
      if (impressions > 0) {
        newRow["IMPRESSIONS_CTR"] = ((clicks / impressions) * 100).toFixed(4);
      }
    }

    if (newRow["IMPRESSIONS"] && newRow["ESTIMATED_EARNINGS"]) {
      const impressions = parseFloat(newRow["IMPRESSIONS"]) || 0;
      const earnings = parseFloat(newRow["ESTIMATED_EARNINGS"]) || 0;
      if (impressions > 0) {
        newRow["IMPRESSIONS_RPM"] = ((earnings / impressions) * 1000).toFixed(
          2
        );
      }
    }

    return newRow;
  });
}

/**
 * 写入 CSV 文件
 */
function writeCSV(filePath, headers, rows) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => row[h] || "").join(",")),
  ].join("\n");

  fs.writeFileSync(filePath, csvContent);
}

/**
 * 主函数
 */
async function main() {
  console.log(`📖 读取源文件数据...\n`);
  const { headers, rows } = await readSourceData();
  console.log(`   ✅ 读取完成，共 ${rows.length} 条记录\n`);

  console.log(`🔄 生成累计数据文件...\n`);

  let created = 0;
  let skipped = 0;

  // 生成 01 到 maxHour-1 的文件
  for (let hour = 1; hour < maxHour; hour++) {
    const hourStr = hour.toString().padStart(2, "0");
    const targetFile = `${hourStr}_${suffix}.csv`;
    const targetPath = path.join(csvDir, targetFile);

    if (fs.existsSync(targetPath)) {
      // 删除已存在的文件，重新生成
      fs.unlinkSync(targetPath);
    }

    // 生成该小时的累计数据
    const cumulativeRows = generateCumulativeData(rows, hour, maxHour);

    // 计算统计信息
    const totalImpressions = cumulativeRows.reduce((sum, row) => {
      return sum + (parseInt(row["IMPRESSIONS"]) || 0);
    }, 0);
    const totalRevenue = cumulativeRows.reduce((sum, row) => {
      return sum + (parseFloat(row["ESTIMATED_EARNINGS"]) || 0);
    }, 0);

    // 写入文件
    writeCSV(targetPath, headers, cumulativeRows);

    console.log(
      `   ✅ ${targetFile} - 展示: ${totalImpressions}, 收益: $${totalRevenue.toFixed(
        2
      )}`
    );
    created++;
  }

  console.log(`\n${"=".repeat(70)}`);
  console.log(`✅ 完成！`);
  console.log(`   - 创建: ${created} 个文件`);
  console.log(`${"=".repeat(70)}\n`);

  console.log(`💡 数据说明：`);
  console.log(
    `   - 01_${suffix}.csv 包含 ${((1 / maxHour) * 100).toFixed(1)}% 的数据`
  );
  console.log(
    `   - 02_${suffix}.csv 包含 ${((2 / maxHour) * 100).toFixed(1)}% 的数据`
  );
  console.log(`   - ...`);
  console.log(`   - ${maxHour}_${suffix}.csv 包含 100% 的数据\n`);

  console.log(`🚀 下一步：`);
  console.log(`   运行 node process_hourly_csv.js 来处理这些文件`);
  console.log(`   这将计算每小时的增量数据并写入数据库\n`);
}

// 执行主函数
main().catch((error) => {
  console.error("\n❌ 发生错误:", error.message);
  console.error(error.stack);
  process.exit(1);
});
