const { google } = require("googleapis");
const path = require("path");
require("dotenv").config();

/**
 * Google Ad Manager API 客户端配置
 *
 * 使用前需要：
 * 1. 在 Google Cloud Console 创建项目并启用 Ad Manager API
 * 2. 创建服务账号并下载 JSON 密钥文件
 * 3. 将密钥文件路径配置到环境变量 GOOGLE_APPLICATION_CREDENTIALS
 * 4. 在 .env 文件中配置以下变量：
 *    - GOOGLE_AD_MANAGER_NETWORK_CODE: Ad Manager 网络代码
 *    - GOOGLE_APPLICATION_CREDENTIALS: 服务账号密钥文件路径
 */

class GoogleAdManagerClient {
  constructor() {
    this.networkCode = process.env.GOOGLE_AD_MANAGER_NETWORK_CODE;
    this.auth = null;
    this.client = null;
  }

  /**
   * 初始化认证
   */
  async initialize() {
    try {
      // 使用服务账号认证
      const keyFilePath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

      if (!keyFilePath) {
        throw new Error("GOOGLE_APPLICATION_CREDENTIALS 环境变量未设置");
      }

      if (!this.networkCode) {
        throw new Error("GOOGLE_AD_MANAGER_NETWORK_CODE 环境变量未设置");
      }

      // 创建 JWT 客户端
      this.auth = new google.auth.GoogleAuth({
        keyFile: keyFilePath,
        scopes: ["https://www.googleapis.com/auth/dfp"],
      });

      const authClient = await this.auth.getClient();

      // 注意：Google Ad Manager 使用 SOAP API，不是 REST API
      // 需要使用 google-ads-api 或 soap 客户端
      console.log("✅ Google Ad Manager API 认证成功");

      return authClient;
    } catch (error) {
      console.error("❌ Google Ad Manager API 认证失败:", error.message);
      throw error;
    }
  }

  /**
   * 创建报告查询
   * @param {Object} options 查询选项
   */
  createReportQuery(options = {}) {
    const {
      startDate,
      endDate,
      dimensions = ["DATE", "COUNTRY_NAME", "AD_UNIT_NAME"],
      columns = [
        "AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS",
        "AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS",
        "AD_EXCHANGE_TOTAL_REQUESTS",
        "AD_EXCHANGE_MATCH_RATE",
        "AD_EXCHANGE_LINE_ITEM_LEVEL_CTR",
        "AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE",
        "AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM",
      ],
      timeZoneType = "PUBLISHER",
      dateRangeType = "CUSTOM_DATE",
    } = options;

    const reportQuery = {
      dimensions: dimensions,
      columns: columns,
      dateRangeType: dateRangeType,
      timeZoneType: timeZoneType,
    };

    // 如果指定了自定义日期范围
    if (dateRangeType === "CUSTOM_DATE" && startDate && endDate) {
      reportQuery.startDate = this.formatDate(startDate);
      reportQuery.endDate = this.formatDate(endDate);
    }

    return reportQuery;
  }

  /**
   * 格式化日期为 Google Ad Manager API 格式
   * @param {Date|string} date
   */
  formatDate(date) {
    const d = typeof date === "string" ? new Date(date) : date;
    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
    };
  }

  /**
   * 提交报告任务
   * @param {Object} reportQuery 报告查询对象
   */
  async runReportJob(reportQuery) {
    // 注意：这里需要使用 SOAP 客户端
    // Google Ad Manager 使用 SOAP API，不是 REST API
    // 需要安装 soap 或使用 google-ads-api 包

    console.log("📊 报告查询配置:", JSON.stringify(reportQuery, null, 2));

    // 实际实现需要使用 SOAP 客户端调用 ReportService.runReportJob
    throw new Error("需要实现 SOAP 客户端调用");
  }

  /**
   * 获取报告任务状态
   * @param {string} reportJobId 报告任务ID
   */
  async getReportJobStatus(reportJobId) {
    // 实现需要调用 ReportService.getReportJobStatus
    throw new Error("需要实现 SOAP 客户端调用");
  }

  /**
   * 下载报告数据
   * @param {string} reportJobId 报告任务ID
   * @param {Object} downloadOptions 下载选项
   */
  async getReportDownloadUrl(reportJobId, downloadOptions = {}) {
    const options = {
      exportFormat: "CSV_DUMP", // 或 'TSV', 'XML'
      ...downloadOptions,
    };

    // 实现需要调用 ReportService.getReportDownloadUrl
    throw new Error("需要实现 SOAP 客户端调用");
  }
}

module.exports = GoogleAdManagerClient;
