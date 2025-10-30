const fs = require("fs");
const path = require("path");

/**
 * 生成多个小时的 CSV 文件
 *
 * 从源文件（如 18_today_5025.csv）复制生成 01-17 小时的文件
 * 这些文件作为测试数据使用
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
console.log(`📁 生成多个小时的 CSV 文件`);
console.log(`   源文件: ${sourceFile}`);
console.log(`   目标目录: ${csvDir}`);
console.log(`   生成范围: 01-${maxHour - 1}`);
console.log(`${"=".repeat(70)}\n`);

// 读取源文件内容
const sourceContent = fs.readFileSync(sourcePath, "utf-8");

let created = 0;
let skipped = 0;

// 生成 01 到 maxHour-1 的文件
for (let hour = 1; hour < maxHour; hour++) {
  const hourStr = hour.toString().padStart(2, "0");
  const targetFile = `${hourStr}_${suffix}.csv`;
  const targetPath = path.join(csvDir, targetFile);

  if (fs.existsSync(targetPath)) {
    console.log(`   ⏭️  跳过 ${targetFile} (已存在)`);
    skipped++;
  } else {
    fs.writeFileSync(targetPath, sourceContent);
    console.log(`   ✅ 创建 ${targetFile}`);
    created++;
  }
}

console.log(`\n${"=".repeat(70)}`);
console.log(`✅ 完成！`);
console.log(`   - 新创建: ${created} 个文件`);
console.log(`   - 跳过: ${skipped} 个文件`);
console.log(`${"=".repeat(70)}\n`);

console.log(`💡 下一步：`);
console.log(`   运行 node process_hourly_csv.js 来处理这些文件`);
console.log(`   这将计算每小时的增量数据并写入数据库\n`);
