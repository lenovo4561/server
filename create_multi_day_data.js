const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

/**
 * 生成多天的广告收益数据
 *
 * 功能：
 * - 基于现有的小时文件（01-18_today_5025.csv）
 * - 生成过去7天的数据
 * - 修改日期字段为对应日期
 * - 保存为新的 CSV 文件
 */

const csvDir = path.join(__dirname, "public/csv");

// 生成过去N天的日期
function getDateRange(days = 7) {
  const dates = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push({
      date: date,
      dateStr: date.toISOString().split("T")[0], // YYYY-MM-DD
      label: i === 0 ? "今天" : `${i}天前`,
    });
  }

  return dates;
}

/**
 * 读取 CSV 文件
 */
async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    let headers = null;

    fs.createReadStream(filePath)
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
 * 修改数据的日期字段
 */
function updateDateField(rows, newDate, variationFactor = 1.0) {
  return rows.map((row) => {
    const newRow = { ...row };

    // 更新日期字段
    if (newRow["DATE"]) {
      newRow["DATE"] = newDate;
    }

    // 添加一些变化，让每天的数据略有不同
    if (variationFactor !== 1.0) {
      const numericFields = [
        "IMPRESSIONS",
        "CLICKS",
        "AD_REQUESTS",
        "MATCHED_AD_REQUESTS",
        "ESTIMATED_EARNINGS",
      ];

      numericFields.forEach((field) => {
        if (newRow[field]) {
          const originalValue = parseFloat(newRow[field]) || 0;
          const variedValue = originalValue * variationFactor;

          // 根据字段类型决定是否保留小数
          if (field === "ESTIMATED_EARNINGS") {
            newRow[field] = variedValue.toFixed(2);
          } else if (field === "IMPRESSIONS_CTR") {
            newRow[field] = variedValue.toFixed(4);
          } else {
            newRow[field] = Math.round(variedValue).toString();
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
    }

    return newRow;
  });
}

/**
 * 主函数
 */
async function main() {
  console.log(`\n${"=".repeat(70)}`);
  console.log(`📅 生成多天的广告收益数据`);
  console.log(`${"=".repeat(70)}\n`);

  // 获取日期范围
  const dates = getDateRange(7);
  console.log(
    `📆 生成日期范围：${dates[0].dateStr} 到 ${
      dates[dates.length - 1].dateStr
    }\n`
  );

  // 获取所有小时文件
  const hourFiles = [];
  for (let hour = 1; hour <= 18; hour++) {
    const hourStr = hour.toString().padStart(2, "0");
    const fileName = `${hourStr}_today_5025.csv`;
    const filePath = path.join(csvDir, fileName);

    if (fs.existsSync(filePath)) {
      hourFiles.push({ hour, fileName, filePath });
    }
  }

  console.log(`📁 找到 ${hourFiles.length} 个小时文件\n`);

  let totalCreated = 0;

  // 为每个日期生成数据
  for (const dateInfo of dates) {
    console.log(`\n🔄 处理日期: ${dateInfo.dateStr} (${dateInfo.label})`);

    // 生成变化因子（让每天数据略有不同）
    const variationFactor = 0.9 + Math.random() * 0.2; // 0.9 - 1.1

    for (const hourFile of hourFiles) {
      // 读取源文件
      const { headers, rows } = await readCSV(hourFile.filePath);

      // 修改日期字段
      const updatedRows = updateDateField(
        rows,
        dateInfo.dateStr,
        variationFactor
      );

      // 生成新文件名
      const newFileName = `${hourFile.fileName.replace(
        "_today_",
        `_${dateInfo.dateStr}_`
      )}`;
      const newFilePath = path.join(csvDir, newFileName);

      // 写入文件
      writeCSV(newFilePath, headers, updatedRows);
      totalCreated++;
    }

    console.log(
      `   ✅ 创建了 ${
        hourFiles.length
      } 个小时文件 (变化因子: ${variationFactor.toFixed(3)})`
    );
  }

  console.log(`\n${"=".repeat(70)}`);
  console.log(`✅ 完成！共创建 ${totalCreated} 个文件`);
  console.log(`${"=".repeat(70)}\n`);

  console.log(`📊 数据统计：`);
  console.log(`   - 日期范围: ${dates.length} 天`);
  console.log(`   - 每天小时数: ${hourFiles.length} 小时`);
  console.log(`   - 总文件数: ${totalCreated} 个\n`);

  console.log(`🚀 下一步：`);
  console.log(`   运行 node process_multi_day_csv.js 来处理这些文件`);
  console.log(`   这将计算每小时的增量数据并批量写入数据库\n`);
}

// 执行主函数
main().catch((error) => {
  console.error("\n❌ 发生错误:", error.message);
  console.error(error.stack);
  process.exit(1);
});
