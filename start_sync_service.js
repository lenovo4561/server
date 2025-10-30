/**
 * 广告收益数据手动导入工具
 *
 * 使用方法：
 * 1. 将 CSV 文件放到 server/public/csv 目录
 * 2. 运行: node start_sync_service.js
 *
 * 环境变量配置：
 * - CSV_WATCH_DIR: CSV文件目录（可选）
 * - DB_HOST=localhost              # 数据库主机
 * - DB_PORT=3306                   # 数据库端口
 * - DB_USER=root                   # 数据库用户
 * - DB_PASSWORD=your_password      # 数据库密码
 * - DB_NAME=jifen                  # 数据库名称
 */

require("dotenv").config();
const AdRevenueSyncService = require("./src/services/adRevenueSync.service");

// 创建同步服务实例
const syncService = new AdRevenueSyncService();

// 执行手动同步
console.log("🚀 开始手动导入 CSV 文件...\n");

syncService
  .triggerSync()
  .then((result) => {
    console.log("\n✅ 导入完成！");
    if (result) {
      console.log(`   处理文件数: ${result.files}`);
      console.log(`   成功: ${result.success} 条`);
      console.log(`   失败: ${result.failed} 条`);
    }
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 导入失败:", error.message);
    process.exit(1);
  });
