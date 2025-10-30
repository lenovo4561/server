# Google Ad Manager 自动同步服务配置指南

## 🎯 功能概述

已实现**每小时自动**从 Google Ad Manager API 拉取广告收益数据并写入数据库的完整功能框架。

## 📋 当前状态

✅ **已完成**：

- 数据库表结构（ad_revenue）
- 后端 API 接口（查询、统计、趋势）
- 前端收益数据展示页面
- Cron 定时任务框架（每小时执行）
- 数据同步服务骨架
- Google Ad Manager API 客户端骨架
- 控制 API（启动/停止/手动触发/状态查询）

⏳ **待完成**：

- Google Ad Manager SOAP API 实际调用实现
- Google Cloud 服务账号配置
- API 认证凭据设置

## 🔧 配置步骤

### 第 1 步：Google Cloud 项目设置

1. **创建 Google Cloud 项目**

   - 访问 [Google Cloud Console](https://console.cloud.google.com/)
   - 创建新项目或选择现有项目
   - 记录项目 ID

2. **启用 Ad Manager API**

   ```
   导航路径：API 和服务 > 库 > 搜索 "Ad Manager API" > 启用
   ```

3. **创建服务账号**

   ```
   导航路径：IAM 和管理 > 服务账号 > 创建服务账号

   - 服务账号名称：ad-manager-sync
   - 服务账号 ID：ad-manager-sync@[PROJECT_ID].iam.gserviceaccount.com
   - 角色：选择 "Service Account User"
   ```

4. **生成 JSON 密钥文件**

   ```
   - 点击创建的服务账号
   - 转到"密钥"标签
   - 添加密钥 > 创建新密钥 > JSON
   - 下载 JSON 文件并保存到安全位置（如：/server/config/google-credentials.json）
   ```

5. **在 Ad Manager 中授权服务账号**
   - 登录 [Google Ad Manager](https://admanager.google.com/)
   - 导航到：管理员 > 全局设置 > API 访问权限
   - 添加服务账号邮箱：ad-manager-sync@[PROJECT_ID].iam.gserviceaccount.com
   - 分配角色：至少需要"报告查看者"权限

### 第 2 步：环境变量配置

编辑 `server/.env` 文件，添加以下配置：

```env
# ===== Google Ad Manager API 配置 =====
# 服务账号 JSON 密钥文件的绝对路径
GOOGLE_APPLICATION_CREDENTIALS=/path/to/server/config/google-credentials.json

# Ad Manager 网络代码（在 Ad Manager 控制台 URL 中可找到）
# 例如：https://admanager.google.com/12345678 -> 网络代码为 12345678
GOOGLE_AD_MANAGER_NETWORK_CODE=12345678

# ===== 同步服务配置 =====
# 是否启用自动同步（true/false）
SYNC_ENABLED=true

# Cron 表达式（默认每小时执行一次：0 * * * *）
# 分 时 日 月 周
# 示例：
# - 每小时：0 * * * *
# - 每30分钟：*/30 * * * *
# - 每天凌晨2点：0 2 * * *
SYNC_CRON_SCHEDULE=0 * * * *

# ===== 数据库配置 =====
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=jifen
```

### 第 3 步：安装 SOAP 客户端库

当前代码使用了 **SOAP 协议**来调用 Google Ad Manager API，需要安装对应的客户端库：

#### 选项 A：使用 soap 包（推荐用于自定义实现）

```powershell
cd server
npm install soap
```

#### 选项 B：使用官方 google-ads-api（推荐用于生产环境）

```powershell
cd server
npm install google-ads-api
```

> **注意**：如果使用选项 B，需要修改 `src/services/googleAdManager.client.js` 中的实现方式。

### 第 4 步：实现 SOAP API 调用

打开 `server/src/services/googleAdManager.client.js`，找到标记为 `// TODO: 需要实现 SOAP 客户端调用` 的部分：

```javascript
// 示例：使用 soap 包实现
const soap = require("soap");

class GoogleAdManagerClient {
  async runReportJob(reportQuery) {
    const wsdlUrl = `https://ads.google.com/apis/ads/publisher/v202505/ReportService?wsdl`;

    const client = await soap.createClientAsync(wsdlUrl, {
      wsdl_headers: {
        Authorization: `Bearer ${await this.getAccessToken()}`,
      },
    });

    const result = await client.runReportJobAsync({ reportQuery });
    return result[0].rval; // 返回报告作业 ID
  }

  async getReportJobStatus(reportJobId) {
    // 实现轮询报告作业状态
    // ...
  }

  async getReportDownloadUrl(reportJobId, exportFormat = "CSV_DUMP") {
    // 获取报告下载 URL
    // ...
  }
}
```

### 第 5 步：启动同步服务

#### 方法 A：独立进程运行（推荐用于生产）

```powershell
cd server
node start_sync_service.js
```

这会启动一个独立的同步服务进程，按照配置的 Cron 表达式自动执行数据同步。

#### 方法 B：通过主服务器启动

修改 `server/src/app.ts`，在服务器启动后自动启动同步服务：

```typescript
// 在 start() 函数的最后添加
if (process.env.SYNC_ENABLED === "true") {
  const AdRevenueSyncService = require("./services/adRevenueSync.service");
  const syncService = new AdRevenueSyncService();
  syncService.start();
  console.log("✅ 广告收益自动同步服务已启动");
}
```

然后正常启动服务器：

```powershell
npm run dev
```

### 第 6 步：使用控制 API

通过 HTTP 请求控制同步服务（无需重启服务器）：

#### 启动自动同步

```bash
GET http://localhost:3000/api/sync-control/start
```

#### 停止自动同步

```bash
GET http://localhost:3000/api/sync-control/stop
```

#### 手动触发一次同步

```bash
GET http://localhost:3000/api/sync-control/trigger
```

#### 查看同步状态

```bash
GET http://localhost:3000/api/sync-control/status
```

响应示例：

```json
{
  "code": 200,
  "message": "获取状态成功",
  "data": {
    "isRunning": true,
    "cronSchedule": "0 * * * *",
    "lastSyncTime": "2024-01-20 15:00:00",
    "nextSyncTime": "2024-01-20 16:00:00"
  }
}
```

## 🔍 验证和测试

### 1. 验证环境配置

```powershell
cd server
node -e "console.log(process.env.GOOGLE_APPLICATION_CREDENTIALS)"
node -e "console.log(process.env.GOOGLE_AD_MANAGER_NETWORK_CODE)"
```

### 2. 测试 Google 认证

创建测试脚本 `test_google_auth.js`：

```javascript
const { GoogleAuth } = require("google-auth-library");

async function testAuth() {
  const auth = new GoogleAuth({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ["https://www.googleapis.com/auth/dfp"],
  });

  const client = await auth.getClient();
  const accessToken = await client.getAccessToken();
  console.log(
    "✅ 认证成功，Access Token:",
    accessToken.token.substring(0, 20) + "..."
  );
}

testAuth().catch(console.error);
```

运行：

```powershell
node test_google_auth.js
```

### 3. 查看同步日志

同步服务会输出详细日志：

```
[2024-01-20 15:00:00] ========== 开始同步广告收益数据 ==========
[2024-01-20 15:00:05] ✅ 从 Google Ad Manager 获取到 150 条数据
[2024-01-20 15:00:08] ✅ 成功保存 150 条数据到数据库
[2024-01-20 15:00:08] ========== 同步完成，耗时: 8.32s ==========
```

### 4. 验证数据库数据

```sql
-- 查看最新同步的数据
SELECT * FROM ad_revenue
ORDER BY created_at DESC
LIMIT 10;

-- 统计每日同步的数据量
SELECT DATE(created_at) as date, COUNT(*) as count
FROM ad_revenue
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

## 📊 数据流程图

```
┌─────────────────────────────────────────────────────────┐
│  Google Ad Manager API (SOAP)                          │
│  - ReportService.runReportJob()                        │
│  - ReportService.getReportJobStatus()                  │
│  - ReportService.getReportDownloadUrl()                │
└────────────────┬────────────────────────────────────────┘
                 │ 每小时拉取
                 ↓
┌─────────────────────────────────────────────────────────┐
│  AdRevenueSyncService (Cron Scheduler)                 │
│  - 定时任务：0 * * * * (每小时)                         │
│  - 数据获取：fetchDataFromGoogleAdManager()            │
│  - 数据保存：saveDataToDatabase()                      │
└────────────────┬────────────────────────────────────────┘
                 │ 批量插入/更新
                 ↓
┌─────────────────────────────────────────────────────────┐
│  MySQL Database (jifen.ad_revenue)                     │
│  - 去重策略：ON DUPLICATE KEY UPDATE                   │
│  - 索引优化：date, country_code, task_id, scene_id    │
└────────────────┬────────────────────────────────────────┘
                 │ 数据查询
                 ↓
┌─────────────────────────────────────────────────────────┐
│  Backend API (/api/ad-revenue)                         │
│  - 数据查询（按维度聚合）                                │
│  - 趋势分析                                             │
│  - 统计概览                                             │
└────────────────┬────────────────────────────────────────┘
                 │ HTTP/JSON
                 ↓
┌─────────────────────────────────────────────────────────┐
│  Frontend Dashboard (Vue + ECharts)                    │
│  - 日期筛选                                             │
│  - 维度切换（日期/任务/场景/国家）                        │
│  - 图表展示（收益趋势、展示量、点击量）                   │
└─────────────────────────────────────────────────────────┘
```

## ⚠️ 注意事项

### API 配额限制

Google Ad Manager API 有请求频率限制：

- 默认：每天 10,000 次请求
- 每分钟不超过 10 次请求

**建议**：

- 使用每小时同步（`0 * * * *`）符合配额要求
- 避免短时间内频繁调用
- 实施重试机制时添加指数退避

### 数据去重策略

当前使用 `UNIQUE KEY (date, site_name, country_code, ad_unit_id_1, ad_unit_id_2)` 确保相同维度的数据不会重复插入。

如果同一时间段数据多次同步：

- **INSERT...ON DUPLICATE KEY UPDATE** 会自动更新现有记录
- 确保 `updated_at` 字段会更新为最新时间

### 错误处理

同步服务包含完善的错误处理机制：

1. **API 调用失败**：记录错误日志，等待下次定时任务重试
2. **数据库插入失败**：按批次处理，单条失败不影响其他数据
3. **网络超时**：自动重试（最多 3 次）
4. **认证失败**：记录错误并停止服务，需要人工介入

### 任务/场景 ID 映射

当前 `task_id` 和 `scene_id` 字段为 NULL，需要实现映射逻辑：

```javascript
// 示例：从广告单元名称提取任务 ID
function mapAdUnitToTaskId(adUnitName) {
  // ad_unit_name_1 格式示例："APP_NAME_TASK_123"
  const match = adUnitName.match(/TASK_(\d+)/);
  return match ? parseInt(match[1]) : null;
}
```

## 🚀 下一步行动

1. **完成 SOAP API 实现**（优先级：高）

   - 选择 SOAP 客户端库（soap 或 google-ads-api）
   - 实现 `runReportJob`, `getReportJobStatus`, `getReportDownloadUrl` 方法
   - 处理 CSV 响应解析

2. **配置 Google Cloud 服务账号**（优先级：高）

   - 按照第 1 步完成所有配置
   - 下载并保存 JSON 密钥文件
   - 在 Ad Manager 中授权服务账号

3. **实现任务/场景映射**（优先级：中）

   - 分析广告单元命名规则
   - 编写映射函数
   - 更新同步逻辑以填充 `task_id` 和 `scene_id`

4. **生产部署**（优先级：中）

   - 设置环境变量（生产环境）
   - 配置日志文件输出
   - 设置监控告警（如同步失败通知）

5. **优化和监控**（优先级：低）
   - 添加 Prometheus 指标导出
   - 实现数据质量检查（异常值检测）
   - 添加同步历史记录表

## 📞 技术支持

如遇问题，请检查：

1. 服务日志输出
2. `.env` 环境变量配置
3. Google Cloud Console 中的 API 配额使用情况
4. 数据库连接状态

---

**文档版本**: 1.0  
**最后更新**: 2024-01-20  
**维护者**: 开发团队
