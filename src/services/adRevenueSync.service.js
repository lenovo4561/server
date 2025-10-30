const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config();

/**
 * 广告收益数据同步服务
 *
 * 功能：
 * 1. 读取 server/public/csv 目录下的 CSV 文件
 * 2. 解析数据并存储到数据库
 * 3. 支持检测新文件并导入
 *
 * 配置要求：
 * - CSV_WATCH_DIR: CSV文件监听目录（默认：server/public/csv）
 */

class AdRevenueSyncService {
  constructor() {
    this.dbConfig = {
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "13249709366",
      database: process.env.DB_NAME || "jifen",
    };

    // 同步配置
    this.syncConfig = {
      csvDir:
        process.env.CSV_WATCH_DIR || path.join(__dirname, "../../public/csv"),
    };

    this.isRunning = false;
    this.lastSyncTime = null;
    this.processedFiles = new Set(); // 记录已处理的文件
  }

  /**
   * 执行数据同步 - 扫描CSV目录并导入新文件
   */
  async syncData() {
    if (this.isRunning) {
      console.log("⚠️  同步任务正在运行中，跳过本次执行");
      return;
    }

    this.isRunning = true;
    const startTime = new Date();

    try {
      console.log(`\n${"=".repeat(60)}`);
      console.log(
        `📊 开始同步广告收益数据 - ${startTime.toLocaleString("zh-CN")}`
      );
      console.log(`📂 CSV目录: ${this.syncConfig.csvDir}`);
      console.log(`${"=".repeat(60)}\n`);

      // 1. 扫描 CSV 目录
      const csvFiles = await this.scanCSVDirectory();

      if (csvFiles.length === 0) {
        console.log("ℹ️  没有找到新的 CSV 文件");
        return { success: 0, failed: 0, files: 0 };
      }

      console.log(`📁 找到 ${csvFiles.length} 个新的 CSV 文件`);

      let totalSuccess = 0;
      let totalFailed = 0;
      let filesProcessed = 0;

      // 2. 逐个处理 CSV 文件
      for (const filePath of csvFiles) {
        console.log(`\n📄 处理文件: ${path.basename(filePath)}`);
        try {
          const result = await this.importCSVFile(filePath);
          totalSuccess += result.success;
          totalFailed += result.failed;
          filesProcessed++;

          // 标记文件为已处理
          this.processedFiles.add(filePath);
          console.log(
            `   ✅ 导入成功: ${result.success} 条，跳过: ${result.failed} 条`
          );
        } catch (error) {
          console.error(`   ❌ 文件处理失败: ${error.message}`);
          totalFailed++;
        }
      }

      // 3. 更新同步时间
      this.lastSyncTime = new Date();

      const duration = ((new Date() - startTime) / 1000).toFixed(2);
      console.log(`\n✅ 同步完成！`);
      console.log(`   - 处理文件数: ${filesProcessed}`);
      console.log(`   - 成功导入: ${totalSuccess} 条`);
      console.log(`   - 失败跳过: ${totalFailed} 条`);
      console.log(`   - 耗时: ${duration}秒`);
      console.log(`${"=".repeat(60)}\n`);

      return {
        success: totalSuccess,
        failed: totalFailed,
        files: filesProcessed,
      };
    } catch (error) {
      console.error("\n❌ 同步失败:", error.message);
      console.error(error.stack);
      throw error;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * 扫描 CSV 目录，返回未处理的文件列表
   */
  async scanCSVDirectory() {
    try {
      // 确保目录存在
      if (!fs.existsSync(this.syncConfig.csvDir)) {
        console.log(`⚠️  CSV目录不存在: ${this.syncConfig.csvDir}`);
        console.log(`   正在创建目录...`);
        fs.mkdirSync(this.syncConfig.csvDir, { recursive: true });
        return [];
      }

      const files = fs.readdirSync(this.syncConfig.csvDir);
      const csvFiles = files
        .filter((file) => file.toLowerCase().endsWith(".csv"))
        .map((file) => path.join(this.syncConfig.csvDir, file))
        .filter((filePath) => !this.processedFiles.has(filePath)); // 只返回未处理的文件

      return csvFiles;
    } catch (error) {
      console.error("❌ 扫描CSV目录失败:", error);
      return [];
    }
  }

  /**
   * 导入单个 CSV 文件
   */
  async importCSVFile(filePath) {
    const results = [];

    return new Promise(async (resolve, reject) => {
      try {
        // 读取CSV文件
        fs.createReadStream(filePath)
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
                parseInt(
                  row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS"]
                ) || 0,
              clicks:
                parseInt(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS"]) || 0,
              requests: parseInt(row["Column.AD_EXCHANGE_TOTAL_REQUESTS"]) || 0,
              matchRate: parseFloat(row["Column.AD_EXCHANGE_MATCH_RATE"]) || 0,
              ctr:
                parseFloat(row["Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR"]) || 0,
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
          .on("end", async () => {
            try {
              const result = await this.saveDataToDatabase(results);
              resolve(result);
            } catch (error) {
              reject(error);
            }
          })
          .on("error", reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 将数据保存到数据库
   */
  async saveDataToDatabase(data) {
    let connection;
    let success = 0;
    let failed = 0;

    try {
      console.log("💾 正在保存数据到数据库...");
      connection = await mysql.createConnection(this.dbConfig);

      for (const record of data) {
        try {
          await connection.query(
            `
            INSERT INTO ad_revenue (
              date, site_name, country_code, country_name,
              ad_unit_id_1, ad_unit_id_2, ad_unit_name_1, ad_unit_name_2,
              task_id, scene_id, impressions, clicks, requests,
              match_rate, ctr, revenue, ecpm
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
              record.taskId || null,
              record.sceneId || null,
              record.impressions || 0,
              record.clicks || 0,
              record.requests || 0,
              record.matchRate || 0,
              record.ctr || 0,
              record.revenue || 0,
              record.ecpm || 0,
            ]
          );
          success++;
        } catch (error) {
          console.error(`  ⚠️  保存记录失败: ${error.message}`);
          failed++;
        }
      }
    } catch (error) {
      console.error("数据库操作失败:", error);
      throw error;
    } finally {
      if (connection) {
        await connection.end();
      }
    }

    return { success, failed };
  }

  /**
   * 格式化日期为 YYYY-MM-DD
   */
  formatDate(date) {
    const d = typeof date === "string" ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * 手动触发同步
   */
  async triggerSync() {
    console.log("🔄 手动触发数据同步...");
    const result = await this.syncData();
    return result;
  }

  /**
   * 获取同步状态
   */
  getStatus() {
    return {
      csvDir: this.syncConfig.csvDir,
      isRunning: this.isRunning,
      lastSyncTime: this.lastSyncTime,
      processedFilesCount: this.processedFiles.size,
    };
  }
}

module.exports = AdRevenueSyncService;
